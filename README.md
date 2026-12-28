# First to pass: CSV column count

[![make.fun · u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/lightxa/makefun-u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78-v1/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/lightxa/makefun-u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78-v1/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)

## Approach

`main.ts` (plain JavaScript, run by Node 22 as `node /bot/main.ts`) reads the
single `/input/<id>.in` file as raw bytes and makes one pass over them. Only
three byte values matter: comma `0x2C`, double quote `0x22` and LF `0x0A`.
Per line the answer is 1 plus the number of commas seen while the in-quotes
flag is off. A quote toggles the flag wherever it stands, except that a quote
immediately followed by another quote while in quotes consumes both as a
literal and leaves the flag on. The flag and the comma count reset at each
LF, so an unclosed quote never leaks into the next line, and empty lines
(including a trailing empty line) each emit `1`. Because the input is never
decoded as text, NUL bytes, a BOM and multibyte sequences are just ordinary
bytes, and no character other than LF can end a line. Results are joined
with LF and written to `/output/<id>.out` with a trailing LF.

The scan is linear with a tiny constant: a 12 MB input processes in well
under a second, far inside the 10 second limit for the largest tests.

## Testing

Verified byte for byte against all five public examples from the kit
(`ex1-brief`, `ex2-brief`, `ex3-corners`, `p1-practice`, `p2-lines`), and
fuzzed against an independent naive scanner over tens of thousands of random
lines drawn from a small alphabet of commas, quotes, letters, spaces and
backslashes, including empty lines and unclosed quotes, with no mismatches.
