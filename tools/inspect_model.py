"""Inspect only local configuration/index files. Optional tokenizers for plain UTF-8 text."""
from __future__ import annotations
import argparse
import hashlib
import json
from pathlib import Path
import unicodedata

FIELDS = (
    'model_type', 'num_hidden_layers', 'hidden_size', 'vocab_size',
    'num_attention_heads', 'num_key_value_heads', 'head_dim', 'n_routed_experts',
    'n_shared_experts', 'num_experts_per_tok', 'moe_latent_size', 'moe_intermediate_size',
    'moe_shared_expert_intermediate_size', 'mamba_head_dim', 'mamba_num_heads',
    'ssm_state_size', 'max_position_embeddings', 'tie_word_embeddings',
    'hybrid_override_pattern', 'mtp_hybrid_override_pattern', 'num_nextn_predict_layers',
)


def checksum(path: Path) -> str:
    h = hashlib.sha256()
    with path.open('rb') as file:
        for chunk in iter(lambda: file.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def inspect(folder: Path, hash_weights: bool = False) -> dict:
    root = folder.resolve(strict=True)
    if not root.is_dir():
        raise ValueError("Cần chọn thư mục mô hình")
    result = {'sha256': {}, 'missing': []}

    def local(name):
        file = (root / name).resolve()
        if not file.is_relative_to(root):
            raise ValueError('Đường dẫn phải nằm trong thư mục đã chọn')
        return file

    for name in ['config.json', 'tokenizer.json', 'tokenizer_config.json',
                 'model.safetensors.index.json', 'LICENSE', 'README.md']:
        file = local(name)
        if not file.is_file():
            result['missing'].append(name)
            continue
        result['sha256'][name] = checksum(file)
        if name == 'config.json':
            raw = json.loads(file.read_text(encoding='utf-8'))
            result['config'] = {key: raw[key] for key in FIELDS if key in raw}
            pattern = raw.get('hybrid_override_pattern')
            if isinstance(pattern, str):
                result['layer_counts'] = {key: pattern.count(key) for key in sorted(set(pattern))}
                result['length_matches'] = len(pattern) == raw.get('num_hidden_layers')
        if name == 'model.safetensors.index.json':
            idx = json.loads(file.read_text(encoding='utf-8'))
            weights = idx['weight_map']
            if not isinstance(weights, dict) or not weights:
                raise ValueError('weight_map trống hoặc sai định dạng')
            shards = sorted(set(weights.values()))
            result['index'] = {
                'entries': len(weights), 'shard_count': len(shards),
                'tensor_bytes_declared': idx.get('metadata', {}).get('total_size'),
                'files': [], 'missing': [], 'bytes_on_disk': 0,
            }
            for shard in shards:
                if not shard.endswith('.safetensors') or Path(shard).is_absolute():
                    raise ValueError('Tên tệp trọng số không hợp lệ')
                path = local(shard)
                if not path.is_file():
                    result['index']['missing'].append(shard)
                    continue
                size = path.stat().st_size
                result['index']['bytes_on_disk'] += size
                result['index']['files'].append({'file': shard, 'bytes': size})
                if hash_weights:
                    result['sha256'][shard] = checksum(path)
    return result


def measure(tokenizer, corpus: Path) -> dict:
    """Each line is a separate document. Skip zero-byte records and exclude line endings."""
    tokens = nbytes = docs = 0
    tokenizer.no_padding()
    tokenizer.no_truncation()
    with corpus.open(encoding='utf-8-sig') as f:
        for line in f:
            text = unicodedata.normalize('NFC', line.rstrip('\r\n'))
            if not text:
                continue
            tokens += len(tokenizer.encode(text, add_special_tokens=False).ids)
            nbytes += len(text.encode('utf-8'))
            docs += 1
    if not nbytes:
        raise ValueError('Văn bản trống')
    return {'normalization': 'NFC', 'documents': docs, 'utf8_bytes': nbytes,
            'tokens': tokens, 'tokens_per_byte': tokens / nbytes,
            'bytes_per_token': nbytes / tokens if tokens else None,
            'raw_corpus_sha256': checksum(corpus)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--text', type=Path, help='Plain UTF-8, one document per line')
    parser.add_argument('--hash-weights', action='store_true',
                        help='Read every indexed shard to compute SHA-256, without loading tensors')
    args = parser.parse_args()
    try:
        result = inspect(args.folder, args.hash_weights)
        if args.text:
            from tokenizers import Tokenizer, __version__
            tokenizer = Tokenizer.from_file(str(args.folder / 'tokenizer.json'))
            result['tokenization'] = {**measure(tokenizer, args.text), 'tokenizers': __version__}
        print(json.dumps(result, ensure_ascii=False, indent=2))
    except ImportError:
        parser.error('Tùy chọn --text cần gói tokenizers. Cài bằng python -m pip install tokenizers.')
    except (ValueError, OSError, TypeError, KeyError) as error:
        parser.error(str(error))


if __name__ == '__main__':
    main()
