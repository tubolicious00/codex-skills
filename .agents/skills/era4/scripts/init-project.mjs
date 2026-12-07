import {cpSync, existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const [path] = process.argv.slice(2);
if (!path) throw new Error('Usage: node init-project.mjs <new-project-directory>');
const destination = resolve(path);
if (existsSync(destination)) throw new Error(`Choose a new project directory. Already exists: ${destination}`);
const starter = fileURLToPath(new URL('../assets/starter/', import.meta.url));
cpSync(starter, destination, {recursive: true, force: false, errorOnExist: true});
console.log(`Project created at ${destination}. Run npm ci inside it to install the pinned dependencies.`);
