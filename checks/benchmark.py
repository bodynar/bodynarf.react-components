"""Prepare prompts offline. Explicit --send uses only reviewed documentation snippets."""
import argparse
import ast
import re
import subprocess
import json
import pathlib
import hashlib
import tempfile
import zipfile

root = pathlib.Path('test-results/doc15-1c3d368')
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
instruction = """Write a React 19 strict TSX file for @bodynarf/react.components 2.0.0.
Use the appropriate ready-made library components. Default export a function App. No custom CSS.
Return raw TSX only, without fences. Use only the documentation supplied here.
No tools, network or filesystem. One attempt. Task: """

model = 'gpt-6.3-astra'
hashes = {
    'site': 'c804b8bdbac242307359b96218601315601c5b0b9be34d21cfef24c7f49a3b4a',
    'package': '359112f1450a6a0726d355883e79999e1309949a7494d5e6cb6196050c2ce7d6',
}



def baseline(name):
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
                    if token[0] == chr(96) and token[-1] == chr(96) and chr(96) not in token[1:-1]:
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


def files(name):
    directory = pathlib.Path('public/ai/2.0.0')
    catalog = json.loads((directory / 'catalog.json').read_text(encoding='utf8'))
    if catalog['version'] != '2.0.0' or catalog['schema'] != 1:
        raise ValueError('Unexpected catalog')
    fragments = []
    for page in pages[name]:
        key = page.split('/')[1]
        entry = next(item for item in catalog['entries'] if item['id'] == key)
        public = {k: entry[k] for k in ('exportName', 'importStatement', 'purpose', 'constraints')}
        text = (directory / (('components/' if not page.startswith('hooks/') else 'hooks/') + key + '.md')).read_text(encoding='utf8')
        parts = [json.dumps(public, ensure_ascii=False), text]
        if entry.get('examples'):
            example = directory / ('examples/' + key + '-basic.tsx')
            parts.insert(1, example.read_text(encoding='utf8'))
        fragments.append('\n'.join(parts)[:5000])
    return '\n\n'.join(fragments)


def check_docs(text):
    if re.search(r'(?i)secret|password|api[-_]?key|bearer |private key|access[-_]?token|https?://|process\.env|@app/|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}', text):
        raise ValueError('Review required before transmission')


def run(name, repeat, mode, docs, send):
    check_docs(docs)
    prompt = instruction + tasks[name] + '\n\nDocumentation:\n' + docs
    if mode == 'mcp':
        prompt = instruction.split('Use only the documentation')[0] + (
            'Use only local bbr MCP documentation. Call search_components with query "" and version "2.0.0" '
            'then get_component_api for the primary component before answering. '
            'Use at most 5 bbr tool calls total. No other tools, network or filesystem. One attempt. Task: '
        ) + tasks[name]
    digest = hashlib.sha256(prompt.encode()).hexdigest()
    folder = root / mode
    folder.mkdir(exist_ok=True)
    dest = folder / f'{name}-{repeat}'
    if not send:
        dest.with_suffix('.txt').write_bytes(prompt.encode())
        print(dest, len(docs), digest[:10])
        return
    if dest.with_suffix('.txt').read_bytes() != prompt.encode():
        raise ValueError('Prompt changed since review')
    if dest.with_suffix('.json').exists():
        raise FileExistsError(dest)
    with tempfile.TemporaryDirectory(prefix='bbr-run-') as cwd:
        args = ['codex', 'exec', '--ignore-user-config', '--no-read-memories', '--no-subagents',
                '--ephemeral', '--web-search', 'disabled', '--skip-git-repo-check',
                '--sandbox', 'read-only', '--effort', 'low', '--json', '-m', model, '-']
        if mode == 'mcp':
            server = pathlib.Path('scripts/mcp.mjs').resolve().as_posix()
            args[2:2] = ['-c', 'mcp_servers.bbr.command="node"',
                         '-c', 'mcp_servers.bbr.args=' + json.dumps([server, '--benchmark', name]),
                         '-c', 'mcp_servers.bbr.required=true']
        result = subprocess.run(args, cwd=cwd, capture_output=True, timeout=180, encoding='utf8',
                                input=prompt, errors='replace')
    events = [json.loads(line) for line in result.stdout.splitlines()]
    if result.returncode:
        raise RuntimeError([e.get('message', '')[:300] for e in events if e['type']=='error'] or result.stderr[-250:])
    items = [e['item'] for e in events if e['type']=='item.completed']
    calls = [i for i in items if i['type'] == 'mcp_tool_call']
    evidence = []
    if mode == 'mcp':
        primary = dict(choice='Progress', form='Text', table='ComplexTable', portal='ModalWrapper')[name]
        if not 2 <= len(calls) <= 5:
            raise ValueError('Invalid MCP call count')
        for call in calls:
            result = call.get('result') or {}
            if (call.get('server') != 'bbr' or call.get('status') != 'completed'
                    or result.get('isError') or call.get('error')):
                raise ValueError('Unsuccessful MCP request: ' + call['tool'])
            text = result['content'][0]['text']
            data = json.loads(text)
            if data['version'] != '2.0.0' or data['schema'] != 1:
                raise ValueError('Unexpected response version')
            export = data['result']['exportName'] if call['tool'] == 'get_component_api' else None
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
    messages = [i['text'] for i in items if i['type']=='agent_message']
    source = messages[-1].strip().removeprefix('```tsx').removesuffix('```').strip()
    dest.with_suffix('.tsx').write_bytes(source.encode())
    record = dict(model=model, promptHash=digest, outputHash=hashlib.sha256(source.encode()).hexdigest(),
                  usage=events[-1]['usage'])
    if calls:
        record['tools'] = evidence
    dest.with_suffix('.json').write_text(json.dumps(record), encoding='utf8')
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
    for repeat in range(2):
        for name in tasks:
            if options.case and name != options.case or options.repeat is not None and repeat != options.repeat:
                continue
            docs = baseline(name) if options.mode == 'baseline' else files(name) if options.mode == 'files' else ''
            run(name, repeat, options.mode, docs, options.send)
