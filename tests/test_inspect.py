import json
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace

from tools.inspect_model import inspect, measure


class FixtureTokenizer:
    def no_padding(self):
        pass

    def no_truncation(self):
        pass

    def encode(self, text, add_special_tokens):
        assert not add_special_tokens
        return SimpleNamespace(ids=text.split())


class TestInspect(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.folder = Path(folder.name)
        self.index = self.folder / 'model.safetensors.index.json'

    def test_index_and_missing(self):
        (self.folder / 'config.json').write_text(json.dumps({
            'hybrid_override_pattern': 'ME*', 'num_hidden_layers': 3}))
        self.index.write_text(json.dumps({'weight_map': {
            'a': '1.safetensors', 'b': '1.safetensors', 'c': '2.safetensors'}}))
        (self.folder / '1.safetensors').write_bytes(b'test')
        result = inspect(self.folder, True)
        self.assertTrue(result['length_matches'])
        self.assertEqual(result['index']['entries'], 3)
        self.assertEqual(result['index']['shard_count'], 2)
        self.assertEqual(result['index']['missing'], ['2.safetensors'])
        self.assertEqual(result['index']['bytes_on_disk'], 4)
        self.assertEqual(len(result['sha256']['1.safetensors']), 64)

    def test_outside_folder(self):
        self.index.write_text(json.dumps({'weight_map': {'a': '../1.safetensors'}}))
        with self.assertRaises(ValueError):
            inspect(self.folder)

    def test_count_plain_text_with_fixture(self):
        data = self.folder / 'input.txt'
        data.write_text('e\u0302\u0301\n\nA B', encoding='utf-8')
        result = measure(FixtureTokenizer(), data)
        self.assertEqual(result['tokens'], 3)
        self.assertEqual(result['documents'], 2)
        self.assertEqual(result['utf8_bytes'], 6)
        self.assertEqual(result['tokens_per_byte'], .5)


if __name__ == '__main__':
    unittest.main()
