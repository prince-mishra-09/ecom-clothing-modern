# Atelier Kora — 3D Product Models Directory

Place your real garment `.glb` (recommended) or `.gltf` 3D model files inside this folder.

## Expected Naming Convention
Every product in `src/data/products.ts` is already pre-wired to a configurable path matching its slug:

| Product | Expected File Path |
| --- | --- |
| Kora Heavyweight Oversized Tee | `public/models/products/kora-oversized-heavyweight-tee.glb` |
| Sora Relaxed Linen Shirt | `public/models/products/sora-linen-relaxed-shirt.glb` |
| Mori Boxy Fleece Hoodie | `public/models/products/mori-boxy-drop-shoulder-hoodie.glb` |
| Nila Draped Midi Dress | `public/models/products/nila-draped-midi-dress.glb` |
| Elan Sand Loopback Hoodie | `public/models/products/elan-sand-zip-hoodie.glb` |
| Arav Tailored Utility Jacket | `public/models/products/arav-tailored-utility-jacket.glb` |
| Tara Handloom Chanderi Kurta | `public/models/products/tara-handloom-kurta-set.glb` |
| Lina Crisp Poplin Shirt | `public/models/products/lina-poplin-oversized-shirt.glb` |
| Zara Cropped Linen Shacket | `public/models/products/zara-cropped-linen-shacket.glb` |
| Asha Cloud-Soft Supima Tee | `public/models/products/asha-cloud-soft-beige-tee.glb` |
| Kavi Raw Silk Nehru Jacket | `public/models/products/kavi-embroidered-nehru-jacket.glb` |
| Maya Merino Knit Wrap Dress | `public/models/products/maya-knitted-wrap-dress.glb` |
| Kabir Heavy Zip Hoodie | `public/models/products/kabir-heavy-fleece-zip-hoodie.glb` |
| Meera Handblock Anarkali Kurta | `public/models/products/meera-blockprint-anarkali-kurta.glb` |

> As soon as a `.glb` file is placed at its expected path, the reusable `<Product3DViewer />` automatically detects it, lazy-loads the Three.js WebGL scene, and activates full 360° rotation, zoom, camera presets, scroll-driven showcase, and live color swatch tinting — **no code edits needed**.

## Recommended Export Checklist (Blender / CLO 3D / Marvelous Designer)
- **Format:** Binary glTF (`.glb`) with embedded PBR textures (baseColor, normal, roughness/metallic).
- **Scale & Origin:** Apply transforms (`Ctrl + A`), keep real-world meters, and center the garment origin nicely. The viewer automatically normalizes and centers the bounding box too.
- **Polycount:** Target **15k–60k triangles** for crisp drape folds and fast mobile 60fps rendering.
- **Textures:** 1K–2K JPEG/WebP/PNG textures (avoid 8K raw maps to keep load times fast on mobile).
- **Color Customization:** To tint only specific fabric parts when users switch swatches (leaving buttons, zippers, or stitching natural), list those material names inside `model3d.tintableMaterials` in `src/data/products.ts`.
  ```ts
  model3d: {
    path: '/models/products/sora-linen-relaxed-shirt.glb',
    scale: 1,
    positionY: 0,
    rotationY: 0,
    tintableMaterials: ['Main_Linen_Fabric'],
  }
  ```
- **Missing files:** When a `.glb` file has not been uploaded yet, the viewer displays a polished interactive fallback image state instead of a fake primitive model.
