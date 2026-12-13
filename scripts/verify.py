"""Read-only source checks; packaging outputs are isolated under /tmp."""
from pathlib import Path
import hashlib as hashes
import json as structured
import os as environment
import re as expressions
import stat as modes
import subprocess as processes
import tempfile as temporary
from PIL import Image as Raster

repository = Path.cwd()
expected_images = ('1-cover.jpg', '2-fight.jpg', '3-shop.jpg', '4-index.jpg')
actual_images = tuple(sorted(item.name for item in Path('screenshots').iterdir()))
assert actual_images == expected_images, actual_images
for filename in expected_images:
    photograph = Path('screenshots', filename)
    dimensions = Raster.open(photograph).size
    byte_count = photograph.stat().st_size
    assert dimensions == (1280, 720), (filename, dimensions)
    assert byte_count <= 262_144, (filename, byte_count)
    print(f'{filename}: {byte_count} bytes, {dimensions}')

for source in Path('game').rglob('*'):
    if not source.is_file():
        continue
    assert not expressions.search(r'https?://', source.read_text()), source
    if source.suffix == '.js':
        processes.run(['node', '--check', str(source)], check=True)

ignored_directories = {'.git', '.agents', '.codex', '.aws'}
for entry in repository.rglob('*'):
    if ignored_directories.intersection(entry.relative_to(repository).parts):
        continue
    permission = modes.S_IMODE(entry.stat().st_mode)
    assert permission == (0o755 if entry.is_dir() else 0o644), (entry, oct(permission))

packaged_dossiers = []
for iteration in range(2):
    output_directory = temporary.mkdtemp(prefix='reefhaul-v3-package-', dir='/tmp')
    process_environment = environment.environ.copy()
    process_environment['MAKEFUN_OUTPUT_DIR'] = output_directory
    processes.run(['node', 'main.ts'], env=process_environment, check=True)
    dossier = Path(output_directory, 'dossier.json').read_bytes()
    structured.loads(dossier)
    packaged_dossiers.append(dossier)
assert packaged_dossiers[0] == packaged_dossiers[1], 'Independent packaging runs disagree'
digest = hashes.sha256(packaged_dossiers[0]).hexdigest()
print(f'Deterministic dossier: {len(packaged_dossiers[0])} bytes; SHA-256 {digest}')
print('PASS: JavaScript syntax, offline assets, image limits, modes and identical dossier bytes')
