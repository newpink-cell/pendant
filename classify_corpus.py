"""
PENDANT — classify_corpus.py
Tags every corpus row 'scene' or 'object' using CLIP text prompts against the
stored image embeddings. No re-embedding — the vectors already exist.

  pip install open_clip_torch torch --quiet
  export SUPABASE_URL=... SUPABASE_SERVICE_KEY=...
  python classify_corpus.py
"""

import json, os
import numpy as np
import torch, open_clip
from supabase import create_client

SCENE = [
    "a painting of people in a landscape",
    "a portrait painting of a person",
    "a photograph of people in a street or room",
    "a landscape painting with sky and horizon",
    "a genre scene painting of daily life",
    "a painting of a city, interior or seascape",
    "a figure drawing of a human body in motion",
]
OBJECT = [
    "a museum artifact photographed on a plain background",
    "a textile fragment",
    "a decorative ornament or repeating pattern",
    "a ceramic vessel or bowl photographed on white",
    "a coin or medal",
    "jewelry photographed on a plain background",
    "a sculpture fragment on a neutral background",
    "a stencil or wallpaper pattern",
    "furniture photographed in a studio",
    "a sword, tool or piece of armor on a plain background",
]

print("loading CLIP text tower (ViT-B-32 / laion2b_s34b_b79k)…")
model, _, _ = open_clip.create_model_and_transforms("ViT-B-32", pretrained="laion2b_s34b_b79k")
tok = open_clip.get_tokenizer("ViT-B-32")
model.eval()

with torch.no_grad():
    t = model.encode_text(tok(SCENE + OBJECT))
    t = (t / t.norm(dim=-1, keepdim=True)).numpy()
T_SCENE, T_OBJ = t[: len(SCENE)], t[len(SCENE):]

sb = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SERVICE_KEY"])

print("pulling embeddings…")
rows, page = [], 0
while True:
    r = sb.table("corpus").select("id, clip").range(page * 1000, page * 1000 + 999).execute()
    if not r.data:
        break
    rows += r.data
    page += 1
    print(f"  {len(rows)}")

scene_ids, object_ids, skipped = [], [], 0
for row in rows:
    v = row["clip"]
    if v is None:
        skipped += 1; continue
    if isinstance(v, str):
        v = json.loads(v)
    v = np.asarray(v, dtype=np.float32)
    v = v / (np.linalg.norm(v) + 1e-8)
    s = float((T_SCENE @ v).max())
    o = float((T_OBJ @ v).max())
    (scene_ids if s >= o else object_ids).append(row["id"])

print(f"\nscene: {len(scene_ids)} | object: {len(object_ids)} | no vector: {skipped}")

def push(ids, kind):
    for i in range(0, len(ids), 500):
        sb.table("corpus").update({"kind": kind}).in_("id", ids[i:i + 500]).execute()
        print(f"  {kind}: {min(i + 500, len(ids))}/{len(ids)}")

push(scene_ids, "scene")
push(object_ids, "object")
print("\ndone. sanity-check in SQL:")
print("  select kind, count(*) from public.corpus group by kind;")
print("  select title, artist from public.corpus where kind='object' limit 15;")