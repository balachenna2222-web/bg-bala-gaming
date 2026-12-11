import { build } from 'esbuild';
import path from 'path';

async function compileElectron() {
  const root = process.cwd();
  await Promise.all([
    build({
      entryPoints: [path.join(root, 'electron/main.ts')],
      bundle: true,
      platform: 'node',
      format: 'cjs',
      target: 'node22',
      outfile: path.join(root, 'dist-electron/main.cjs'),
      external: ['electron'],
      sourcemap: false,
    }),
    build({
      entryPoints: [path.join(root, 'electron/preload.ts')],
      bundle: true,
      platform: 'node',
      format: 'cjs',
      target: 'node22',
      outfile: path.join(root, 'dist-electron/preload.cjs'),
      external: ['electron'],
      sourcemap: false,
    }),
  ]);
  console.log('Compiled Electron main & preload scripts to dist-electron/');
}

compileElectron().catch((err) => {
  console.error(err);
  process.exit(1);
});
