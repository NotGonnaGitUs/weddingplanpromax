# Higgsfield MCP — Vendor & panorama image generation

Use this workflow in **Cursor** after authenticating the Higgsfield plugin (`Settings → Tools & MCPs → Higgsfield → Connect`).

Vendor heroes are **static files** under `apps/web/assets/vendors/`. The web demo probes those paths at runtime — no Express API required.

## 1. Destination seed IDs

`priya-arjun`, `jake-emily`, `marcus-david`, `sofia-mateo`, `aiko-wei`, `lena-sarah`, `kwame-ngozi`

Categories (lowercase filenames): `travel`, `venue`, `catering`, `flowers`, `music`

Plan UI labels `Caterer` / `Florist` map to `catering` / `flowers` automatically.

## 2. Generate vendor heroes in Cursor

For each destination × category, ask Cursor:

```
/higgs Generate this vendor hero image, 16:9, isometric Blender-style product viz:
Isometric 3D render, Blender-style product visualization for a [category] vendor at [location],
soft studio lighting, matte materials, clean background gradient, wedding marketplace hero.

Save the result to apps/web/assets/vendors/priya-arjun/venue.webp
```

Or natural language:

```
Generate a Higgsfield image for the Goa wedding venue vendor page — isometric 3D Blender render,
beach arch, marigold palette. Save to apps/web/assets/vendors/priya-arjun/venue.webp
```

The app auto-detects `apps/web/assets/vendors/{seedId}/{category}.{webp|jpg|png}` on next load.

## 3. Optional 360° panorama skybox

Save equirectangular (2:1) panoramas next to the hero images:

```
apps/web/assets/weddings/{seedId}-pano.jpg
```

Example prompt:

```
Seamless 360-degree equirectangular panorama, 2:1 aspect ratio, of a destination wedding
ceremony venue in Goa. Tropical beach coastal atmosphere at golden hour, decorated floral
ceremony arch in one direction, continuous wrap, level horizon, no people, no text.
Save to apps/web/assets/weddings/priya-arjun-pano.jpg
```

When present, the 3D scene uses an inverted sphere skybox; otherwise it mirror-tiles the hero photo into the sky cylinder.

## 4. Verify in the app

```bash
npm run dev:web
```

1. Open http://localhost:5173
2. Pick a destination chip → finish plan → Vendors tab
3. Row thumbnails + drawer hero should badge **Higgsfield AI** when a file exists
4. Enter the wedding scene — immersive sky / feathered ceremony backdrop
