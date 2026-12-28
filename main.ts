// CSV column count: one pass over the raw bytes.
//
// Per line, the field count is 1 + the number of commas outside double
// quotes. A double quote toggles the in-quotes flag wherever it stands,
// except that a double quote immediately followed by another double quote
// while in quotes consumes both as a literal and leaves the flag on.
// Lines end only at LF (0x0A); the flag resets at each line end. Only the
// bytes 0x2C (comma), 0x22 (quote) and 0x0A (LF) matter, so the input is
// scanned as bytes and never decoded: NUL, BOM and multibyte sequences
// pass through as ordinary bytes.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const name = readdirSync("/input").find((entry) => entry.endsWith(".in"));
const id = name.slice(0, -3);
const buf = readFileSync("/input/" + name);
const n = buf.length;

const counts = [];
let commas = 0;
let inQuotes = false;
let lineStart = 0;

for (let i = 0; i < n; i++) {
  const b = buf[i];
  if (b === 0x0a) {
    counts.push(commas + 1);
    commas = 0;
    inQuotes = false;
    lineStart = i + 1;
  } else if (b === 0x22) {
    if (inQuotes && i + 1 < n && buf[i + 1] === 0x22) {
      i++; // escaped quote: consume the pair, flag stays on
    } else {
      inQuotes = !inQuotes;
    }
  } else if (b === 0x2c && !inQuotes) {
    commas++;
  }
}

// The spec ends every line with LF, so this only fires on a final line
// without one; count it rather than dropping it.
if (lineStart < n) {
  counts.push(commas + 1);
}

writeFileSync(
  "/output/" + id + ".out",
  counts.length === 0 ? "" : counts.join("\n") + "\n",
);
