# svg-sprite-merge

A small SVG sprite merger for icon folders. It reads each `.svg` file, turns it into a `<symbol>`, and writes one sprite file plus an index in the terminal.

## Quick start

```bash
npm test
node --experimental-strip-types src/cli.ts icons/ --out sprite.svg
```

Example icon folder:

```text
icons/
  bell.svg
  nginx.svg
  log-entry.svg
```

## Flags

| Flag | Default | What it does |
| --- | --- | --- |
| `--out <file>` | `sprite.svg` | Writes the sprite to this path. |
| `--prefix <text>` | empty | Adds a prefix to every symbol id. |
| `--dry-run` | off | Prints the sprite instead of writing a file. |
| `--help`, `-h` | off | Shows the help text. |

## Sample output

```text
$ node --experimental-strip-types src/cli.ts icons/ --out sprite.svg
wrote sprite.svg
1. bell
2. nginx
3. log-entry
```

The sprite keeps the inner markup from each icon:

```xml
<svg xmlns="http://www.w3.org/2000/svg" style="display:none">
  <symbol id="bell" viewBox="0 0 24 24">...</symbol>
  <symbol id="nginx" viewBox="0 0 24 24">...</symbol>
</svg>
```

## How it works

1. Finds `.svg` files under the input directory.
2. Parses the root tag and keeps the inner SVG markup.
3. Renames duplicate symbol ids with a numeric suffix.
4. Writes the sprite and prints the id index.

## Exit codes

| Code | Meaning |
| --- | --- |
| 0 | Sprite written, or help shown. |
| 1 | Unexpected failure. |
| 2 | Bad flags, unreadable folder, or no SVG files. |

## Development

Tests use the Node test runner and do not need npm packages.

```bash
npm test
```

## Known limits

- It does not clean up nested `<svg>` tags inside an icon.
- Attribute values must use double quotes.

## License

MIT. See LICENSE.
