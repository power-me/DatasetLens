import { spawn } from 'node:child_process';

const serverProc = spawn('node', ['server/index.js'], {
  stdio: 'inherit',
  shell: false
});

const viteProc = spawn('npx', ['vite'], {
  stdio: 'inherit',
  shell: false
});

function shutdown(signal) {
  serverProc.kill(signal);
  viteProc.kill(signal);
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

serverProc.on('exit', (code) => {
  if (code !== 0 && code !== null) {
    viteProc.kill('SIGTERM');
    process.exit(code);
  }
});

viteProc.on('exit', (code) => {
  serverProc.kill('SIGTERM');
  process.exit(code ?? 0);
});
