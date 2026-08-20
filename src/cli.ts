import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mergeIcons, parseSvg, renderIndex } from './sprite.ts';
import type { SvgIcon } from './sprite.ts';

export interface CliOptions {
  inputDir: string;
  outFile: string;
  prefix: string;
  dryRun: boolean;
  help: boolean;
}

const NEWLINE = String.fromCharCode(10);

const USAGE = [
  'Usage: sprite <icons-dir> [options]',
  '',
  'Options:',
  '  --out <file>      write sprite to file (default: sprite.svg)',
  '  --prefix <text>   prefix every symbol id',
  '  --dry-run         print sprite to stdout instead of writing',
  '  -h, --help        show this message',
].join(NEWLINE);

export function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    inputDir: '',
    outFile: 'sprite.svg',
    prefix: '',
    dryRun: false,
    help: false,
  };
  const positional: string[] = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--out' || arg === '--prefix') {
      const value = argv[index + 1];
      if (value === undefined || value.startsWith('-')) throw new Error(`${arg} needs a value`);
      if (arg === '--out') options.outFile = value;
      else options.prefix = value;
      index += 1;
    } else if (arg === '--dry-run') {
      options.dryRun = true;
    } else if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else if (arg.startsWith('-')) {
      throw new Error(`unknown flag: ${arg}`);
    } else {
      positional.push(arg);
    }
  }
  if (positional.length > 1) throw new Error('expected one icons directory');
  if (positional.length === 1) options.inputDir = positional[0];
  if (!options.help && options.inputDir.length === 0) throw new Error('input directory is required');
  return options;
}

async function collectSvgFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await collectSvgFiles(fullPath)));
    else if (entry.isFile() && extname(entry.name).toLowerCase() === '.svg') files.push(fullPath);
  }
  files.sort();
  return files;
}

async function loadIcons(dir: string): Promise<SvgIcon[]> {
  const files = await collectSvgFiles(dir);
  const icons: SvgIcon[] = [];
  for (const file of files) {
    const source = await readFile(file, 'utf8');
    const fallbackId = basename(file, extname(file));
    try {
      icons.push(parseSvg(source, fallbackId));
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`skip ${basename(file)}: ${message}`);
    }
  }
  return icons;
}

export async function run(argv: string[]): Promise<number> {
  let options: CliOptions;
  try {
    options = parseArgs(argv);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    console.error(USAGE);
    return 2;
  }
  if (options.help) {
    console.log(USAGE);
    return 0;
  }
  const inputDir = resolve(options.inputDir);
  let icons: SvgIcon[];
  try {
    icons = await loadIcons(inputDir);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`cannot read ${options.inputDir}: ${message}`);
    return 2;
  }
  if (icons.length === 0) {
    console.error(`no svg files found in ${options.inputDir}`);
    return 2;
  }
  const result = mergeIcons(icons, { prefix: options.prefix });
  if (options.dryRun) {
    process.stdout.write(result.svg);
  } else {
    const outPath = resolve(options.outFile);
    await mkdir(dirname(outPath), { recursive: true });
    await writeFile(outPath, result.svg, 'utf8');
    console.error(`wrote ${options.outFile}`);
  }
  process.stdout.write(renderIndex(result.ids));
  return 0;
}

const entry = process.argv[1];
if (entry !== undefined && import.meta.url === pathToFileURL(resolve(entry)).href) {
  run(process.argv.slice(2))
    .then((code) => {
      process.exitCode = code;
    })
    .catch((error) => {
      console.error(error instanceof Error ? error.message : String(error));
      process.exitCode = 1;
    });
}
