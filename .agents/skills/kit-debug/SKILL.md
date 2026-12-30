---
name: kit-debug
description: Systematic debugging. Use for any bug, crash, failing build or unexpected behavior.
---

1. Reproduce and record exact steps and error.
2. Read logs and the stack trace; check recent changes.
3. State one hypothesis and how to disprove it.
4. Change one thing at a time.
5. Fix the root cause at the first place the system went wrong (a downstream guard is only a fix when the contract allows bad input), add a regression test, remove temporary logs.

## 2-strike loop breaker (mandatory)
After 2 failed fixes sharing the same premise: stop, revert them, write the premise down in one line, and test that premise directly (smallest probe, log or REPL) before trying another fix.
Still stuck after the probe: stop, write what you tried to `HANDOFF.md` (`approach -> why`), and escalate to the user with the specific question. Do not keep brute-forcing.

## Regression watch (after every fix)
- Run the full related test suite, not just the new test.
- Grep callers of the changed function/type and check each one still matches the contract.
- Re-run the original reproduction steps and confirm the error is gone.
