// `npm run dev`: tools/serve.py on http://localhost:5190, with the project's own Python (.venv) or the one that is installed.
//   node tools/dev.mjs [port]
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
// (on Windows "python3" is often only a pointer to the Microsoft Store: it has to answer before it is chosen)
const py = ['.venv/Scripts/python.exe', '.venv/bin/python'].find(existsSync) ?? ['python3', 'python', 'py'].find(c => spawnSync(c, ['-c', 'pass'], { stdio: 'ignore' }).status === 0);
if (!py) { console.error('No Python found. Install Python 3 (python.org), or serve this folder with any static file server.'); process.exit(1); }
const port = process.argv[2] ?? '5190';
console.log(`http://localhost:${port}/`);
spawn(py, ['tools/serve.py', port], { stdio: 'inherit' }).on('exit', c => process.exit(c ?? 0));
