# Math serialization

Use this **after Surface Compaction and before Gate**. Surface Compaction has already decided which mathematical runs are inline and which are display. This layer owns only the final delimiter dialect.

## 1. Authority and precedence

Freeze `math_serialization` in the task contract using strict precedence:

1. explicit user instruction;
2. hard destination/host requirement;
3. skill default.

For ordinary ChatGPT chat with no explicit override, the default is `chat-paren`.

Supported dialects:

- `chat-paren`: inline `\(...\)`, display `\[...\]`;
- `dollar`: inline `$...$`, display `$$...$$`;
- `preserve`: only when the user explicitly asks to preserve the source/draft dialect;
- `auto`: resolve once at task-contract time, then behave as one concrete dialect.

A user request such as `用 $ 和 $$` or `不要 \( \)，全部用美元符号` overrides the ChatGPT default. Do not refuse or silently normalize it back to `chat-paren`.

## 2. Orthogonality

Delimiter dialect is **not** a typography decision. Never use the requested delimiter syntax as a reason to promote/demote a formula between inline and display.

The pipeline is:

`semantic math -> Surface Compaction chooses inline/display -> Math Serialization chooses delimiters`.

Thus the same compacted math run serializes as:

- inline: `\(x+1\)` under `chat-paren`, `$x+1$` under `dollar`;
- display: `\[x+1\]` under `chat-paren`, `$$x+1$$` under `dollar`.

## 3. Deterministic finalizer

When executable script support is available, run `scripts/finalize_math_serialization.py --dialect <chat-paren|dollar>` on the exact final draft after Surface Compaction. The program must:

- convert non-target math delimiters to the target dialect;
- preserve the inline/display class;
- ignore fenced code blocks and inline code spans;
- preserve escaped literal delimiters such as `\$`;
- leave unmatched currency/plain-text dollar signs alone;
- validate that no recognized non-target math delimiters remain outside code.

The finalizer is a **serializer**, not a prose rewriter. It must not change formula content, punctuation outside delimiters, paragraph structure, or mathematical semantics.

If executable script support is unavailable, perform the equivalent stateful scan manually. Do not use a blind global string replacement.

## 4. Gate

Before emission:

- `chat-paren`: no recognized `$...$` / `$$...$$` math may remain outside code;
- `dollar`: no recognized `\(...\)` / `\[...\]` math may remain outside code;
- no mixed dialect unless the user explicitly requested mixed syntax;
- code spans/fences and escaped literal dollars are exempt;
- inline/display choices must still match Surface Compaction.

Failure here is a serialization-contract failure, not a reason to reopen Solve/Reduce/Represent or to change formula layout.
