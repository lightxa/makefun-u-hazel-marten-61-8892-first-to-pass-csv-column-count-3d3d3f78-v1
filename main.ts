const fs = require("fs");
const path = require("path");

function processBuffer(buf) {
  const n = buf.length;
  // Worst case output: each input byte can be an LF producing "1\n",
  // plus one final segment. 2*n + 16 bytes is always enough because
  // a line with k commas needs at least k input bytes and its count
  // has far fewer digits than k for any k that could overflow this.
  const out = Buffer.allocUnsafe(2 * n + 16);
  let o = 0;
  let commas = 0;
  let inQuotes = false;
  let lineHasBytes = false;

  function emit() {
    let value = commas + 1;
    if (value < 10) {
      // Fast path: the overwhelmingly common single digit count.
      out[o++] = 48 + value;
      out[o++] = 10; // LF
      return;
    }
    // Write decimal digits without allocating strings.
    let digits = 1;
    let t = value;
    while (t >= 10) {
      t = (t / 10) | 0;
      digits++;
    }
    let pos = o + digits;
    out[pos] = 10; // LF
    while (value >= 10) {
      const q = (value / 10) | 0;
      out[--pos] = 48 + (value - q * 10);
      value = q;
    }
    out[--pos] = 48 + value;
    o += digits + 1;
  }

  for (let i = 0; i < n; i++) {
    const b = buf[i];
    if (b === 10) {
      // LF ends the line; quote state resets for the next line.
      emit();
      commas = 0;
      inQuotes = false;
      lineHasBytes = false;
    } else if (b === 34) {
      lineHasBytes = true;
      if (inQuotes && i + 1 < n && buf[i + 1] === 34) {
        // Escaped quote inside quotes: consume both, stay inside.
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (b === 44) {
      lineHasBytes = true;
      if (!inQuotes) commas++;
    } else {
      // All other bytes are meaningless for counting, but their
      // presence still makes this an unterminated final line.
      lineHasBytes = true;
    }
  }
  // A trailing LF terminates the last line and adds no extra line.
  // An unterminated final line still counts, and a completely empty
  // file is one final empty line.
  if (lineHasBytes || n === 0) emit();
  return out.subarray(0, o);
}

function main() {
  const inputDir = "/input";
  const outputDir = "/output";
  const entries = fs.readdirSync(inputDir).filter((name) => name.endsWith(".in"));
  entries.sort();
  if (entries.length === 0) return;
  fs.mkdirSync(outputDir, { recursive: true });
  for (const name of entries) {
    const id = name.slice(0, -3);
    const data = fs.readFileSync(path.join(inputDir, name));
    const result = processBuffer(data);
    fs.writeFileSync(path.join(outputDir, id + ".out"), result);
  }
}

main();
