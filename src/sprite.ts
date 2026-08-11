export interface SvgIcon {
  id: string;
  viewBox: string;
  body: string;
}

const ATTRIBUTE_RE = /([a-zA-Z_:][-a-zA-Z0-9_:.]*) *= *"([^"]*)"/g;

function readAttribute(source: string, name: string): string | null {
  ATTRIBUTE_RE.lastIndex = 0;
  let match = ATTRIBUTE_RE.exec(source);
  while (match !== null) {
    if (match[1] === name) return match[2];
    match = ATTRIBUTE_RE.exec(source);
  }
  return null;
}

export function normalizeId(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned.length > 0 ? cleaned : 'icon';
}

const ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '"': '&quot;',
  '<': '&lt;',
  '>': '&gt;',
};

export function escapeAttribute(value: string): string {
  return value.replace(/[&"<>]/g, (char) => ENTITIES[char] ?? char);
}

export function parseSvg(source: string, fallbackId: string): SvgIcon {
  const clean = source.trim();
  const open = clean.match(/<svg([^>]*)>/i);
  if (open === null) throw new Error('missing <svg> root');
  const closeIndex = clean.lastIndexOf('</svg>');
  if (closeIndex < 0) throw new Error('missing </svg> closing tag');
  const body = clean.slice((open.index ?? 0) + open[0].length, closeIndex).trim();
  const viewBox = readAttribute(open[1], 'viewBox') ?? '0 0 24 24';
  const id = normalizeId(readAttribute(open[1], 'id') ?? fallbackId);
  return { id, viewBox, body };
}

export interface SpriteOptions {
  prefix?: string;
}

export interface SpriteResult {
  svg: string;
  ids: string[];
}

function uniqueId(base: string, used: Set<string>): string {
  if (!used.has(base)) return base;
  let counter = 2;
  while (used.has(`${base}-${counter}`)) counter += 1;
  return `${base}-${counter}`;
}

export function mergeIcons(icons: SvgIcon[], options: SpriteOptions = {}): SpriteResult {
  const used = new Set<string>();
  const symbols: string[] = [];
  const ids: string[] = [];
  const prefix = options.prefix ? `${normalizeId(options.prefix)}-` : '';
  for (const icon of icons) {
    const candidate = `${prefix}${normalizeId(icon.id)}`;
    const id = uniqueId(candidate, used);
    used.add(id);
    ids.push(id);
    symbols.push(
      `  <symbol id="${escapeAttribute(id)}" viewBox="${escapeAttribute(icon.viewBox)}">${icon.body}</symbol>`,
    );
  }
  const newline = String.fromCharCode(10);
  const svg = ['<svg xmlns="http://www.w3.org/2000/svg" style="display:none">', ...symbols, '</svg>', ''].join(newline);
  return { svg, ids };
}

export function renderIndex(ids: string[]): string {
  if (ids.length === 0) return '';
  const newline = String.fromCharCode(10);
  return ids.map((id, index) => `${index + 1}. ${id}`).join(newline) + newline;
}
