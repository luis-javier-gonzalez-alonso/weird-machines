# The `printf` (`%n`) Weird Machine — Printf-Oriented Programming

## 1. Origin Story

Standardized in ANSI C (1989) to record column alignment, `%n` writes the internal printed-byte counter (`cnt`) to a pointer argument (`%hhn` = 1 byte mod 256, `%hn` = 2 bytes mod 65536, `%n` = 4 bytes). Paired with POSIX positional arguments (`%k$`) and dynamic precision/width (`%.*k$d` / `%*k$d`), `printf()` becomes a Turing-complete virtual CPU.

## 2. The `printf` ISA

- **Accumulator (`ACC`)**: Internal printed-byte counter (`cnt`)
- **`ADD #W`**: `%Wd` (e.g. `%4$255d` with `4$=0`)
- **`ADD rA`**: `%4$.*2$d` (dynamic precision from arg `2$`)
- **`STORE`**: `%3$hhn` / `%3$hn` / `%3$n`
- **Bit Sensor**: `%k$s` on 2-byte cells (`[00 00]` -> `strlen=0`; `[XX 00]` -> `strlen=1`)

## 3. Boolean Gates & Linear Combinations

- **OR Gate**: `"%1$s%2$s%3$hhn"` (`0+0=0x00`, `0+1=0x01`, `1+0=0x01`, `1+1=0x02` -> non-zero = bit `1`)
- **NOT Gate**: `"%4$255d%1$s%2$hhn"` (`(255+0) mod 256 = 0xFF` -> `1`; `(255+1) mod 256 = 0x00` -> `0`)
- **`printf-tac-toe` ASCII Cell**: `47×"%1$s" + 56×"%2$s" + "%4$32d%3$hhn"` -> `32` (`" "`), `79` (`"O"`), or `88` (`"X"`)

## 4. Looping & Control-Flow Bending

- **External Clock**: `while (*d) printf(fmt, arg);` (27th IOCCC winner `carlini/printf-tac-toe`).
- **Single-Call Self-Looping**: Overwriting the spilled format-string cursor pointer on the stack (Carlini et al., USENIX Security 2015, §6.2.1), bypassing Fully-Precise Static CFI.

## 5. Hardening & References

- Mitigations: `-Wformat-security`, glibc `_FORTIFY_SOURCE=2/3`, MSVC disabling `%n` by default, Rust/Go/Python zero-write formatters.
- Paper: https://www.usenix.org/conference/usenixsecurity15/technical-sessions/presentation/carlini
- Full PDF: https://www.usenix.org/system/files/conference/usenixsecurity15/sec15-paper-carlini.pdf
- IOCCC 2020 Winner: https://www.ioccc.org/2020/carlini/index.html
- Repos: https://github.com/carlini/printf-tac-toe · https://github.com/HexHive/printbf (Brainfuck interpreter in a single `printf` format string)
- Walkthrough: https://yduf.github.io/printf-turing-complete/
