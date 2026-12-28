"""Offline checks for the benchmark harness. No model or network required."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
import benchmark
import unittest
from types import SimpleNamespace
from benchmark import check_docs, read_events


class BenchmarkTests(unittest.TestCase):
    def test_denies_credential_formats(self):
        check_docs("Button caption")
        for text in ("-----BEGIN", "eyJheader.body.signature", "ghp_" + "a" * 22, "sk-" + "x" * 30):
            with self.assertRaises(ValueError):
                check_docs(text)

    def test_frozen_mcp_prompts_and_no_overwrite(self):
        manifest = benchmark.project / "docs/measurements/mcp.json"
        with TemporaryDirectory() as folder, patch.object(benchmark, 'root', Path(folder)):
            for row in json.loads(manifest.read_text(encoding="utf8")):
                case, repeat = row['case'].split('-')
                benchmark.run(case, int(repeat), 'mcp', '', False)
                path = Path(folder) / 'mcp' / (row['case'] + '.txt')
                self.assertEqual(benchmark.hashlib.sha256(path.read_bytes()).hexdigest(), row['prompt'])
                with self.assertRaises(FileExistsError):
                    benchmark.run(case, int(repeat), 'mcp', '', False)

    def test_cli_errors_do_not_become_measurements(self):
        for text in ("", "noise", "{}", '{"type":"turn.completed"}'):
            with self.assertRaises(ValueError):
                read_events(SimpleNamespace(returncode=0, stdout=text))
        with self.assertRaises(RuntimeError):
            read_events(SimpleNamespace(returncode=1, stdout="ignored"))
        event = {"type": "turn.completed", "usage": dict(input_tokens=2, output_tokens=1, cached_input_tokens=0)}
        self.assertEqual(read_events(SimpleNamespace(returncode=0, stdout=json.dumps(event))), [event])


if __name__ == "__main__":
    unittest.main()
