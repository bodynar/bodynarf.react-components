"""Offline checks for the benchmark harness. No model or network required."""
import hashlib
import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest.mock import patch

if __package__:
    from . import benchmark, measure
else:
    import benchmark
    import measure


class BenchmarkTests(unittest.TestCase):
    def test_original_and_repair_are_hashed_separately(self):
        """A valid repair preserves the hash of the first submitted TSX."""
        with TemporaryDirectory() as folder:
            root = Path(folder)

            def put(suffix, data):
                """Write one attempt and return its digest."""
                (root / ('form-0.' + suffix)).write_bytes(data)
                return hashlib.sha256(data).hexdigest()
            with self.assertRaisesRegex(ValueError, "Missing first attempt"):
                measure.verify_sources(root, "form-0", {"repaired": True}, {})

            original = put('tsx', b'first')
            first = dict(promptHash=put('txt', b'prompt'), outputHash=original,
                         testedHash=original, repaired=False)
            last = dict(first, repaired=True, testedHash=put('fixed.tsx', b'fixed'))
            measure.verify_sources(root, 'form-0', first, last)
            put('fixed.tsx', b'changed')
            with self.assertRaisesRegex(ValueError, 'testedHash'):
                measure.verify_sources(root, 'form-0', first, last)

    def test_cli_environment_excludes_unrelated_variables(self):
        """Pass only the process settings needed by the CLI."""
        with patch.dict(benchmark.os.environ, {"PATH": "local", "EXAMPLE_TOKEN": "secret"}, clear=True):
            self.assertEqual(benchmark.cli_environment(), {"PATH": "local"})

    def test_mcp_limits_and_review_gate(self):
        """Reject unsafe responses and unreviewed prompts before launching a process."""
        response = dict(version="2.0.0", schema=1, result="OK")
        self.assertEqual(benchmark.parse_mcp_response(json.dumps(response)), response)
        with self.assertRaisesRegex(ValueError, "Oversized"):
            benchmark.parse_mcp_response("x" * (benchmark.MAX_MCP_CHARS + 1))
        for value in ("https://example.org", "key_ghp_" + "a" * 24, "token_sk-" + "x" * 24):
            with self.subTest(value=value), self.assertRaises(ValueError):
                benchmark.parse_mcp_response(json.dumps(dict(response, result=value)))
        with TemporaryDirectory() as folder, patch.object(benchmark, 'root', Path(folder)), \
                patch.object(benchmark, "subprocess") as process:
            with self.assertRaisesRegex(ValueError, "Prepare and review"):
                benchmark.run("form", 0, "mcp", "", True)
            process.run.assert_not_called()

    def test_rejects_malformed_mcp_records(self):
        record = dict(version="2.0.0", schema=1, result="OK")
        for value in [None, [], {}, dict(record, version="1.0.0"), dict(record, schema=True),
                      dict(record, schema=1.0), dict(record, schema=2), dict(record, result=float("nan")),
                      dict(record, result=float("inf")), {k: v for k, v in record.items() if k != "result"}]:
            with self.subTest(value=value), self.assertRaises(ValueError):
                benchmark.parse_mcp_response(json.dumps(value))
        with self.assertRaisesRegex(ValueError, "nested"):
            benchmark.parse_mcp_response(json.dumps(record).replace('"OK"', "[" * 100 + "]" * 100))
        with self.assertRaises(ValueError):
            benchmark.parse_mcp_response(json.dumps(record).replace("OK", r"https\u003a//example.org"))

    def test_denies_credential_formats(self):
        """Only documentation can be submitted."""
        benchmark.check_docs("Button caption task-123456789012")
        for text in ("-----BEGIN", "eyJheader.body.signature", "ghp_" + "a" * 22, "sk-" + "x" * 30):
            with self.subTest(text=text), self.assertRaises(ValueError):
                benchmark.check_docs(text)

    def test_frozen_mcp_prompts_and_no_overwrite(self):
        """The reviewed inputs remain byte-identical across repeats."""
        manifest = benchmark.project / "docs/measurements/mcp.json"
        with TemporaryDirectory() as folder, patch.object(benchmark, 'root', Path(folder)):
            for row in json.loads(manifest.read_text(encoding="utf8")):
                case, repeat = row['case'].split('-')
                benchmark.run(case, int(repeat), 'mcp', '', False)
                path = Path(folder) / 'mcp' / (row['case'] + '.txt')
                self.assertEqual(hashlib.sha256(path.read_bytes()).hexdigest(), row['prompt'])
                with self.assertRaises(FileExistsError):
                    benchmark.run(case, int(repeat), 'mcp', '', False)

    def test_cli_errors_do_not_become_measurements(self):
        """Incomplete CLI sessions must not count as results."""
        for text in ("", "noise", "{}", '{"type":"turn.completed"}'):
            with self.subTest(text=text), self.assertRaises(ValueError):
                benchmark.read_events(SimpleNamespace(returncode=0, stdout=text))
        with self.assertRaises(RuntimeError):
            benchmark.read_events(SimpleNamespace(returncode=1, stdout="ignored"))
        event = {"type": "turn.completed", "usage": dict(input_tokens=2, output_tokens=1, cached_input_tokens=0)}
        self.assertEqual(benchmark.read_events(SimpleNamespace(returncode=0, stdout=json.dumps(event))), [event])


if __name__ == "__main__":
    unittest.main()
