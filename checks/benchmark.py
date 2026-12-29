"""Prepare prompts offline. Explicit --send uses only reviewed documentation snippets."""
import argparse
import ast
import hashlib
import json
import math
from typing import NoReturn
import os
import pathlib
import re
import subprocess
import tempfile
import zipfile

EXPECTED_VERSION = '2.0.0'
EXPECTED_SCHEMA = 1
MAX_MCP_CHARS = 2_000_000

project = pathlib.Path(__file__).resolve().parents[1]
root = project / 'test-results/doc15-1c3d368'
tasks = {
    'choice': 'Show progress of a read-only task, 35 out of 100, as a horizontal bar with a visible caption 35% and an accessible name.',
    'form': 'Create a controlled text field labelled Name and a Save button disabled until nonempty. On Save render the typed name in an output element.',
    'table': 'Display Ada, Bob, Eve in a table with a Name column. Use built-in pagination, two rows per page. Page 2 shows only Eve.',
    'portal': 'Add a button named Open. On click display a portal dialog titled Details containing Hello. Escape closes it and restores focus to Open.'
}
pages = {
    'choice': ['components/progress', 'components/circularMeter'],
    'form': ['controls/text', 'components/button'],
    'table': ['components/complexTable', 'hooks/useComplexTable'],
    'portal': ['components/modalWrapper', 'components/button']
}
prefix = f"""Write a React 19 strict TSX file for @bodynarf/react.components {EXPECTED_VERSION}.
Use the appropriate ready-made library components. Default export a function App. No custom CSS.
Return raw TSX only, without fences. """
instruction = prefix + """Use only the documentation supplied here.
No tools, network or filesystem. One attempt. Task: """

model = 'gpt-6.3-astra'
hashes = {
    'site': 'c804b8bdbac242307359b96218601315601c5b0b9be34d21cfef24c7f49a3b4a',
    'package': '359112f1450a6a0726d355883e79999e1309949a7494d5e6cb6196050c2ce7d6',
}


def baseline(name: str) -> str:
    """Read only the frozen site snapshot."""
    snippets = []
    with zipfile.ZipFile(root / 'site.zip') as archive:
        for page in pages[name]:
            doc = archive.read('src/pages/' + page + '/index.tsx').decode('utf-8-sig').replace('\r', '')
            samples = re.findall(r'<CodeExample\s+code=\{\[(.*?)\]\.join\("\\n"\)\}', doc, re.S)
            lines = []
            for sample in samples:
                result = []
                for raw in sample.splitlines():
                    token = raw.strip().removesuffix(',')
                    if not token:
                        continue
                    if token[0] == "`" and token[-1] == "`" and "`" not in token[1:-1]:
                        result.append(token[1:-1])
                    elif token[0] == '"':
                        result.append(json.loads(token))
                    elif token[0] == "'":
                        result.append(ast.literal_eval(token))
                    else:
                        break
                else:
                    if 'https://' in sample or 'name@example.com' in sample or '${' in sample:
                        continue
                    lines.append('\n'.join(result))
            if not lines:
                raise ValueError('Missing examples for ' + page)
            snippets.append(page + '\n' + '\n\n'.join(lines)[:5000])
    return '\n\n'.join(snippets)


def expected_header(data: object) -> bool:
    """Check the frozen experiment version and require an integer schema."""
    return (isinstance(data, dict) and data.get('version') == EXPECTED_VERSION
            and type(data.get('schema')) is int and data['schema'] == EXPECTED_SCHEMA)


def files(name: str) -> str:
    """Collect at most two bounded public records."""
    directory = project / 'public/ai' / EXPECTED_VERSION
    catalog = json.loads((directory / 'catalog.json').read_text(encoding='utf8'))
    if not expected_header(catalog) or not isinstance(catalog.get('entries'), list):
        raise ValueError('Unexpected catalog')
    fragments = []
    for page in pages[name]:
        key = page.split('/')[1]
        entry = next((item for item in catalog['entries'] if item['id'] == key), None)
        if not entry:
            raise ValueError(f'Missing catalog entry: {key}')
        public = {k: entry[k] for k in ('exportName', 'importStatement', 'purpose', 'constraints')}
        text = (directory / (('components/' if not page.startswith('hooks/') else 'hooks/') + key + '.md')).read_text(encoding='utf8')
        parts = [json.dumps(public, ensure_ascii=False), text]
        if entry.get('examples'):
            example = directory / ('examples/' + key + '-basic.tsx')
            parts.insert(1, example.read_text(encoding='utf8'))
        fragments.append('\n'.join(parts)[:5000])
    return '\n\n'.join(fragments)


CREDENTIAL = re.compile(
    r'-----BEGIN|AKIA[0-9A-Z]{16}|'
    r'(?:gh[pousr]_|github_pat_|(?<![a-z0-9])sk-|xox[baprs]-|glpat-)[\w-]{12,}',
    re.I,
)
SENSITIVE = re.compile(
    r'secret|password|api[-_]?key|bearer |private key|access[-_]?token|https?://|process\.env|@app/|'
    r'(?<![A-Z0-9._%+-])[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}',
    re.I,
)


def has_jwt_header(text: str) -> bool:
    """Scan each dotted word once. Base64 is case sensitive."""
    # Even a fragment of a common JSON header (alg, typ or kid) may lack its final dot.
    if re.search(r'eyJ(?:hbGci|0eXAi|raWQi)', text):
        return True
    for match in re.finditer(r'(?<![\w-])[\w-]+\.', text):
        word = match[0][:-1]
        start = word.find('eyJ')
        if start < 0 or start + 3 == len(word):
            continue
        # An embedded prefix may be prose. Also flag a full header cut off before its payload.
        if start == 0 or len(word) - start >= 12 or re.match(r'[\w-]', text[match.end():match.end() + 1]):
            return True
    return False


def check_docs(text: str) -> None:
    """Screen reviewed fragments for common credential and contact formats."""
    if CREDENTIAL.search(text) or has_jwt_header(text):
        raise ValueError('Possible credential in documentation')
    if SENSITIVE.search(text):
        raise ValueError('Review required before transmission')


def read_events(result):
    """Fail closed before writing a partial or malformed model response."""
    if result.returncode:
        raise RuntimeError(f'Codex CLI exited with status {result.returncode}')
    try:
        events = [json.loads(line) for line in result.stdout.splitlines() if line.strip()]
    except json.JSONDecodeError:
        raise ValueError('Malformed CLI event stream') from None
    if not events or any(not isinstance(e, dict) or not e.get('type') for e in events):
        raise ValueError('Missing or invalid CLI events')
    usage = events[-1].get('usage')
    if (events[-1]['type'] != 'turn.completed' or not isinstance(usage, dict)
            or not all(type(usage.get(k)) is int and usage[k] >= 0 for k in ('input_tokens', 'output_tokens', 'cached_input_tokens'))):
        raise ValueError('Incomplete CLI usage report')
    return events


def reject_constant(value: str) -> NoReturn:
    """JSON does not permit NaN or infinity."""
    raise ValueError('Non-finite JSON number: ' + value)


def check_depth(value: object, depth: int = 0) -> None:
    """Bound nesting independently of Python's recursion limit."""
    if depth > 64:
        raise ValueError('MCP response nested too deeply')
    if isinstance(value, float) and not math.isfinite(value):
        reject_constant(str(value))
    if isinstance(value, (dict, list)):
        children = value.values() if isinstance(value, dict) else value
        for child in children:
            check_depth(child, depth + 1)


def unique_fields(pairs: list[tuple[str, object]]) -> dict[str, object]:
    """Reject ambiguous objects before a duplicate can hide an earlier value."""
    result: dict[str, object] = {}
    for key, value in pairs:
        if key in result:
            raise ValueError('Duplicate MCP response field')
        result[key] = value
    return result


def parse_mcp_response(text: str) -> dict:
    """Apply the same disclosure limits as the restricted MCP profile."""
    if len(text) > MAX_MCP_CHARS:
        raise ValueError('Oversized MCP response')
    check_docs(text)
    try:
        data = json.loads(text, parse_constant=reject_constant, object_pairs_hook=unique_fields)
        check_depth(data)
        check_docs(json.dumps(data, ensure_ascii=False, allow_nan=False))
    except RecursionError as exc:
        raise ValueError('MCP response nested too deeply') from exc
    if not expected_header(data) or 'result' not in data:
        raise ValueError('Unexpected response format or version')
    return data


def cli_environment():
    """Pass only process, profile and temporary directory settings to the CLI."""
    allowed = {'PATH', 'PATHEXT', 'HOME', 'USERPROFILE', 'SYSTEMROOT', 'WINDIR', 'COMSPEC',
               'TMP', 'TEMP', 'TMPDIR', 'LOCALAPPDATA', 'APPDATA', 'LANG', 'LC_ALL', 'CODEX_HOME'}
    return {key: value for key, value in os.environ.items() if key.upper() in allowed}


def run(name: str, repeat: int, mode: str, docs: str, send: bool) -> None:
    """Prepare a local prompt or run its approved, unchanged version once."""
    check_docs(docs)
    prompt = instruction + tasks[name] + '\n\nDocumentation:\n' + docs
    if mode == 'mcp':
        prompt = prefix + (
            f'Use only local bbr MCP documentation. Call search_components with query "" and version "{EXPECTED_VERSION}" '
            'then get_component_api for the primary component before answering. '
            'Use at most 5 bbr tool calls total. No other tools, network or filesystem. One attempt. Task: '
        ) + tasks[name]
    digest = hashlib.sha256(prompt.encode()).hexdigest()
    folder = root / mode
    folder.mkdir(parents=True, exist_ok=True)
    dest = folder / f'{name}-{repeat}'
    if not send:
        if dest.with_suffix('.json').exists() or dest.with_suffix('.tsx').exists():
            raise FileExistsError(dest)
        with dest.with_suffix('.txt').open('xb') as prepared:
            prepared.write(prompt.encode())
        print(dest, len(docs), digest[:10])
        return
    records = json.loads((project / 'docs/measurements' / (mode + '.json')).read_text(encoding='utf8'))
    if not any(row['case'] == dest.name and row['prompt'] == digest for row in records):
        raise ValueError('Prompt is outside the reviewed benchmark manifest')
    if not dest.with_suffix('.txt').is_file():
        raise ValueError('Prepare and review the local prompt before using --send')
    if dest.with_suffix('.txt').read_bytes() != prompt.encode():
        raise ValueError('Prompt changed since review')
    if dest.with_suffix('.json').exists() or dest.with_suffix('.tsx').exists():
        raise FileExistsError(dest)
    with tempfile.TemporaryDirectory(prefix='bbr-run-') as cwd:
        args = ['codex', 'exec', '--ignore-user-config', '--no-read-memories', '--no-subagents',
                '--ephemeral', '--web-search', 'disabled', '--skip-git-repo-check',
                '--sandbox', 'read-only', '--effort', 'low', '--json', '-m', model, '-']
        if mode == 'mcp':
            server = (project / 'scripts/mcp.mjs').as_posix()
            args[2:2] = ['-c', 'mcp_servers.bbr.command="node"',
                         '-c', 'mcp_servers.bbr.args=' + json.dumps([server, '--benchmark', name]),
                         '-c', 'mcp_servers.bbr.required=true']
        try:
            result = subprocess.run(args, cwd=cwd, capture_output=True, timeout=180, encoding='utf8',
                                    input=prompt, env=cli_environment(), errors='replace', shell=False)
        except (OSError, subprocess.TimeoutExpired) as exc:
            raise RuntimeError(f'CLI unavailable or timed out for {name}-{repeat}') from exc
    events = read_events(result)
    items = [e.get('item') for e in events if e['type'] == 'item.completed']
    if any(not isinstance(i, dict) or not i.get('type') for i in items):
        raise ValueError('Invalid completed item')
    calls = [i for i in items if i['type'] == 'mcp_tool_call']
    evidence = []
    if mode == 'mcp':
        primary = dict(choice='Progress', form='Text', table='ComplexTable', portal='ModalWrapper')[name]
        if not 2 <= len(calls) <= 5:
            raise ValueError('Invalid MCP call count')
        for call in calls:
            result = call.get('result')
            if not isinstance(result, dict) or call.get('tool') not in (
                    'search_components', 'get_component_api', 'get_component_examples', 'validate_props'):
                raise ValueError('Invalid MCP operation or result')
            if (call.get('server') != 'bbr' or call.get('status') != 'completed'
                    or result.get('isError') or call.get('error')):
                raise ValueError('Unsuccessful MCP request: ' + call['tool'])
            content = result.get('content')
            if not isinstance(content, list) or not content or not isinstance(content[0], dict) or not isinstance(content[0].get('text'), str):
                raise ValueError('Missing MCP response text')
            text = content[0]['text']
            data = parse_mcp_response(text)
            export = None
            if call['tool'] == 'get_component_api':
                if not isinstance(data['result'], dict) or not data['result'].get('exportName'):
                    raise ValueError('Missing MCP component name')
                export = data['result']['exportName']
            evidence.append(dict(tool=call['tool'], export=export, sha256=hashlib.sha256(text.encode()).hexdigest()))
        if (not any(item['tool'] == 'search_components' for item in evidence)
                or not any(item['export'] == primary for item in evidence)):
            raise ValueError('Missing primary component API')
    elif calls:
        raise RuntimeError('Unexpected MCP call')
    # Codex emits an exec dispatch event in addition to the concrete MCP call.
    # Reject actual command_execution, other tools and other MCP servers.
    unexpected = [i['type'] for i in items if i['type'] not in ('agent_message', 'reasoning', 'mcp_tool_call')
                  and not (calls and i['type'] == 'tool_call' and i.get('tool') == 'exec')]
    if unexpected:
        raise RuntimeError('Unexpected tool use: ' + str(unexpected))
    messages = [i.get('text') for i in items if i['type']=='agent_message']
    if not messages or not isinstance(messages[-1], str):
        raise ValueError("Missing CLI answer")
    source = messages[-1].strip().removeprefix('```tsx').removesuffix('```').strip()
    if not source:
        raise ValueError('Empty CLI answer')
    with dest.with_suffix('.tsx').open('xb') as answer:
        answer.write(source.encode())
    record = dict(model=model, promptHash=digest, outputHash=hashlib.sha256(source.encode()).hexdigest(),
                  usage=events[-1]['usage'])
    if calls:
        record['tools'] = evidence
    with dest.with_suffix('.json').open('x', encoding='utf8') as receipt:
        json.dump(record, receipt)
    print(mode, name, repeat, record['usage'], flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--mode', choices=['baseline', 'files', 'mcp'], default='baseline')
    parser.add_argument('--send', action='store_true')
    parser.add_argument('--case', choices=list(tasks))
    parser.add_argument('--repeat', type=int, choices=[0, 1])
    options = parser.parse_args()
    for archive, digest in (hashes.items() if options.mode == 'baseline' else []):
        path = root / (archive + '.zip')
        if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
            raise ValueError(f'Unexpected baseline archive: {path}')
    fragments = {}
    for repeat in range(2):
        if options.repeat is not None and repeat != options.repeat:
            continue
        for name in tasks:
            if options.case and name != options.case:
                continue
            if name not in fragments:
                fragments[name] = baseline(name) if options.mode == 'baseline' else files(name) if options.mode == 'files' else ''
            run(name, repeat, options.mode, fragments[name], options.send)
