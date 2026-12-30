// node tests/lab/net-lab.mjs <tree with shared/> <old|new> [out.json]
import { execFileSync } from 'node:child_process'; import { writeFileSync } from 'node:fs'; import { resolve } from 'node:path'
const tree = resolve(process.argv[2] ?? '.'), kind = process.argv[3] ?? 'new', tmp = `/tmp/net-lab-${process.pid}.mjs`; execFileSync('node_modules/.bin/esbuild', ['tests/lab/net-lab.ts', '--bundle', '--platform=node', '--format=esm', `--alias:@shared=${tree}/shared`, `--alias:@page=${resolve(`tests/lab/page-${kind}.ts`)}`, `--outfile=${tmp}`, '--log-level=warning'], { stdio: 'inherit' })
const j = JSON.parse(execFileSync('node', [tmp], { maxBuffer: 1e8 }).toString()); if (process.argv[4]) writeFileSync(process.argv[4], JSON.stringify(j, null, 1)); console.table(j)
