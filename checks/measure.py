"""Compare first attempts to fixed screenshots. No uploads."""
import hashlib
import json
import pathlib
import argparse
from PIL import Image, ImageChops

parser = argparse.ArgumentParser()
parser.add_argument("mode", choices=["baseline", "files", "mcp"])
mode = parser.parse_args().mode
project = pathlib.Path(__file__).resolve().parents[1]
directory = project / 'test-results/doc15-1c3d368' / mode
first, final = [json.loads((directory / (name + '.json')).read_text(encoding='utf8'))
                for name in ('results', 'fixed')]


def passed(row):
    """Both viewports must pass without compilation errors."""
    return not row['diagnostics'] and row['results'] == {'390': 'passed', '1440': 'passed'}


def pixels(case, width, directory, first):
    """Count differing RGB pixels, leaving compilation failures unmeasured."""
    name = case.split('-')[0]
    path = directory / f'{case}-{width}.png'
    if not path.exists():
        path = directory / f'{case}-{width}-failed.png'
    if first[case]['diagnostics']:
        return None
    ref = Image.open(project / f'checks/reference/reference-{name}-{width}.png').convert('RGB')
    shot = Image.open(path).convert('RGB')
    if ref.size != shot.size:
        raise ValueError('Inconsistent dimensions')
    diff = ImageChops.difference(shot, ref)
    r, g, b = diff.split()
    return ref.width * ref.height - ImageChops.lighter(ImageChops.lighter(r, g), b).histogram()[0]


expected = {f'{case}-{n}' for n in (0, 1) for case in ('choice', 'form', 'table', 'portal')}
if set(first) != expected or set(final) != expected:
    raise ValueError('Incomplete experiment')
if len({r['model'] for r in first.values()}) != 1:
    raise ValueError('Mixed models')
records = []
for case, row in first.items():
    for suffix, key in [('txt', 'promptHash'), ('tsx', 'outputHash')]:
        digest = hashlib.sha256((directory / (case + '.' + suffix)).read_bytes()).hexdigest()
        if digest != row[key] or digest != final[case][key]:
            raise ValueError('Stale input or result for ' + case)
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
