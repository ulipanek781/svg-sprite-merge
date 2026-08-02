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
