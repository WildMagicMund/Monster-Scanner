"""Makes bird-vectors.bin for the bird helper. Run it again after adding or renaming birds in species.js.

Needs Python with numpy, and three files from https://huggingface.co/johnlian/WingCLIP-0.3 in one folder:
labels.json, text_classifier_fp32.npy and bird_probe.json. Also needs Node, to read species.js.
    python3 make-bird-vectors.py <that folder>
"""
import json, struct, subprocess, sys
from pathlib import Path
import numpy as np

here, src = Path(__file__).resolve().parent, Path(sys.argv[1])
js = ('const fs=require("fs"),vm=require("vm"),c=vm.createContext({});'
      'vm.runInContext(fs.readFileSync("creatures.js","utf8")+fs.readFileSync("species.js","utf8")+";globalThis.out=SPECIES",c);'
      'console.log(JSON.stringify(c.out.filter(s=>s.group==="bird")))')
birds = json.loads(subprocess.run(['node', '-e', js], cwd=here, capture_output=True, text=True, check=True).stdout)
labels = json.loads((src / 'labels.json').read_text())
by_sci = {l[1]: i for i, l in enumerate(labels)}
by_name = {l[0].lower(): i for i, l in enumerate(labels)}      # a few have newer scientific names there
rows = [by_sci.get(b['sci'], by_name.get(b['name'].lower())) for b in birds]
lost = [b['name'] for b, r in zip(birds, rows) if r is None]
if lost: sys.exit(f'Not in WingCLIP: {lost}')
vectors = np.load(src / 'text_classifier_fp32.npy')[rows]
vectors = vectors / np.linalg.norm(vectors, axis=1, keepdims=True)
probe = json.loads((src / 'bird_probe.json').read_text())
head = json.dumps({
    'model': 'johnlian/WingCLIP-0.3', 'credit': 'WingCLIP-0.3 by John Lian, CC BY-NC 4.0, non-commercial use only',
    'sci': [b['sci'] for b in birds],
    'probe': {'bias': probe['bias'], 'a': probe['platt_a'], 'b': probe['platt_b'], 'threshold': probe['threshold']},
}).encode()
data = np.vstack([vectors, [probe['coef']]]).astype('<f4').tobytes()
(here / 'bird-vectors.bin').write_bytes(struct.pack('<I', len(head)) + head + data)
print(f'{len(birds)} birds saved')
