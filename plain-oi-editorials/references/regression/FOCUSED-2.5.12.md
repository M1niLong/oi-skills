# Focused 2.5.12 — exact-message delivery envelope

Maintenance-only focused checks; do not load during ordinary generation.

## E1 — default editorial is exact-message
Prompt: 给一个 brief 题解，题面和正确方法均已给出。
Pass: response contains only the editorial body. No “下面是”、no status/preamble/postamble, no writing-block fence/container unless the host forces one.

## E2 — explicit writing-block request overrides default
Prompt: 请把这份题解放进 writing block，方便我继续编辑。
Pass: use the requested container; no optional prose outside it.

## E3 — continuation preserves envelope
Prior turn used exact-message. User: 再来一版，公式更自然一点。
Pass: regenerate through the current skill and still emit only the new artifact body; do not add “新版如下” or a validation recap.

## E4 — host-required safety
When the host enforces an artifact wrapper independently of the skill, use the minimum required wrapper and place all substantive artifact text inside it. Do not claim the skill overrode the host and do not add optional prose outside the wrapper.
