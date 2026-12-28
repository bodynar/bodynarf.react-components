"""Compare first attempts to fixed screenshots. No uploads."""
import hashlib
import json
import pathlib
import argparse
from PIL import Image, ImageChops

project = pathlib.Path(__file__).resolve().parents[1]


def passed(row):
    """Both viewports must pass without compilation errors."""
    return not row['diagnostics'] and row['results'] == {'390': 'passed', '1440': 'passed'}


def pixels(case, width, directory, first):
    """Count differing RGB pixels, leaving compilation failures unmeasured."""
    name = case.split('-')[0]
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


def verify_sources(directory, case, first, final):
    """Keep the original answer immutable and verify each tested revision independently."""
    for suffix, key in [('txt', 'promptHash'), ('tsx', 'outputHash')]:
        digest = hashlib.sha256((directory / f'{case}.{suffix}').read_bytes()).hexdigest()
        if digest != first[key] or digest != final[key]:
            raise ValueError('Stale input or result for ' + case)
    for row in (first, final):
        suffix = 'fixed.tsx' if row['repaired'] else 'tsx'
        tested = hashlib.sha256((directory / f'{case}.{suffix}').read_bytes()).hexdigest()
        if row.get('testedHash') != tested:
            raise ValueError('Missing or stale testedHash. Recheck reviewed TSX for ' + case)


def main():
    """Aggregate a complete local run into its versioned report."""
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["baseline", "files", "mcp"])
    mode = parser.parse_args().mode
    directory = project / 'test-results/doc15-1c3d368' / mode
    first, final = [json.loads((directory / (name + '.json')).read_text(encoding='utf8'))
                    for name in ('results', 'fixed')]


    expected = {f'{case}-{n}' for n in (0, 1) for case in ('choice', 'form', 'table', 'portal')}
    if set(first) != expected or set(final) != expected:
        raise ValueError('Incomplete experiment')
    if len({r['model'] for r in first.values()}) != 1:
        raise ValueError('Mixed models')
    records = []
    for case, row in first.items():
        verify_sources(directory, case, row, final[case])
        if row['promptHash'] != first[case[:-1] + '0']['promptHash']:
            raise ValueError('Inconsistent repeat for ' + case)
        if row['repaired'] or any(not r['diagnostics'] and set(r['results']) != {'390', '1440'}
                                  for r in (row, final[case])):
            raise ValueError('Missing first attempt or browser checks for ' + case)
        record = dict(case=case, model=row['model'], prompt=row['promptHash'], source=row['outputHash'],
                      input=row['usage']['input_tokens'], cached=row['usage']['cached_input_tokens'],
                      output=row['usage']['output_tokens'], ts=not row['diagnostics'], reuse=row['reuse'],
                      unsupported=row['unsupported'], passed=passed(row), correctionRounds=int(final[case]['repaired']),
                      completed=passed(final[case]), changedPixels=[pixels(case, w, directory, first) for w in (390, 1440)])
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
