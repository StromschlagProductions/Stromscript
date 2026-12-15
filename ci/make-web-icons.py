"""Deterministic size conversions of the existing Windows icon; no new artwork."""
from pathlib import Path
from PIL import Image
import shutil
root = Path(__file__).resolve().parent.parent
out = root / 'web/public/icons'
out.mkdir(parents=True, exist_ok=True)
master = Image.open(root / 'assets/stromscript-icon.png').convert('RGBA')
for size in (16, 32, 48, 180, 192, 512):
    master.resize((size, size), Image.Resampling.LANCZOS).save(out / f'stromscript-{size}.png')
shutil.copyfile(root / 'assets/stromscript.ico', root / 'web/public/favicon.ico')
