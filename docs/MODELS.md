# Real 3D models

Animals can be added as real 3D models (`.glb` files). Nothing is listed by default, so the site works exactly as before until you add one.

## Add a model

1. Put the file in `public/models/`, for example `public/models/whale-shark.glb`.
2. Add a line to `src/lib/models.json`:

```json
{
  "models": [
    {
      "file": "whale-shark",
      "zone": 0,
      "count": 1,
      "length": 9,
      "turn": 0,
      "speed": 0.04,
      "rx": 14,
      "rz": 8,
      "cz": -8,
      "spreadY": 4,
      "credit": "Whale shark by Author, CC-BY 4.0, https://example.com/page"
    }
  ]
}
```

| Field | Meaning |
| --- | --- |
| `file` | Name without `.glb`. |
| `zone` | 0 sunlight, 1 twilight, 2 midnight, 3 abyss, 4 hadal. |
| `count` | How many swim in the water (phones get half when more than 3). |
| `length` | Size in the scene. A big fish is 6 to 9, a small one 1 to 2. |
| `turn` | Try 90, 180 or 270 if the animal swims sideways or backwards. |
| `speed`, `rx`, `rz`, `cz`, `spreadY` | How wide and how fast it swims. Optional. |
| `credit` | Who made it and the licence. Keep it so the credit is not lost. |

3. `npm run dev` and scroll to that zone. If the file is missing or broken, nothing is drawn and the rest of the scene keeps working (the browser console shows a warning).

If the model has an animation (a swimming loop), the first one plays by itself.

## Where to find models

Look for the licence on every model. CC0 needs no credit. CC-BY needs the author's credit (put it in `credit` and in the README). Do not use "no derivatives" or "non-commercial" models if the site may ever earn money.

## Keep them light

The site runs on phones. Aim for under 1.5 MB and under 20,000 triangles per model, with textures no bigger than 1024 px. `gltf-transform optimize in.glb out.glb` (from `@gltf-transform/cli`) shrinks most files a lot.
