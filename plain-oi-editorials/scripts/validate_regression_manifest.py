#!/usr/bin/env python3
from __future__ import annotations
import argparse
import re
import sys
from pathlib import Path
from urllib.parse import urlparse
import yaml

ID_RE = re.compile(r'^R([1-9][0-9]*)$')
FILE_RE = re.compile(r'^r([0-9]{2,})\.md$')
VALID_ORIGINS = {'synthetic','original','derived','user-authored'}


def die(msg: str) -> None:
    print(f'ERROR: {msg}', file=sys.stderr)
    raise SystemExit(1)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--manifest', default='references/regression/manifest.yaml')
    ap.add_argument('--regression-dir', default='references/regression')
    ap.add_argument('--smoke', default='references/regression/SMOKE.md')
    args = ap.parse_args()

    manifest_path = Path(args.manifest)
    reg_dir = Path(args.regression_dir)
    data = yaml.safe_load(manifest_path.read_text(encoding='utf-8'))
    cases = data.get('cases') or []
    if not cases:
        die('manifest contains no cases')

    seen_ids, seen_files = set(), set()
    expected_smoke = set()
    for c in cases:
        cid = c.get('id')
        fn = c.get('file')
        if not isinstance(cid,str) or not ID_RE.match(cid): die(f'invalid case id: {cid!r}')
        if cid in seen_ids: die(f'duplicate id: {cid}')
        seen_ids.add(cid)
        if not isinstance(fn,str) or not FILE_RE.match(fn): die(f'{cid}: invalid file: {fn!r}')
        if fn in seen_files: die(f'duplicate file: {fn}')
        seen_files.add(fn)
        if not (reg_dir/fn).is_file(): die(f'{cid}: missing fixture {reg_dir/fn}')
        num=int(ID_RE.match(cid).group(1))
        fnum=int(FILE_RE.match(fn).group(1))
        if num != fnum: die(f'{cid}: id/file number mismatch: {fn}')

        for key in ('stage','mode','length','failure_class','suite','affected_by'):
            v=c.get(key)
            if not isinstance(v,list) or not v: die(f'{cid}: {key} must be a non-empty list')
        if 'release' not in c['suite']: die(f'{cid}: every fixed fixture must be in release suite')
        if 'smoke' in c['suite']: expected_smoke.add(cid)

        src=((c.get('meta') or {}).get('source_problem') or {})
        origin=src.get('origin')
        if origin not in VALID_ORIGINS: die(f'{cid}: invalid source_problem.origin {origin!r}')
        url=src.get('url')
        title=src.get('title')
        relation=src.get('relation')
        if not isinstance(relation,str) or not relation.strip(): die(f'{cid}: source relation is required')
        if origin in {'original','derived'}:
            if not isinstance(title,str) or not title.strip(): die(f'{cid}: public source title is required')
            if not isinstance(url,str) or not url.strip(): die(f'{cid}: public original/derived fixture must include source URL')
            p=urlparse(url)
            if p.scheme not in {'http','https'} or not p.netloc: die(f'{cid}: invalid source URL {url!r}')
        if origin == 'synthetic' and url is not None:
            die(f'{cid}: synthetic fixture should not claim a source URL')

        cp=c.get('safety_counterpart')
        if cp is not None and not ID_RE.match(cp): die(f'{cid}: invalid safety_counterpart {cp!r}')
        for rid in c.get('related',[]):
            if not ID_RE.match(rid): die(f'{cid}: invalid related id {rid!r}')

    actual_files={p.name for p in reg_dir.glob('r[0-9][0-9]*.md')}
    if seen_files != actual_files:
        missing=sorted(actual_files-seen_files)
        extra=sorted(seen_files-actual_files)
        die(f'manifest/file mismatch; unindexed={missing}, missing_files={extra}')

    for c in cases:
        if c.get('safety_counterpart') and c['safety_counterpart'] not in seen_ids:
            die(f"{c['id']}: unknown safety_counterpart {c['safety_counterpart']}")
        for rid in c.get('related',[]):
            if rid not in seen_ids: die(f"{c['id']}: unknown related id {rid}")

    smoke_text=Path(args.smoke).read_text(encoding='utf-8')
    actual_smoke=set(re.findall(r'\[?(R[0-9]+)\]?', smoke_text))
    # Ignore prose mentions not linked as list items by using line anchors.
    actual_smoke=set()
    for line in smoke_text.splitlines():
        if line.lstrip().startswith('- '):
            m=re.search(r'\b(R[0-9]+)\b', line)
            if m: actual_smoke.add(m.group(1))
    if actual_smoke != expected_smoke:
        die(f'SMOKE.md differs from manifest smoke suite; manifest={sorted(expected_smoke)}, file={sorted(actual_smoke)}')

    print(f'OK: {len(cases)} regression cases, {len(expected_smoke)} smoke cases, provenance complete')

if __name__ == '__main__':
    main()
