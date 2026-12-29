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
    def setUp(self):
        self.response = dict(version=benchmark.EXPECTED_VERSION, schema=benchmark.EXPECTED_SCHEMA, result="OK")

    def test_catalog_schema_must_be_an_integer(self):
        for record in [None, {}, dict(self.response, schema=True), dict(self.response, schema=1.0)]:
            with self.subTest(record=record):
                self.assertFalse(benchmark.expected_header(record))
        self.assertTrue(benchmark.expected_header(self.response))

    def test_original_and_repair_are_hashed_separately(self):
        """A valid repair preserves the hash of the first submitted TSX."""
        with TemporaryDirectory() as folder:
            root = Path(folder)

            case = "form-0"

            def put(suffix, data):
                """Write one attempt and return its digest."""
                (root / (case + '.' + suffix)).write_bytes(data)
                return hashlib.sha256(data).hexdigest()
            with self.assertRaisesRegex(ValueError, "Missing first attempt"):
                measure.verify_sources(root, case, {"repaired": True}, {})

            original = put('tsx', b'first')
            first = dict(promptHash=put('txt', b'prompt'), outputHash=original,
                         testedHash=original, repaired=False)
            last = dict(first, repaired=True, testedHash=put('fixed.tsx', b'fixed'))
            measure.verify_sources(root, case, first, last)
            put('fixed.tsx', b'changed')
            with self.assertRaisesRegex(ValueError, 'testedHash'):
                measure.verify_sources(root, case, first, last)

    def test_cli_environment_excludes_unrelated_variables(self):
        """Pass only the process settings needed by the CLI."""
        with patch.dict(benchmark.os.environ, {"PATH": "local", "EXAMPLE_TOKEN": "secret"}, clear=True):
            self.assertEqual(benchmark.cli_environment(), {"PATH": "local"})

    def test_mcp_limits_and_review_gate(self):
        """Reject unsafe responses and unreviewed prompts before launching a process."""
        response = self.response
        self.assertEqual(benchmark.parse_mcp_response(json.dumps(response)), response)
        with self.assertRaisesRegex(ValueError, "Oversized"):
            benchmark.parse_mcp_response("x" * (benchmark.MAX_MCP_CHARS + 1))
        for value in ("https://example.org", "key_ghp_" + "a" * 24, "token_sk-" + "x" * 24):
            with self.subTest(value=value), self.assertRaises(ValueError):
                benchmark.parse_mcp_response(json.dumps(dict(response, result=value)))
        with TemporaryDirectory() as folder, patch.object(benchmark, 'root', Path(folder)), \
                patch.object(benchmark, "subprocess") as process:
            with self.assertRaisesRegex(ValueError, "Prepare and review"):
                benchmark.run("form", 0, "mcp", docs="", send=True)
            process.run.assert_not_called()

    def test_rejects_malformed_mcp_records(self):
        record = self.response
        for value in [
            None, [], {},
            dict(record, version=benchmark.EXPECTED_VERSION + "-other"),
            dict(record, schema=True),
            dict(record, schema=1.0),
            dict(record, schema=benchmark.EXPECTED_SCHEMA + 1),
            {k: v for k, v in record.items() if k != "result"},
        ]:
            with self.subTest(value=value), self.assertRaisesRegex(ValueError, "Unexpected response"):
                benchmark.parse_mcp_response(json.dumps(value))

        raw_response = self.raw_response

        for literal in ("NaN", "Infinity", "-Infinity", "1e999"):
            with self.subTest(literal=literal), self.assertRaisesRegex(ValueError, "Non-finite"):
                benchmark.parse_mcp_response(raw_response(literal))
        with self.assertRaisesRegex(ValueError, "nested"):
            benchmark.parse_mcp_response(raw_response("[" * 100 + "]" * 100))
        with self.assertRaisesRegex(ValueError, "Review required"):
            benchmark.parse_mcp_response(raw_response(r'"https\u003a//example.org"'))

    def raw_response(self, literal):
        """Keep valid metadata when testing syntax that json.dumps cannot encode."""
        marker = "__RAW_RESULT__"
        envelope = json.dumps(dict(self.response, result=marker))
        return envelope.replace(json.dumps(marker), literal)

    def test_rejects_duplicate_fields_even_when_nested_or_escaped(self):
        for literal in [r'1,"res\u0075lt":0', r'{"a":1,"a":2}']:
            with self.subTest(literal=literal), self.assertRaisesRegex(ValueError, "Duplicate"):
                benchmark.parse_mcp_response(self.raw_response(literal))

    def test_screens_long_strings_and_email_addresses(self):
        # These words resemble a JWT prefix but contain no encoded header.
        for sentence in ("TheyJustDo.", "Eyja.", "eyjafjallajokull."):
            benchmark.check_docs(sentence)
        benchmark.check_docs("eyJ" * 100_000)
        for sample in ["eyJheader.", "prefixeyJheader.body.signature", "xeyJhbGciOiJIUzI1NiJ9. ",
                       "xeyJhbGci.", "truncated eyJhbGciOiJIUzI1NiJ9"]:
            with self.subTest(sample=sample), self.assertRaisesRegex(ValueError, "Possible credential"):
                benchmark.check_docs(sample)
        for prefix in ("ghp_", "github_pat_", "xoxb-", "glpat-"):
            with self.subTest(prefix=prefix), self.assertRaisesRegex(ValueError, "Possible credential"):
                benchmark.check_docs("word" + prefix + "a" * 30)
        with self.assertRaisesRegex(ValueError, "Review required"):
            benchmark.check_docs("Email: name+tag@example.org")

    def test_denies_credential_formats(self):
        """Only documentation can be submitted."""
        benchmark.check_docs("Button caption task-123456789012")
        for text in ("-----BEGIN", "eyJheader.body.signature", "ghp_" + "a" * 22, "sk-" + "x" * 30):
            with self.subTest(text=text), self.assertRaisesRegex(ValueError, "Possible credential"):
                benchmark.check_docs(text)

    def test_frozen_mcp_prompts_and_no_overwrite(self):
        """The reviewed inputs remain byte-identical across repeats."""
        manifest = benchmark.project / "docs/measurements/mcp.json"
        with TemporaryDirectory() as folder, patch.object(benchmark, 'root', Path(folder)):
            rows = json.loads(manifest.read_text(encoding="utf8"))
            expected = {f"{case}-{n}" for n in measure.REPEATS for case in measure.CASES}
            self.assertCountEqual([row["case"] for row in rows], expected)
            for row in rows:
                case, repeat = row['case'].rsplit('-', 1)
                benchmark.run(case, int(repeat), 'mcp', docs='', send=False)
                path = Path(folder) / 'mcp' / (row['case'] + '.txt')
                self.assertEqual(hashlib.sha256(path.read_bytes()).hexdigest(), row['prompt'])
                with self.assertRaises(FileExistsError):
                    benchmark.run(case, int(repeat), 'mcp', docs='', send=False)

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
