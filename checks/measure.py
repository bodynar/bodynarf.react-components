"""Compare first attempts to fixed screenshots. No uploads."""
import argparse
import hashlib
import json
import pathlib

from PIL import Image, ImageChops

WIDTHS = (390, 1440)
VIEWPORT_KEYS = frozenset(str(width) for width in WIDTHS)
REPEATS = range(2)
CASES = ('choice', 'form', 'table', 'portal')
project = pathlib.Path(__file__).resolve().parents[1]


def case_name(case: str) -> str:
    """Strip only the final repeat suffix."""
    return case.rsplit('-', 1)[0]


def passed(row: dict) -> bool:
    """Both viewports must pass without compilation errors."""
    return (not row['diagnostics'] and set(row['results']) == VIEWPORT_KEYS
            and all(status == 'passed' for status in row['results'].values()))


def pixels(case: str, width: int, directory: pathlib.Path, first: dict) -> int | None:
    """Count differing RGB pixels, leaving compilation failures unmeasured."""
    name = case_name(case)
    if first[case]['diagnostics']:
        return None
    status = first[case]['results'][str(width)]
    suffix = '' if status == 'passed' else '-failed'
    path = directory / f'{case}-{width}{suffix}.png'
    with Image.open(project / f'checks/reference/reference-{name}-{width}.png') as image:
        ref = image.convert('RGB')
    with Image.open(path) as image:
        shot = image.convert('RGB')
    if ref.size != shot.size:
        raise ValueError('Inconsistent dimensions')
    diff = ImageChops.difference(shot, ref)
    r, g, b = diff.split()
    return ref.width * ref.height - ImageChops.lighter(ImageChops.lighter(r, g), b).histogram()[0]


def verify_sources(directory: pathlib.Path, case: str, initial_row: dict, final_row: dict) -> None:
    """Keep the original answer immutable and verify each tested revision independently."""
    if initial_row['repaired']:
        raise ValueError(f'Missing first attempt for {case}')
    for suffix, key in [('txt', 'promptHash'), ('tsx', 'outputHash')]:
        digest = hashlib.sha256((directory / f'{case}.{suffix}').read_bytes()).hexdigest()
        if digest != initial_row[key] or digest != final_row[key]:
            raise ValueError(f'Stale input or result for {case}')
    for row in (initial_row, final_row):
        suffix = 'fixed.tsx' if row['repaired'] else 'tsx'
        tested = hashlib.sha256((directory / f'{case}.{suffix}').read_bytes()).hexdigest()
        if row.get('testedHash') != tested:
            raise ValueError(f'Missing or stale testedHash. Recheck reviewed TSX for {case}')


def main() -> None:
    """Aggregate a complete local run into its versioned report."""
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["baseline", "files", "mcp"])
    mode = parser.parse_args().mode
    directory = project / 'test-results/doc15-1c3d368' / mode
    first = json.loads((directory / 'results.json').read_text(encoding='utf8'))
    final = json.loads((directory / 'fixed.json').read_text(encoding='utf8'))
    expected = {f'{case}-{n}' for n in REPEATS for case in CASES}
    if set(first) != expected or set(final) != expected:
        raise ValueError('Incomplete experiment')
    if len({r['model'] for r in first.values()}) != 1:
        raise ValueError('Mixed models')
    records = []
    for case, row in first.items():
        verify_sources(directory, case, row, final[case])
        if row['promptHash'] != first[f'{case_name(case)}-0']['promptHash']:
            raise ValueError(f'Inconsistent repeat for {case}')
        if any(not r['diagnostics'] and set(r['results']) != VIEWPORT_KEYS
               for r in (row, final[case])):
            raise ValueError(f'Expected browser results at {WIDTHS} for {case}')
        record = dict(case=case, model=row['model'], prompt=row['promptHash'], source=row['outputHash'],
                      input=row['usage']['input_tokens'], cached=row['usage']['cached_input_tokens'],
                      output=row['usage']['output_tokens'], ts=not row['diagnostics'], reuse=row['reuse'],
                      unsupported=row['unsupported'], passed=passed(row), correctionRounds=int(final[case]['repaired']),
                      completed=passed(final[case]), changedPixels=[pixels(case, w, directory, first) for w in WIDTHS])
        if row['diagnostics']:
            record['tsErrors'] = [code for code, _ in row['diagnostics']]
        if 'tools' in row:
            record['tools'] = row['tools']
        records.append(record)
        print(case, record['ts'], record['unsupported'], record['passed'], record['correctionRounds'],
              record['completed'], record['changedPixels'])
    for key in ('input', 'cached', 'output', 'ts', 'reuse', 'passed', 'correctionRounds', 'completed'):
        total = sum(r[key] for r in records)
        print(key, total, total / len(records))
    path = project / 'docs/measurements' / (mode + '.json')
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix('.json.tmp')
    temporary.write_text(json.dumps(records, indent=2) + '\n', encoding='utf8')
    temporary.replace(path)


if __name__ == '__main__':
    main()
