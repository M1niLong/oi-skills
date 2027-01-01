#!/usr/bin/env python3
from finalize_math_serialization import finalize, recognized_non_target

CASES = [
    (r"A \(x+1\) B \[y=2\] C", "dollar", r"A $x+1$ B $$y=2$$ C"),
    ("A $x+1$ B $$y=2$$ C", "chat-paren", r"A \(x+1\) B \[y=2\] C"),
    ("price $10 and math $x+1$", "chat-paren", r"price $10 and math \(x+1\)"),
    ("code `$x$` and math $y$", "chat-paren", r"code `$x$` and math \(y\)"),
    ("```sh\necho $PATH\n```\n$x$", "chat-paren", "```sh\necho $PATH\n```\n\\(x\\)"),
    (r"literal \$ and \(x\)", "dollar", r"literal \$ and $x$"),
]

for i, (src, dialect, want) in enumerate(CASES, 1):
    got = finalize(src, dialect)
    assert got == want, (i, src, got, want)
    assert finalize(got, dialect) == got, ("not idempotent", i)
    assert not recognized_non_target(got, dialect), ("non-target remains", i)
print(f"OK: {len(CASES)} math-serialization cases")
