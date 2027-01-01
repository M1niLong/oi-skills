#!/usr/bin/env python3
from __future__ import annotations

import argparse
import sys


def escaped(text: str, i: int) -> bool:
    n = 0
    j = i - 1
    while j >= 0 and text[j] == "\\":
        n += 1
        j -= 1
    return n % 2 == 1


def find_unescaped(text: str, token: str, start: int, *, same_line: bool = False) -> int:
    i = start
    while True:
        j = text.find(token, i)
        if j < 0:
            return -1
        if same_line and "\n" in text[start:j]:
            return -1
        if not escaped(text, j):
            return j
        i = j + len(token)



def looks_like_currency_open(text: str, i: int) -> bool:
    if i + 1 >= len(text) or not text[i + 1].isdigit():
        return False
    prev = text[i - 1] if i > 0 else " "
    # A bare dollar followed immediately by a digit at a word/space boundary is
    # much more likely currency/plain text than an opening math delimiter.
    return prev.isspace() or prev in "([{,:;"

def plausible_inline_dollar(text: str, i: int, j: int) -> bool:
    # Conservative: require nonempty content, no newline, and a closing delimiter.
    body = text[i + 1 : j]
    if not body or "\n" in body:
        return False
    # Avoid interpreting common currency/plain-text forms such as "$10" as math.
    # A closing $ already removes most ambiguity; reject whitespace-only bodies.
    return bool(body.strip())


def convert_plain_segment(text: str, dialect: str) -> str:
    out: list[str] = []
    i = 0
    n = len(text)
    while i < n:
        # TeX paren/bracket delimiters.
        if text.startswith(r"\(", i) and not escaped(text, i):
            j = find_unescaped(text, r"\)", i + 2)
            if j >= 0:
                body = text[i + 2 : j]
                out.append(("$" + body + "$") if dialect == "dollar" else text[i : j + 2])
                i = j + 2
                continue
        if text.startswith(r"\[", i) and not escaped(text, i):
            j = find_unescaped(text, r"\]", i + 2)
            if j >= 0:
                body = text[i + 2 : j]
                out.append(("$$" + body + "$$") if dialect == "dollar" else text[i : j + 2])
                i = j + 2
                continue

        # Dollar display before inline dollar.
        if text.startswith("$$", i) and not escaped(text, i):
            j = find_unescaped(text, "$$", i + 2)
            if j >= 0:
                body = text[i + 2 : j]
                out.append((r"\[" + body + r"\]") if dialect == "chat-paren" else text[i : j + 2])
                i = j + 2
                continue
        if text[i] == "$" and not escaped(text, i) and not looks_like_currency_open(text, i):
            j = find_unescaped(text, "$", i + 1, same_line=True)
            if j >= 0 and not text.startswith("$$", j) and plausible_inline_dollar(text, i, j):
                body = text[i + 1 : j]
                out.append((r"\(" + body + r"\)") if dialect == "chat-paren" else text[i : j + 1])
                i = j + 1
                continue

        out.append(text[i])
        i += 1
    return "".join(out)


def finalize(text: str, dialect: str) -> str:
    """Convert recognized math outside Markdown code while preserving code exactly."""
    out: list[str] = []
    plain: list[str] = []

    def flush() -> None:
        if plain:
            out.append(convert_plain_segment("".join(plain), dialect))
            plain.clear()

    i = 0
    n = len(text)
    fence = None
    while i < n:
        if fence is not None:
            if text.startswith(fence, i):
                out.append(fence)
                i += len(fence)
                fence = None
            else:
                out.append(text[i])
                i += 1
            continue

        # Fenced code: preserve verbatim until matching marker.
        if text.startswith("```", i) or text.startswith("~~~", i):
            flush()
            fence = text[i : i + 3]
            out.append(fence)
            i += 3
            continue

        # Inline code: preserve a run using the exact backtick fence length.
        if text[i] == "`":
            flush()
            k = i
            while k < n and text[k] == "`":
                k += 1
            marker = text[i:k]
            j = text.find(marker, k)
            if j < 0:
                plain.append(text[i])
                i += 1
                continue
            out.append(text[i : j + len(marker)])
            i = j + len(marker)
            continue

        plain.append(text[i])
        i += 1

    flush()
    return "".join(out)


def recognized_non_target(text: str, dialect: str) -> list[str]:
    # Re-run the same stateful segmentation and detect only complete recognized math spans.
    issues: list[str] = []
    # Convert to target then compare idempotence plus scan for forbidden paired syntax.
    # We intentionally ignore code by replacing it with spaces of equal length.
    masked = []
    i = 0
    n = len(text)
    fence = None
    while i < n:
        if fence is not None:
            if text.startswith(fence, i):
                masked.append(" " * len(fence)); i += len(fence); fence = None
            else:
                masked.append(" "); i += 1
            continue
        if text.startswith("```", i) or text.startswith("~~~", i):
            fence = text[i:i+3]; masked.append("   "); i += 3; continue
        if text[i] == "`":
            k=i
            while k<n and text[k]=='`': k+=1
            marker=text[i:k]; j=text.find(marker,k)
            if j>=0:
                masked.append(" "*(j+len(marker)-i)); i=j+len(marker); continue
        masked.append(text[i]); i+=1
    m="".join(masked)
    if dialect == "dollar":
        if r"\(" in m and r"\)" in m: issues.append("chat-paren inline math remains")
        if r"\[" in m and r"\]" in m: issues.append("chat-paren display math remains")
    else:
        # Detect complete dollar pairs conservatively through a no-op conversion comparison.
        if convert_plain_segment(m, "chat-paren") != m:
            issues.append("dollar math remains")
    return issues


def main() -> None:
    ap = argparse.ArgumentParser(description="Normalize Markdown/ChatGPT math delimiters outside code.")
    ap.add_argument("--dialect", choices=["chat-paren", "dollar"], required=True)
    ap.add_argument("--check", action="store_true", help="fail if non-target recognized math remains after finalization")
    ap.add_argument("path", nargs="?", help="input file; stdin if omitted")
    args = ap.parse_args()

    text = open(args.path, encoding="utf-8").read() if args.path else sys.stdin.read()
    result = finalize(text, args.dialect)
    if args.check:
        issues = recognized_non_target(result, args.dialect)
        if issues:
            print("ERROR: " + "; ".join(issues), file=sys.stderr)
            raise SystemExit(2)
    sys.stdout.write(result)


if __name__ == "__main__":
    main()
