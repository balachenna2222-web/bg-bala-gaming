import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ChevronDown, ChevronUp, Play, Zap } from 'lucide-react';
import { soundEngine } from '../../services/audio';
import { GameCompletionPayload } from '../../types/gaming';
import {
  buildStarfighterGroup,
  createProceduralTunnelTexture,
  createStudioEnvironment,
  detectSoftwareWebGL,
} from './threeUtils';

interface CyberTunnel3DGameProps {
  isPaused: boolean;
  resetSignal: number;
  showTouchControls: boolean;
  onScoreChange: (score: number, statusText?: string) => void;
  onComplete: (payload: GameCompletionPayload) => void;
}

interface TunnelObstacle {
  mesh: THREE.Mesh;
  z: number;
  x: number;
  y: number;
  halfW: number;
  halfH: number;
  hit: boolean;
}

interface EnergyRing {
  mesh: THREE.Mesh;
  z: number;
  x: number;
  y: number;
  collected: boolean;
}

const _vec3 = new THREE.Vector3();

export const CyberTunnel3DGame: React.FC<CyberTunnel3DGameProps> = ({
  isPaused,
  resetSignal,
  onScoreChange,
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'ended'>('ready');
  const [webglError, setWebglError] = useState<string | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [hud, setHud] = useState({ shields: 3, warp: 100, speedMach: '1.2', rings: 0 });

  const pausedRef = useRef(isPaused);
  pausedRef.current = isPaused;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const flightInputRef = useRef({
    targetX: 0,
    targetY: 0,
    keys: new Set<string>(),
    warpActive: false,
    warpEnergy: 100,
    shields: 3,
    score: 0,
    ringsCollected: 0,
    startTime: Date.now(),
    dragging: false,
    lastPointerX: 0,
    lastPointerY: 0,
  });

  const resetFlightState = useCallback(() => {
    flightInputRef.current.targetX = 0;
    flightInputRef.current.targetY = 0;
    flightInputRef.current.warpActive = false;
    flightInputRef.current.warpEnergy = 100;
    flightInputRef.current.shields = 3;
    flightInputRef.current.score = 0;
    flightInputRef.current.ringsCollected = 0;
    flightInputRef.current.startTime = Date.now();
    setHud({ shields: 3, warp: 100, speedMach: '1.2', rings: 0 });
    onScoreChange(0, 'Shields 3/3 · Ready');
  }, [onScoreChange]);

  useEffect(() => {
    resetFlightState();
    setPhase('ready');
  }, [resetSignal, resetFlightState]);

  const startFlight = useCallback(() => {
    resetFlightState();
    flightInputRef.current.startTime = Date.now();
    soundEngine.play('boost');
    setPhase('playing');
  }, [resetFlightState]);

  const triggerWarp = useCallback(() => {
    if (phaseRef.current !== 'playing' || pausedRef.current) return;
    if (flightInputRef.current.warpEnergy >= 35 && !flightInputRef.current.warpActive) {
      flightInputRef.current.warpActive = true;
      flightInputRef.current.warpEnergy = Math.max(0, flightInputRef.current.warpEnergy - 40);
      soundEngine.play('boost');
      window.setTimeout(() => {
        flightInputRef.current.warpActive = false;
      }, 2000);
    }
  }, []);

  // Keyboard Listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current === 'ready' && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        startFlight();
        return;
      }
      flightInputRef.current.keys.add(e.key.toLowerCase());
      if (e.key === ' ' || e.key === 'Shift') {
        if (phaseRef.current === 'playing') {
          e.preventDefault();
          triggerWarp();
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      flightInputRef.current.keys.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [startFlight, triggerWarp]);

  // Isolated Three.js WebGL Lifecycle
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const isSoftwareGl = detectSoftwareWebGL();
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setSize(container.clientWidth || 800, container.clientHeight || 480);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const handleContextLost = (ev: Event) => {
        ev.preventDefault();
        setWebglError('3D graphics context paused. Tap Restart to re-initialize.');
      };
      const handleContextRestored = () => {
        setWebglError(null);
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x050811);
      scene.fog = new THREE.FogExp2(0x050811, 0.022);

      const envTex = createStudioEnvironment(renderer, scene);

      const width = container.clientWidth || 800;
      const height = container.clientHeight || 480;
      const camera = new THREE.PerspectiveCamera(62, width / height, 0.1, 140);
      camera.position.set(0, 1.4, 5.2);

      // Balanced 3-Point Warm/Cool Studio Lighting
      const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e1b4b, 0.85);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
      keyLight.position.set(4, 7, 6);
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xa855f7, 1.4);
      rimLight.position.set(-5, 3, -6);
      scene.add(rimLight);

      // Procedural Tunnel Shell
      const tunnelTex = createProceduralTunnelTexture(renderer);
      const tunnelGeo = new THREE.CylinderGeometry(6.8, 6.8, 120, 8, 1, true);
      tunnelGeo.rotateX(Math.PI / 2);
      const tunnelMat = new THREE.MeshStandardMaterial({
        map: tunnelTex,
        side: THREE.BackSide,
        roughness: 0.55,
        metalness: 0.45,
      });
      const tunnelMesh = new THREE.Mesh(tunnelGeo, tunnelMat);
      tunnelMesh.position.z = -50;
      scene.add(tunnelMesh);

      // Neon Guide Rails
      const railGeo = new THREE.BoxGeometry(0.14, 0.14, 120);
      const blueRailMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.6,
      });
      const railL = new THREE.Mesh(railGeo, blueRailMat);
      railL.position.set(-4.2, -2.8, -50);
      scene.add(railL);
      const railR = new THREE.Mesh(railGeo, blueRailMat);
      railR.position.set(4.2, -2.8, -50);
      scene.add(railR);

      // Starfighter Composite Model
      const starfighter = buildStarfighterGroup();
      starfighter.group.position.set(0, 0, 0);
      scene.add(starfighter.group);

      // Golden Collectible Rings Pool
      const ringGeo = new THREE.TorusGeometry(0.85, 0.09, 12, 28);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.45,
        metalness: 0.92,
        roughness: 0.18,
      });
      const rings: EnergyRing[] = [];
      for (let i = 0; i < 6; i++) {
        const mesh = new THREE.Mesh(ringGeo, ringMat);
        const rx = (Math.random() - 0.5) * 4.8;
        const ry = (Math.random() - 0.5) * 2.8;
        const rz = -18 - i * 16;
        mesh.position.set(rx, ry, rz);
        scene.add(mesh);
        rings.push({ mesh, x: rx, y: ry, z: rz, collected: false });
      }

      // Crimson Laser Hazard Gates Pool
      const obsGeo = new THREE.BoxGeometry(2.3, 0.52, 0.45);
      const obsMat = new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0xdc2626,
        emissiveIntensity: 0.9,
        roughness: 0.3,
        metalness: 0.5,
      });
      const obstacles: TunnelObstacle[] = [];
      for (let i = 0; i < 7; i++) {
        const mesh = new THREE.Mesh(obsGeo, obsMat);
        const ox = (Math.random() - 0.5) * 5.2;
        const oy = (Math.random() - 0.5) * 3.0;
        const oz = -24 - i * 14;
        mesh.position.set(ox, oy, oz);
        scene.add(mesh);
        obstacles.push({
          mesh,
          x: ox,
          y: oy,
          z: oz,
          halfW: 1.15,
          halfH: 0.26,
          hit: false,
        });
      }

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      const onResize = () => {
        if (!container) return;
        const w = container.clientWidth || 800;
        const h = container.clientHeight || 480;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);

      let frameId = 0;
      let disposed = false;
      let lastTime = performance.now();
      let hudSyncTimer = 0;
      let shipX = 0;
      let shipY = 0;

      const afterDraw = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      };

      const tick = () => {
        if (disposed) return;
        const now = performance.now();
        const dt = Math.min(0.06, (now - lastTime) / 1000);
        lastTime = now;

        const fi = flightInputRef.current;

        if (phaseRef.current === 'playing' && !pausedRef.current) {
          // Keyboard Steering
          const moveStep = 5.4 * dt;
          if (fi.keys.has('arrowleft') || fi.keys.has('a')) fi.targetX -= moveStep;
          if (fi.keys.has('arrowright') || fi.keys.has('d')) fi.targetX += moveStep;
          if (fi.keys.has('arrowup') || fi.keys.has('w')) fi.targetY += moveStep;
          if (fi.keys.has('arrowdown') || fi.keys.has('s')) fi.targetY -= moveStep;

          fi.targetX = THREE.MathUtils.clamp(fi.targetX, -3.1, 3.1);
          fi.targetY = THREE.MathUtils.clamp(fi.targetY, -1.9, 1.9);

          const baseSpeed = 20 + Math.min(22, fi.score * 0.014);
          const forwardSpeed = fi.warpActive ? baseSpeed * 1.55 : baseSpeed;

          if (!fi.warpActive) {
            fi.warpEnergy = Math.min(100, fi.warpEnergy + dt * 11);
          }

          // Exponential Damping on Starfighter position & banking
          const prevX = shipX;
          shipX = THREE.MathUtils.damp(shipX, fi.targetX, 10, dt);
          shipY = THREE.MathUtils.damp(shipY, fi.targetY, 10, dt);
          starfighter.group.position.set(shipX, shipY, 0);

          const bankRoll = THREE.MathUtils.clamp((prevX - shipX) * 18, -0.55, 0.55);
          starfighter.group.rotation.z = THREE.MathUtils.damp(
            starfighter.group.rotation.z,
            bankRoll,
            10,
            dt
          );
          starfighter.group.rotation.x = THREE.MathUtils.damp(
            starfighter.group.rotation.x,
            (fi.targetY - shipY) * 0.35,
            10,
            dt
          );

          // Camera smooth chase & FOV widening during Warp
          const targetFov = fi.warpActive ? 74 : 62;
          if (Math.abs(camera.fov - targetFov) > 0.1) {
            camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 7, dt);
            camera.updateProjectionMatrix();
          }
          camera.position.x = THREE.MathUtils.damp(camera.position.x, shipX * 0.45, 7, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, shipY * 0.4 + 1.4, 7, dt);
          _vec3.set(shipX * 0.5, shipY * 0.4, -14);
          camera.lookAt(_vec3);

          // Scroll tunnel texture
          tunnelTex.offset.y -= forwardSpeed * dt * 0.04;

          // Score distance
          fi.score += Math.round(forwardSpeed * dt * 0.9);

          // Update Rings
          for (const r of rings) {
            r.z += forwardSpeed * dt;
            r.mesh.rotation.z += dt * 1.8;
            if (!r.collected && Math.abs(r.z) < 1.2) {
              const distSq = (r.x - shipX) ** 2 + (r.y - shipY) ** 2;
              if (distSq < 1.35) {
                r.collected = true;
                r.mesh.visible = false;
                fi.score += 50;
                fi.ringsCollected += 1;
                fi.warpEnergy = Math.min(100, fi.warpEnergy + 20);
                soundEngine.play('score');
              }
            }
            if (r.z > 6) {
              r.z = -90 - Math.random() * 14;
              r.x = (Math.random() - 0.5) * 4.8;
              r.y = (Math.random() - 0.5) * 2.8;
              r.collected = false;
              r.mesh.visible = true;
            }
            r.mesh.position.set(r.x, r.y, r.z);
          }

          // Update Obstacles
          for (const ob of obstacles) {
            ob.z += forwardSpeed * dt;
            if (!ob.hit && Math.abs(ob.z) < 1.05) {
              if (
                Math.abs(ob.x - shipX) < ob.halfW + 0.52 &&
                Math.abs(ob.y - shipY) < ob.halfH + 0.25
              ) {
                ob.hit = true;
                if (!fi.warpActive) {
                  fi.shields -= 1;
                  soundEngine.play('crash');
                  if (fi.shields <= 0) {
                    setPhase('ended');
                    const durationSec = Math.max(
                      1,
                      Math.round((Date.now() - fi.startTime) / 1000)
                    );
                    onComplete({
                      gameId: 'cyber-tunnel-3d',
                      score: fi.score,
                      outcome: fi.score >= 350 ? 'win' : 'completed',
                      mode: '3D HyperTunnel',
                      durationSec,
                    });
                  }
                } else {
                  fi.score += 25;
                  soundEngine.play('bat');
                }
              }
            }
            if (ob.z > 6) {
              ob.z = -92 - Math.random() * 12;
              ob.x = (Math.random() - 0.5) * 5.2;
              ob.y = (Math.random() - 0.5) * 3.0;
              ob.hit = false;
            }
            ob.mesh.position.set(ob.x, ob.y, ob.z);
          }

          hudSyncTimer += dt;
          if (hudSyncTimer >= 0.1) {
            hudSyncTimer = 0;
            const mach = (forwardSpeed / 16).toFixed(1);
            setHud({
              shields: fi.shields,
              warp: Math.round(fi.warpEnergy),
              speedMach: mach,
              rings: fi.ringsCollected,
            });
            onScoreChange(
              fi.score,
              `Shields ${fi.shields}/3 · Rings ${fi.ringsCollected}`
            );
          }
        } else if (phaseRef.current === 'ready') {
          // Gentle showcase hover animation
          const t = now * 0.0015;
          starfighter.group.position.set(Math.sin(t) * 0.4, Math.cos(t * 1.4) * 0.18, 0);
          starfighter.group.rotation.z = Math.cos(t) * 0.14;
          tunnelTex.offset.y -= dt * 0.35;
          camera.lookAt(0, 0, -10);
        }

        renderer.render(scene, camera);

        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
      };

      frameId = requestAnimationFrame(tick);

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        window.removeEventListener('resize', onResize);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
        starfighter.dispose();
        tunnelGeo.dispose();
        tunnelMat.dispose();
        tunnelTex.dispose();
        railGeo.dispose();
        blueRailMat.dispose();
        ringGeo.dispose();
        ringMat.dispose();
        obsGeo.dispose();
        obsMat.dispose();
        envTex.dispose();
        renderer.dispose();
      };
    } catch {
      setWebglError('WebGL2 is unavailable on this device.');
      return undefined;
    }
  }, [onComplete, onScoreChange]);

  const steerStep = (dx: number, dy: number) => {
    if (phaseRef.current !== 'playing' || pausedRef.current) return;
    flightInputRef.current.targetX = THREE.MathUtils.clamp(
      flightInputRef.current.targetX + dx,
      -3.1,
      3.1
    );
    flightInputRef.current.targetY = THREE.MathUtils.clamp(
      flightInputRef.current.targetY + dy,
      -1.9,
      1.9
    );
  };

  return (
    <div className="relative w-full h-[66vh] min-h-[420px] rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-[#050811] shadow-2xl">
      {/* Isolated WebGL Container (no React children inside) */}
      <div
        ref={mountRef}
        onPointerDown={(e) => {
          flightInputRef.current.dragging = true;
          flightInputRef.current.lastPointerX = e.clientX;
          flightInputRef.current.lastPointerY = e.clientY;
        }}
        onPointerMove={(e) => {
          if (!flightInputRef.current.dragging || phaseRef.current !== 'playing') return;
          const dx = (e.clientX - flightInputRef.current.lastPointerX) * 0.018;
          const dy = (e.clientY - flightInputRef.current.lastPointerY) * -0.018;
          flightInputRef.current.lastPointerX = e.clientX;
          flightInputRef.current.lastPointerY = e.clientY;
          steerStep(dx, dy);
        }}
        onPointerUp={() => {
          flightInputRef.current.dragging = false;
        }}
        onPointerCancel={() => {
          flightInputRef.current.dragging = false;
        }}
        className="w-full h-full touch-none"
      />

      {/* Minimal Top-Left HUD (solid rgba surface, no backdrop-filter over WebGL) */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-3 px-3.5 py-2 rounded-xl bg-[#07090F]/85 border border-slate-700/80 text-xs pointer-events-none">
        <div>
          <span className="text-slate-400">Shields </span>
          <span className="font-mono-num font-bold text-sky-400">{hud.shields}/3</span>
        </div>
        <span className="text-slate-600">·</span>
        <div>
          <span className="text-slate-400">Mach </span>
          <span className="font-mono-num font-bold text-purple-400">{hud.speedMach}</span>
        </div>
        <span className="text-slate-600">·</span>
        <div>
          <span className="text-slate-400">Rings </span>
          <span className="font-mono-num font-bold text-amber-400">{hud.rings}</span>
        </div>
      </div>

      {/* Ready Overlay */}
      {phase === 'ready' && !webglError && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#050811]/75 p-6 text-center">
          <p className="text-xs font-semibold text-sky-400 tracking-wide">
            Three.js 3D Experience
          </p>
          <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
            HyperTunnel 3D
          </h3>
          <p className="mt-2 text-sm text-slate-300 max-w-sm">
            Pilot your metallic starfighter through golden energy rings and dodge crimson laser barriers. Drag or use WASD / Arrow Keys.
          </p>
          <button
            type="button"
            onClick={startFlight}
            className="mt-5 min-h-[46px] inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm cursor-pointer transition-colors"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Launch Starfighter</span>
          </button>
        </div>
      )}

      {/* WebGL Error Fallback */}
      {webglError && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#07090F] p-6 text-center">
          <p className="font-display text-lg font-bold text-white">3D Renderer Notice</p>
          <p className="mt-2 text-sm text-slate-400 max-w-sm">{webglError}</p>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (Zero Center Occlusion) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center w-[min(520px,92%)]">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="px-3 py-1 rounded-t-lg bg-[#0B101C]/95 border border-b-0 border-slate-700 text-[11px] font-medium text-slate-300 inline-flex items-center gap-1 cursor-pointer"
        >
          {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{dockCollapsed ? 'Show Flight Controls' : 'Hide Controls'}</span>
        </button>

        {!dockCollapsed && (
          <div className="w-full rounded-xl bg-[#0B101C]/95 border border-slate-700 px-3 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => steerStep(-0.75, 0)}
                className="min-h-[40px] min-w-[40px] px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
              >
                Left
              </button>
              <button
                type="button"
                onClick={() => steerStep(0, 0.65)}
                className="min-h-[40px] min-w-[40px] px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
              >
                Up
              </button>
              <button
                type="button"
                onClick={() => steerStep(0, -0.65)}
                className="min-h-[40px] min-w-[40px] px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
              >
                Down
              </button>
              <button
                type="button"
                onClick={() => steerStep(0.75, 0)}
                className="min-h-[40px] min-w-[40px] px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
              >
                Right
              </button>
            </div>

            <button
              type="button"
              onClick={triggerWarp}
              disabled={hud.warp < 35 || phase !== 'playing'}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-amber-500 disabled:opacity-40 text-slate-950 font-bold text-xs cursor-pointer whitespace-nowrap"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Warp ({hud.warp}%)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
