import {cpSync, readdirSync, unlinkSync} from 'node:fs';
import {join} from 'node:path';

// Next traces production dotenv files but leaves static assets behind.
// Only operate on generated output. The service supplies its environment on startup.
const output = '.next/standalone';
for (const name of readdirSync(output)) {
  if (/^\.env(?:\.|$)/.test(name)) unlinkSync(join(output, name));
}
for (const directory of ['public', '.next/static']) {
  cpSync(directory, join(output, directory), {recursive: true});
}
