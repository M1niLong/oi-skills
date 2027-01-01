#!/usr/bin/env python3
import argparse
import re
from pathlib import Path


def parse_args():
    p = argparse.ArgumentParser()
    p.add_argument('--corpus', required=True, help='directory containing luogu-article-<id>__*.md')
    p.add_argument('--skill', default=str(Path(__file__).resolve().parents[1]))
    return p.parse_args()


def resolve_md_link(file: Path, target: str) -> Path:
    target = target.split('#', 1)[0]
    return (file.parent / target).resolve()


def main():
    a = parse_args()
    skill = Path(a.skill).resolve()
    refs = skill / 'references'
    style = refs / 'style'
    coverage = refs / 'coverage'
    corpus = Path(a.corpus)
    errs = []

    src = {}
    for f in corpus.glob('*.md'):
        m = re.search(r'luogu-article-([A-Za-z0-9]+)__', f.name)
        if m:
            src[m.group(1)] = f.read_text(encoding='utf-8').replace('\r\n', '\n')

    # Provenance is maintenance metadata in style index/catalog files.
    # Resolve Markdown links by normal relative-path semantics.
    index_map = {}
    line_re = re.compile(r'\[[^\]]+\]\(([^)]+\.md)\).*?\[source:?\s*`([A-Za-z0-9]+)`\]')
    metadata_files = sorted([*style.rglob('index.md'), *style.rglob('catalog.md')])
    for idx in metadata_files:
        for target, aid in line_re.findall(idx.read_text(encoding='utf-8')):
            dest = resolve_md_link(idx, target)
            try:
                rel = dest.relative_to(skill).as_posix()
            except ValueError:
                errs.append(f'{idx.relative_to(skill)}: style target escapes skill: {target}')
                continue
            if rel in index_map and index_map[rel] != aid:
                errs.append(f'{idx.relative_to(skill)}: conflicting source for {rel}')
            index_map[rel] = aid

    exemplar_files = []
    for mode in ['log', 'brief', 'short', 'full', 'hint', 'oc']:
        d = style / mode
        exemplar_files += [f for f in sorted(d.glob('*.md')) if f.name not in {'index.md', 'catalog.md'}]

    for f in exemplar_files:
        rel = f.relative_to(skill).as_posix()
        aid = index_map.get(rel)
        if not aid:
            errs.append(f'{rel}: missing source provenance in index/catalog')
            continue
        if aid not in src:
            errs.append(f'{rel}: source {aid} missing from corpus')
            continue
        text = f.read_text(encoding='utf-8').replace('\r\n', '\n').rstrip()
        if not text:
            errs.append(f'{rel}: empty exemplar')
            continue
        if text not in src[aid]:
            errs.append(f'{rel}: file is not one contiguous verbatim source substring')
        if f.parent.name in {'log', 'brief', 'short', 'full'}:
            for line in text.splitlines():
                s = line.strip()
                if re.match(r'^#{2,6}\s', s):
                    errs.append(f'{rel}: source heading leaked into normal exemplar: {s[:60]}')
                if re.match(r'^!\[.*\]\(', s):
                    errs.append(f'{rel}: image markup leaked into normal exemplar')
                if re.match(r'^-{3,}\s*$', s):
                    errs.append(f'{rel}: horizontal rule leaked into normal exemplar')

    exemplar_rels = {f.relative_to(skill).as_posix() for f in exemplar_files}
    for rel in sorted(set(index_map) - exemplar_rels):
        errs.append(f'style metadata points to missing exemplar file: {rel}')

    # One coverage alignment per sidecar; sidecars must not bundle unrelated algorithms.
    alignment_re = re.compile(
        r'exemplar:\s*`(references/style/[^`]+\.md)`\s*\nsource:\s*`([A-Za-z0-9]+)`'
    )
    alignment_count = 0
    seen_alignment_exemplars = set()
    sidecars = sorted(coverage.rglob('*.md'))
    for f in sidecars:
        pairs = alignment_re.findall(f.read_text(encoding='utf-8'))
        if len(pairs) != 1:
            errs.append(f'{f.relative_to(skill)}: coverage sidecar must contain exactly one alignment, found {len(pairs)}')
            continue
        rel, aid = pairs[0]
        alignment_count += 1
        if rel in seen_alignment_exemplars:
            errs.append(f'{f.relative_to(skill)}: duplicate coverage alignment for {rel}')
        seen_alignment_exemplars.add(rel)
        if rel not in index_map:
            errs.append(f'{f.relative_to(skill)}: coverage exemplar is not indexed: {rel}')
        elif index_map[rel] != aid:
            errs.append(f'{f.relative_to(skill)}: coverage source mismatch for {rel}: {aid} != {index_map[rel]}')
        expected = Path(rel).stem.lower() + '.md'
        if f.name != expected:
            errs.append(f'{f.relative_to(skill)}: sidecar filename should match exemplar stem {expected}')

    # Corpus provenance marker.
    sources = (refs / 'corpus' / 'sources.md').read_text(encoding='utf-8')
    if 'bopw5whj' in sources and 'link-only' not in sources.lower():
        errs.append('references/corpus/sources.md: bopw5whj must be marked link-only')

    # Regression fixtures and smoke/release layers.
    reg = refs / 'regression'
    fixtures = sorted(f for f in reg.glob('r*.md') if f.name != 'README.md')
    nums = []
    for f in fixtures:
        m = re.fullmatch(r'r([0-9]{2})\.md', f.name)
        if not m:
            errs.append(f'{f.relative_to(skill)}: regression fixture filename must be rNN.md')
            continue
        nums.append(int(m.group(1)))
        text = f.read_text(encoding='utf-8')
        if '## Prompt' not in text or '## Evaluator notes' not in text:
            errs.append(f'{f.relative_to(skill)}: missing Prompt or Evaluator notes section')
            continue
        prompt = text.split('## Prompt', 1)[1].split('## Evaluator notes', 1)[0].strip()
        notes = text.split('## Evaluator notes', 1)[1].strip()
        if not prompt:
            errs.append(f'{f.relative_to(skill)}: empty Prompt section')
        if not notes:
            errs.append(f'{f.relative_to(skill)}: empty Evaluator notes section')
    if nums and nums != list(range(1, max(nums) + 1)):
        errs.append(f'references/regression: fixture numbering is not contiguous: {nums}')

    readme = (reg / 'README.md').read_text(encoding='utf-8')
    for f in fixtures:
        if f.name not in readme and f'r{int(f.stem[1:])}' not in readme:
            errs.append(f'{f.relative_to(skill)}: missing from full release README')

    smoke = reg / 'SMOKE.md'
    if not smoke.exists():
        errs.append('references/regression/SMOKE.md: missing smoke suite')
    else:
        smoke_text = smoke.read_text(encoding='utf-8')
        smoke_targets = re.findall(r'\[[^\]]+\]\((r[0-9]{2}\.md)\)', smoke_text)
        if not (10 <= len(set(smoke_targets)) <= 16):
            errs.append(f'references/regression/SMOKE.md: expected 10-16 unique smoke cases, found {len(set(smoke_targets))}')
        for t in smoke_targets:
            if not (reg / t).exists():
                errs.append(f'references/regression/SMOKE.md: missing fixture {t}')
        for required in ['r36.md', 'r37.md', 'r42.md', 'r43.md', 'r44.md', 'r45.md', 'r46.md']:
            if required not in smoke_targets:
                errs.append(f'references/regression/SMOKE.md: architecture safety case {required} missing')

    # Link architecture: standard relative links everywhere below root; SKILL directly exposes control-plane refs.
    md_link = re.compile(r'\[[^\]]*\]\(([^)]+\.md(?:#[^)]*)?)\)')
    skill_text = (skill / 'SKILL.md').read_text(encoding='utf-8')
    direct = set(md_link.findall(skill_text))
    required_direct = {
        'references/solution-selection.md',
        'references/semantic-reduction.md',
        'references/representation-search.md',
        'references/surface-writing.md',
        'references/reasoning-patterns.md',
        'references/adaptive-strategies.md',
        'references/constructions.md',
        'references/visuals.md',
        'references/regression/SMOKE.md',
        'references/regression/README.md',
        'references/corpus/manifest.md',
        'references/corpus/sources.md',
        'references/quality-checklist.md',
    }
    for rel in sorted(required_direct - direct):
        errs.append(f'{rel}: control/maintenance reference is not directly linked from SKILL.md')

    if len((skill / 'SKILL.md').read_text(encoding='utf-8').splitlines()) > 120:
        errs.append('SKILL.md: control plane exceeds 120 lines; move details into direct references')

    surface = (refs / 'surface-writing.md').read_text(encoding='utf-8')
    if re.search(r'(?i)use\s+[A-Z]\s+by\s+default|default mix|default pair', surface):
        errs.append('references/surface-writing.md: production style routing contains a permanent default mix')
    for bad in ['coverage/brief.md', 'coverage/short.md', 'coverage/full.md']:
        if bad in surface or (refs / bad).exists():
            errs.append(f'legacy aggregate coverage path remains: references/{bad}')

    for legacy in ['core-style.md', 'modes.md', 'spine-canonicalization.md']:
        if (refs / legacy).exists():
            errs.append(f'references/{legacy}: legacy architecture file should be removed')

    # Production surface file must directly reference its runtime exemplar leaves, not style index/catalog files.
    surface_links = set(md_link.findall(surface))
    if any('/index.md' in x or '/catalog.md' in x for x in surface_links):
        errs.append('references/surface-writing.md: production path must not route through style index/catalog')
    prod_style_targets = [x for x in surface_links if x.startswith('style/')]
    if len(prod_style_targets) < 20:
        errs.append(f'references/surface-writing.md: too few direct runtime exemplar links ({len(prod_style_targets)})')

    # Verify every Markdown link using standard relative semantics and forbid pseudo-root links below SKILL.md.
    all_md = [skill / 'SKILL.md', *refs.rglob('*.md')]
    for f in all_md:
        text = f.read_text(encoding='utf-8')
        for target in md_link.findall(text):
            raw = target.split('#', 1)[0]
            if raw.startswith(('http://', 'https://')):
                continue
            if f != skill / 'SKILL.md' and raw.startswith('references/'):
                errs.append(f'{f.relative_to(skill)}: nested Markdown link uses pseudo-root path -> {raw}')
                continue
            dest = resolve_md_link(f, raw)
            if not dest.exists():
                errs.append(f'{f.relative_to(skill)}: broken Markdown link -> {raw}')

    # Metadata indexes/catalogs should expose every raw exemplar for provenance.
    metadata_links = set(index_map)
    for rel in sorted(exemplar_rels - metadata_links):
        errs.append(f'{rel}: style exemplar missing maintenance provenance link')

    if errs:
        print('\n'.join('ERROR: ' + e for e in errs))
        return 1

    represented = set(index_map.values())
    print(
        f'OK: {len(exemplar_files)} raw verbatim exemplar files validated against {len(src)} corpus articles; '
        f'{len(represented)}/{len(src)} corpus articles represented; '
        f'{alignment_count} per-exemplar coverage sidecars validated; '
        f'{len(fixtures)} release regressions + {len(set(smoke_targets)) if smoke.exists() else 0} smoke cases; '
        f'control-plane and standard-relative-link architecture valid'
    )
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
