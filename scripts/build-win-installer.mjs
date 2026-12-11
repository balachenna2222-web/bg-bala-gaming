import { execFileSync } from 'child_process';
import { createRequire } from 'module';
import path from 'path';

const require = createRequire(import.meta.url);
const electronBuilder = require('electron-builder');
const { WineVmManager } = require('app-builder-lib/out/vm/WineVm');
const { UninstallerReader } = require('app-builder-lib/out/targets/nsis/nsisUtil');

function hasWineInstalled() {
  if (process.platform === 'win32') return true;
  try {
    execFileSync('which', ['wine'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

if (process.platform !== 'win32' && !hasWineInstalled()) {
  const originalExec = WineVmManager.prototype.exec;
  WineVmManager.prototype.exec = async function patchedExec(file, args, options, logOut) {
    if (typeof file === 'string' && file.endsWith('.exe') && (!args || args.length === 0)) {
      const uninstallerPath = path.join(
        path.dirname(file),
        `${path.basename(file, 'exe')}__uninstaller.exe`
      );
      await UninstallerReader.exec(file, uninstallerPath);
      return '';
    }
    return originalExec.call(this, file, args, options, logOut);
  };
}

async function runBuild() {
  const results = await electronBuilder.build({
    targets: electronBuilder.Platform.WINDOWS.createTarget(
      ['nsis'],
      electronBuilder.Arch.x64
    ),
    config: path.resolve(process.cwd(), 'electron-builder.yml'),
  });
  console.log('Windows installer build artifacts:', results);
}

runBuild().catch((err) => {
  console.error('Windows installer build failed:', err);
  process.exit(1);
});
