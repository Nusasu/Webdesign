// Dev mode: copies static files on change, rebuilds CSS on change, serves dist/.
import { spawn } from 'node:child_process';

const run = (cmd, args) =>
  spawn(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' });

run('node', ['scripts/build.mjs', '--watch']);
// Give the first copy a moment so the CSS watcher writes into a fresh dist/.
setTimeout(() => {
  run('npx', ['tailwindcss', '-i', 'src/styles/main.css', '-o', 'dist/styles/main.css', '--watch=always']);
  run('node', ['scripts/serve.mjs']);
}, 300);
