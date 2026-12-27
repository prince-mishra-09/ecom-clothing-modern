import os
from collections import deque
from PIL import Image, ImageEnhance, ImageFilter
import numpy as np

SRC_DIR = r"C:\Users\mrpri\.gemini\antigravity\brain\f8fc7031-3456-4345-b556-8ff80b5b13ee"
OUT_DIR = r"e:\clothing\public\images"
os.makedirs(OUT_DIR, exist_ok=True)

EDITORIAL = {
    "hero-main.jpg": ("luxury_editorial_hero_1797701567814.jpg", 1800),
    "brand-atelier.jpg": ("slow_fashion_atelier_craft_1797701749084.jpg", 1400),
}

GARMENTS = {
    "tee-black.png": ("heavyweight_charcoal_tshirt_cutout_1797701604191.jpg", 242),
    "shirt-beige.png": ("linen_shirt_sand_beige_1797701563247.jpg", 242),
    "hoodie-black.png": ("charcoal_boxy_hoodie_cutout_1797701675184.jpg", 242),
    "dress-terracotta.png": ("terracotta_linen_midi_dress_cutout_1797701568219.jpg", 242),
    "kurta-ivory.png": ("chanderi_kurta_cutout_1797701606844.jpg", 246),
    "shirt-white.png": ("oversized_poplin_shirt_offwhite_1797701566090.jpg", 248),
    "shacket-sand.png": ("taupe_linen_shacket_cutout_1797701604609.jpg", 242),
    "nehru-champagne.png": ("nehru_waistcoat_champagne_beige_1797701732860.jpg", 244),
    "dress-knit-black.png": ("obsidian_wrap_midi_dress_1797701614820.jpg", 242),
    "hoodie-sage.png": ("sage_hoodie_cutout_1797701610728.jpg", 242),
    "anarkali-terracotta.png": ("anarkali_kurta_ivory_botanical_1797701639417.jpg", 245),
}


def resize_max(img: Image.Image, max_dim: int) -> Image.Image:
    w, h = img.size
    if max(w, h) <= max_dim:
        return img
    scale = max_dim / max(w, h)
    return img.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)


def remove_white_bg_floodfill(img: Image.Image, bg_threshold: int = 242) -> Image.Image:
    """
    Edge-connected flood-fill background removal.
    Preserves light/ivory/white garment interiors while cleanly erasing pure white backdrop
    and softly feathering the boundary pixels to avoid harsh cutout halos.
    """
    img = img.convert("RGBA")
    arr = np.array(img, dtype=np.uint8)
    h, w, _ = arr.shape

    rgb = arr[:, :, :3].astype(np.int16)
    # Near-white and low-saturation check
    max_c = rgb.max(axis=2)
    min_c = rgb.min(axis=2)
    lum = (rgb[:, :, 0] * 0.299 + rgb[:, :, 1] * 0.587 + rgb[:, :, 2] * 0.114)
    sat = max_c - min_c
    is_bg_candidate = (lum >= bg_threshold) & (sat <= 16)

    visited = np.zeros((h, w), dtype=bool)
    bg_mask = np.zeros((h, w), dtype=bool)
    q = deque()

    # Seed from all 4 image edges
    for x in range(w):
        if is_bg_candidate[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if is_bg_candidate[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if is_bg_candidate[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if is_bg_candidate[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        bg_mask[cy, cx] = True
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx]:
                if is_bg_candidate[ny, nx]:
                    visited[ny, nx] = True
                    q.append((ny, nx))

    alpha = np.where(bg_mask, 0, 255).astype(np.uint8)
    alpha_img = Image.fromarray(alpha, mode="L")
    # Slight 1px erode + tiny feather for crisp, zero-halo edges on warm ivory background
    alpha_img = alpha_img.filter(ImageFilter.MinFilter(3))
    alpha_img = alpha_img.filter(ImageFilter.GaussianBlur(0.8))

    out = arr.copy()
    out[:, :, 3] = np.array(alpha_img, dtype=np.uint8)

    result = Image.fromarray(out, mode="RGBA")
    # Trim empty transparent borders snugly
    bbox = result.getbbox()
    if bbox:
        result = result.crop(bbox)
    return result


def recolor_garment(img: Image.Image, target_rgb: tuple[int, int, int], contrast: float = 1.08, brightness: float = 1.0, preserve_dark_strength: float = 0.0) -> Image.Image:
    """
    Luminosity-preserving studio garment recolor that maintains authentic fabric weave,
    seams, creases, and shading while shifting the garment color cleanly into Atelier Kora tones.
    """
    arr = np.array(img.convert("RGBA"), dtype=np.float32)
    alpha = arr[:, :, 3]
    rgb = arr[:, :, :3]

    # Normalized garment luminance
    lum = (rgb[:, :, 0] * 0.299 + rgb[:, :, 1] * 0.587 + rgb[:, :, 2] * 0.114) / 255.0
    valid = alpha > 20
    if not np.any(valid):
        return img

    p_low = np.percentile(lum[valid], 5)
    p_high = np.percentile(lum[valid], 96)
    span = max(0.08, p_high - p_low)
    norm_lum = np.clip((lum - p_low) / span, 0.0, 1.0)

    # Map shadow -> midtone -> soft highlight around target color
    tr, tg, tb = np.array(target_rgb, dtype=np.float32)
    out_rgb = np.zeros_like(rgb)
    # Soft S-curve tonal shading so folds feel photographic
    shade = np.clip((norm_lum - 0.5) * contrast + 0.5, 0.0, 1.0)
    multiplier = (0.58 + 0.62 * shade) * brightness
    out_rgb[:, :, 0] = np.clip(tr * multiplier, 0, 255)
    out_rgb[:, :, 1] = np.clip(tg * multiplier, 0, 255)
    out_rgb[:, :, 2] = np.clip(tb * multiplier, 0, 255)

    if preserve_dark_strength > 0:
        # Keep metallic zippers / dark shadows slightly neutral
        blend = np.clip(1.0 - preserve_dark_strength * (1.0 - norm_lum), 0.0, 1.0)[..., None]
        out_rgb = out_rgb * blend + rgb * (1.0 - blend)

    result = np.dstack([out_rgb, alpha]).astype(np.uint8)
    out_img = Image.fromarray(result, mode="RGBA")
    return out_img


print("Processing editorial photos...")
for out_name, (src_name, max_dim) in EDITORIAL.items():
    src_path = os.path.join(SRC_DIR, src_name)
    out_path = os.path.join(OUT_DIR, out_name)
    img = Image.open(src_path).convert("RGB")
    img = resize_max(img, max_dim)
    img.save(out_path, "JPEG", quality=88, optimize=True)
    print(f"  Saved {out_name} {img.size}")

print("Processing garment transparent PNG cutouts...")
saved_garments = {}
for out_name, (src_name, thresh) in GARMENTS.items():
    src_path = os.path.join(SRC_DIR, src_name)
    out_path = os.path.join(OUT_DIR, out_name)
    img = Image.open(src_path)
    cutout = remove_white_bg_floodfill(img, bg_threshold=thresh)
    cutout = resize_max(cutout, 960)
    cutout.save(out_path, "PNG", optimize=True)
    saved_garments[out_name] = cutout
    print(f"  Saved {out_name} {cutout.size}")

# Create 3 cohesive photorealistic studio color editions from real generated textures
print("Generating cohesive studio color editions...")
tee_beige = recolor_garment(saved_garments["tee-black.png"], (218, 205, 186), contrast=1.12, brightness=0.98)
tee_beige.save(os.path.join(OUT_DIR, "tee-beige.png"), "PNG", optimize=True)
print(f"  Saved tee-beige.png {tee_beige.size}")

jacket_sage = recolor_garment(saved_garments["shacket-sand.png"], (122, 134, 111), contrast=1.18, brightness=0.96, preserve_dark_strength=0.28)
jacket_sage.save(os.path.join(OUT_DIR, "jacket-sage.png"), "PNG", optimize=True)
print(f"  Saved jacket-sage.png {jacket_sage.size}")

hoodie_sand = recolor_garment(saved_garments["hoodie-sage.png"], (210, 198, 179), contrast=1.15, brightness=0.98, preserve_dark_strength=0.22)
hoodie_sand.save(os.path.join(OUT_DIR, "hoodie-sand.png"), "PNG", optimize=True)
print(f"  Saved hoodie-sand.png {hoodie_sand.size}")

print("All images processed successfully!")
