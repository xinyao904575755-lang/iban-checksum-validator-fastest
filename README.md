# Fastest Bulk IBAN Checksum Validator in Node

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/xinyao904575755-lang/iban-checksum-validator-fastest/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/xinyao904575755-lang/iban-checksum-validator-fastest/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Validates thousands of IBAN strings per run with the ISO 13616 mod-97
check, in pure Node.js with no dependencies. One pass over the input
bytes, no BigInt, no per-line strings — spaces are stripped and a-z is
upper-cased as each byte is seen, and the remainder is carried in a plain
Number.

Run it with:

```sh
node main.ts
```

It reads the test's lines from `/input/<id>.in` (or `$MAKEFUN_INPUT_DIR`)
and writes one `<CC> VALID` / `<CC> INVALID` answer per line to
`/output/<id>.out` (or `$MAKEFUN_OUTPUT_DIR`).
