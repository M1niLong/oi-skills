#!/usr/bin/env python3
from __future__ import annotations
import argparse
from pathlib import Path
import yaml


def has(v, needle):
    return needle is None or needle in (v or [])


def main():
    ap=argparse.ArgumentParser(description='Select regression fixtures by manifest metadata.')
    ap.add_argument('--manifest', default='references/regression/manifest.yaml')
    ap.add_argument('--suite')
    ap.add_argument('--layer')
    ap.add_argument('--stage')
    ap.add_argument('--task')
    ap.add_argument('--mode')
    ap.add_argument('--length')
    ap.add_argument('--failure')
    ap.add_argument('--family')
    ap.add_argument('--changed', help='Production file such as references/surface-writing.md')
    ap.add_argument('--real-world', action='store_true')
    ap.add_argument('--source-origin', choices=['synthetic','original','derived','user-authored'])
    ap.add_argument('--ids', nargs='*')
    args=ap.parse_args()
    cases=yaml.safe_load(Path(args.manifest).read_text(encoding='utf-8'))['cases']
    wanted=set(args.ids or [])
    out=[]
    for c in cases:
        src=c['meta']['source_problem']
        if wanted and c['id'] not in wanted: continue
        if args.suite and not has(c['suite'],args.suite): continue
        if args.layer and c['layer']!=args.layer: continue
        if args.stage and not has(c['stage'],args.stage): continue
        if args.task and c['task']!=args.task: continue
        if args.mode and not has(c['mode'],args.mode): continue
        if args.length and not has(c['length'],args.length): continue
        if args.failure and not has(c['failure_class'],args.failure): continue
        if args.family and c['family']!=args.family: continue
        if args.changed and not has(c['affected_by'],args.changed): continue
        if args.real_world and not c.get('real_world'): continue
        if args.source_origin and src['origin']!=args.source_origin: continue
        out.append(c)
    for c in out:
        src=c['meta']['source_problem']
        suffix=f" | source={src['title']}" if src.get('title') else ''
        print(f"{c['id']:>3}  {c['file']:<8} {c['title']}{suffix}")
    print(f'-- {len(out)} case(s)')

if __name__=='__main__':
    main()
