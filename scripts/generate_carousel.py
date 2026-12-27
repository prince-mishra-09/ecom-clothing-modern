import base64
import os
import mimetypes
from playwright.sync_api import sync_playwright

ROOT = r"e:\clothing"
CAP_DIR = os.path.join(ROOT, "instagram-carousel", "captures")
IMG_DIR = os.path.join(ROOT, "public", "images")
OUT_DIR = os.path.join(ROOT, "instagram-carousel")
os.makedirs(OUT_DIR, exist_ok=True)


def data_uri(path: str) -> str:
    mime, _ = mimetypes.guess_type(path)
    mime = mime or "image/png"
    with open(path, "rb") as f:
        encoded = base64.b64encode(f.read()).decode("ascii")
    return f"data:{mime};base64,{encoded}"


HERO = data_uri(os.path.join(CAP_DIR, "hero-desktop.png"))
CLOTHESLINE = data_uri(os.path.join(CAP_DIR, "clothesline-exact.png"))
AI_SHOP = data_uri(os.path.join(CAP_DIR, "ai-stylist-shop.png"))
PDP = data_uri(os.path.join(CAP_DIR, "pdp-desktop.png"))
SHOP = data_uri(os.path.join(CAP_DIR, "shop-desktop.png"))
MOBILE_LINE = data_uri(os.path.join(CAP_DIR, "mobile-clothesline-exact.png"))
MOBILE_HERO = data_uri(os.path.join(CAP_DIR, "mobile-hero.png"))

CUTOUT_SHIRT = data_uri(os.path.join(IMG_DIR, "shirt-beige.png"))
CUTOUT_DRESS = data_uri(os.path.join(IMG_DIR, "dress-terracotta.png"))
CUTOUT_KURTA = data_uri(os.path.join(IMG_DIR, "anarkali-terracotta.png"))
CUTOUT_JACKET = data_uri(os.path.join(IMG_DIR, "jacket-sage.png"))

COMMON_CSS = """
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1080px;
    height: 1350px;
    overflow: hidden;
    font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .slide {
    position: relative;
    width: 1080px;
    height: 1350px;
    overflow: hidden;
    padding: 68px 72px 58px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .serif { font-family: 'Playfair Display', Georgia, serif; }
  .italic { font-style: italic; }

  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 16px;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    font-weight: 600;
  }
  .brand-mark {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .dot {
    width: 9px;
    height: 9px;
    border-radius: 999px;
    display: inline-block;
  }
  .eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.24em;
    text-transform: uppercase;
  }
  .eyebrow-line {
    width: 34px;
    height: 2px;
    display: inline-block;
  }
  .browser-frame {
    border-radius: 22px;
    overflow: hidden;
    background: #F7F4EF;
    border: 1.5px solid rgba(37,37,34,0.14);
    box-shadow: 0 34px 80px rgba(20,20,18,0.22), 0 8px 20px rgba(20,20,18,0.10);
  }
  .browser-chrome {
    height: 36px;
    padding: 0 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #ECE5D9;
    border-bottom: 1px solid rgba(37,37,34,0.08);
  }
  .browser-dots { display: flex; gap: 7px; }
  .browser-dots span {
    width: 10px; height: 10px; border-radius: 999px;
  }
  .browser-url {
    font-size: 12px;
    letter-spacing: 0.06em;
    color: rgba(37,37,34,0.58);
    background: rgba(247,244,239,0.85);
    padding: 4px 18px;
    border-radius: 999px;
    font-weight: 500;
  }
  .browser-frame img {
    width: 100%;
    display: block;
    object-fit: cover;
  }
  .phone-frame {
    border-radius: 42px;
    padding: 12px;
    background: #1C1C1A;
    box-shadow: 0 36px 75px rgba(10,10,8,0.36);
    border: 1.5px solid rgba(198,178,142,0.42);
  }
  .phone-screen {
    border-radius: 32px;
    overflow: hidden;
    background: #F7F4EF;
    position: relative;
    padding-top: 28px;
  }
  .phone-notch {
    position: absolute;
    top: 8px;
    left: 50%;
    transform: translateX(-50%);
    width: 82px;
    height: 18px;
    border-radius: 999px;
    background: #1C1C1A;
    z-index: 5;
  }
  .phone-screen img {
    width: 100%;
    display: block;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    border-radius: 999px;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.04em;
  }
  .footer-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 24px;
    font-size: 16px;
    font-weight: 500;
  }
  .swipe-pill {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 10px 22px;
    border-radius: 999px;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.06em;
  }
  .grid-bg {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background-image:
      linear-gradient(rgba(37,37,34,0.032) 1px, transparent 1px),
      linear-gradient(90deg, rgba(37,37,34,0.032) 1px, transparent 1px);
    background-size: 54px 54px;
  }
  .grid-bg-dark {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background-image:
      linear-gradient(rgba(247,244,239,0.045) 1px, transparent 1px),
      linear-gradient(90deg, rgba(247,244,239,0.045) 1px, transparent 1px);
    background-size: 54px 54px;
  }
  .feature-card {
    border-radius: 20px;
    padding: 20px 22px;
  }
"""

def wrap_html(body: str) -> str:
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,400;1,500;1,600&display=swap" rel="stylesheet" />
<style>{COMMON_CSS}</style>
</head>
<body>{body}</body>
</html>"""


SLIDES = [
    # ---------------- SLIDE 01: HOOK COVER ----------------
    (
        "01-hook-cover.png",
        wrap_html(f"""
        <div class="slide" style="background: radial-gradient(circle at 82% 22%, #E9E1D6 0%, #F7F4EF 52%, #EDE6DA 100%); color:#252522;">
          <div class="grid-bg"></div>

          <!-- Top Bar -->
          <div class="topbar" style="position:relative; z-index:2; color:rgba(37,37,34,0.68);">
            <div class="brand-mark">
              <span class="dot" style="background:#B8755A;"></span>
              <span>Case Study · Atelier Kora</span>
            </div>
            <span>01 / 06</span>
          </div>

          <!-- Hero Copy -->
          <div style="position:relative; z-index:2; margin-top: 26px;">
            <div class="eyebrow" style="color:#7D8873;">
              <span class="eyebrow-line" style="background:#7D8873;"></span>
              Web Dev Portfolio Drop
            </div>
            <h1 class="serif" style="margin-top:20px; font-size:78px; line-height:1.03; letter-spacing:-0.02em; color:#252522;">
              Not Another<br/>
              Shopify Template.<br/>
              <span class="italic" style="color:#B8755A;">A 3D Fashion Store.</span>
            </h1>
            <p style="margin-top:24px; font-size:24px; line-height:1.48; color:rgba(37,37,34,0.72); max-width:860px; font-weight:500;">
              Built from scratch with an interactive <strong style="color:#252522;">3D Clothesline</strong> &amp; a live <strong style="color:#252522;">Gemini AI Stylist</strong> that filters the real catalogue through chat.
            </p>

            <!-- Skill Pills -->
            <div style="margin-top:28px; display:flex; flex-wrap:wrap; gap:12px;">
              <span class="chip" style="background:#252522; color:#F7F4EF;">✦ 3D Clothesline UI</span>
              <span class="chip" style="background:#E9E1D6; color:#252522; border:1px solid rgba(37,37,34,0.12);">Live Gemini 2.5 Flash</span>
              <span class="chip" style="background:#F7F4EF; color:#7D8873; border:1.5px solid #7D8873;">React + TypeScript</span>
            </div>
          </div>

          <!-- Main Floating Live UI Mockup -->
          <div style="position:relative; z-index:2; margin-top:34px; margin-bottom:10px;">
            <div class="browser-frame" style="transform: rotate(-1.2deg);">
              <div class="browser-chrome">
                <div class="browser-dots">
                  <span style="background:#B8755A;"></span>
                  <span style="background:#C6B28E;"></span>
                  <span style="background:#7D8873;"></span>
                </div>
                <div class="browser-url">atelierkora.in · Interactive Boutique</div>
                <div style="width:42px;"></div>
              </div>
              <img src="{HERO}" alt="Atelier Kora Hero" style="height:495px; object-position:center top;" />
            </div>

            <!-- Subtle floating transparent garment cutout badge for 3D editorial pop -->
            <img src="{CUTOUT_DRESS}" alt="" style="position:absolute; right:-26px; bottom:-26px; height:240px; filter:drop-shadow(0 24px 28px rgba(37,37,34,0.28)); transform:rotate(6deg);" />
          </div>

          <!-- Footer -->
          <div class="footer-bar" style="position:relative; z-index:2; border-top:1px solid rgba(37,37,34,0.12); color:rgba(37,37,34,0.68);">
            <span>Built by a Web Developer · Scroll the real UI</span>
            <span class="swipe-pill" style="background:#252522; color:#F7F4EF;">Swipe →</span>
          </div>
        </div>
        """),
    ),

    # ---------------- SLIDE 02: 3D CLOTHESLINE ----------------
    (
        "02-3d-clothesline.png",
        wrap_html(f"""
        <div class="slide" style="background: radial-gradient(circle at 18% 12%, #33332E 0%, #252522 55%, #1D1D1A 100%); color:#F7F4EF;">
          <div class="grid-bg-dark"></div>

          <div class="topbar" style="position:relative; z-index:2; color:rgba(247,244,239,0.62);">
            <div class="brand-mark">
              <span class="dot" style="background:#C6B28E;"></span>
              <span>Innovation 01 · Interactive UI</span>
            </div>
            <span style="color:#C6B28E;">02 / 06</span>
          </div>

          <div style="position:relative; z-index:2; margin-top:24px;">
            <div class="eyebrow" style="color:#C6B28E;">
              <span class="eyebrow-line" style="background:#C6B28E;"></span>
              Signature Feature
            </div>
            <h2 class="serif" style="margin-top:18px; font-size:66px; line-height:1.05; color:#F7F4EF;">
              Clothes That Actually<br/>
              <span class="italic" style="color:#C6B28E;">Hang, Sway &amp; Slide.</span>
            </h2>
            <p style="margin-top:18px; font-size:21px; line-height:1.5; color:rgba(247,244,239,0.72); max-width:880px;">
              Instead of a boring product grid, shoppers walk a sunlit horizontal <strong style="color:#F7F4EF;">3D studio clothesline</strong> with real perspective, drag inertia &amp; clickable garments.
            </p>
          </div>

          <!-- Real Captured Full Clothesline UI -->
          <div style="position:relative; z-index:2; margin-top:26px;">
            <div class="browser-frame" style="border-color:rgba(198,178,142,0.36); box-shadow:0 36px 85px rgba(0,0,0,0.45);">
              <div class="browser-chrome" style="background:#2F2F2B; border-bottom-color:rgba(247,244,239,0.08);">
                <div class="browser-dots">
                  <span style="background:#B8755A;"></span>
                  <span style="background:#C6B28E;"></span>
                  <span style="background:#7D8873;"></span>
                </div>
                <div class="browser-url" style="background:rgba(247,244,239,0.1); color:rgba(247,244,239,0.75);">atelierkora.in · #clothesline-experience</div>
                <div style="width:42px;"></div>
              </div>
              <img src="{CLOTHESLINE}" alt="Real 3D Clothesline Screenshot" style="height:560px; object-fit:cover; object-position:center 18%;" />
            </div>
          </div>

          <!-- 3 Technical Callout Cards -->
          <div style="position:relative; z-index:2; display:grid; grid-template-columns:1fr 1fr 1fr; gap:18px; margin-top:24px;">
            <div class="feature-card" style="background:rgba(247,244,239,0.06); border:1px solid rgba(198,178,142,0.24);">
              <div style="font-size:13px; letter-spacing:0.18em; text-transform:uppercase; color:#C6B28E; font-weight:700;">01 · Physics</div>
              <div style="margin-top:8px; font-size:19px; font-weight:700; color:#F7F4EF;">Catenary Wire</div>
              <div style="margin-top:6px; font-size:14.5px; line-height:1.4; color:rgba(247,244,239,0.68);">SVG curved steel cable + custom walnut &amp; brass hangers locked per collar.</div>
            </div>
            <div class="feature-card" style="background:rgba(247,244,239,0.06); border:1px solid rgba(198,178,142,0.24);">
              <div style="font-size:13px; letter-spacing:0.18em; text-transform:uppercase; color:#C6B28E; font-weight:700;">02 · Motion</div>
              <div style="margin-top:8px; font-size:19px; font-weight:700; color:#F7F4EF;">60fps Drag &amp; Sway</div>
              <div style="margin-top:6px; font-size:14.5px; line-height:1.4; color:rgba(247,244,239,0.68);">RAF loop with velocity tilt, hover slowdown, mobile swipe &amp; reduced-motion.</div>
            </div>
            <div class="feature-card" style="background:rgba(247,244,239,0.06); border:1px solid rgba(198,178,142,0.24);">
              <div style="font-size:13px; letter-spacing:0.18em; text-transform:uppercase; color:#C6B28E; font-weight:700;">03 · Cutouts</div>
              <div style="margin-top:8px; font-size:19px; font-weight:700; color:#F7F4EF;">Alpha PNG Studio</div>
              <div style="margin-top:6px; font-size:14.5px; line-height:1.4; color:rgba(247,244,239,0.68);">14 transparent garment cutouts with soft floor shadows &amp; instant PDP clicks.</div>
            </div>
          </div>

          <div class="footer-bar" style="position:relative; z-index:2; border-top:1px solid rgba(247,244,239,0.12); color:rgba(247,244,239,0.62);">
            <span>Actual live website screenshot · Zero mockups</span>
            <span class="swipe-pill" style="background:#C6B28E; color:#252522;">Next: Live AI →</span>
          </div>
        </div>
        """),
    ),

    # ---------------- SLIDE 03: LIVE GEMINI AI PERSONAL STYLIST ----------------
    (
        "03-ai-personal-stylist.png",
        wrap_html(f"""
        <div class="slide" style="background: linear-gradient(155deg, #EFE9DF 0%, #E9E1D6 55%, #DFD5C6 100%); color:#252522;">
          <div class="grid-bg"></div>

          <div class="topbar" style="position:relative; z-index:2; color:rgba(37,37,34,0.66);">
            <div class="brand-mark">
              <span class="dot" style="background:#7D8873;"></span>
              <span>Innovation 02 · AI Commerce</span>
            </div>
            <span>03 / 06</span>
          </div>

          <div style="position:relative; z-index:2; margin-top:24px;">
            <div class="eyebrow" style="color:#B8755A;">
              <span class="eyebrow-line" style="background:#B8755A;"></span>
              Gemini 2.5 Flash Integration
            </div>
            <h2 class="serif" style="margin-top:16px; font-size:66px; line-height:1.05; color:#252522;">
              Tell It Your Vibe.<br/>
              <span class="italic" style="color:#7D8873;">Watch the Store Filter.</span>
            </h2>
            <p style="margin-top:16px; font-size:21px; line-height:1.48; color:rgba(37,37,34,0.74); max-width:900px;">
              Not just a chatbot! Our AI understands <strong style="color:#252522;">English, Hindi &amp; Hinglish</strong>, extracts structured JSON filters, and <strong style="color:#252522;">updates the real catalogue instantly</strong>.
            </p>
          </div>

          <!-- Real AI Stylist + Filtered Shop Screenshot -->
          <div style="position:relative; z-index:2; margin-top:26px;">
            <div class="browser-frame">
              <div class="browser-chrome">
                <div class="browser-dots">
                  <span style="background:#B8755A;"></span>
                  <span style="background:#C6B28E;"></span>
                  <span style="background:#7D8873;"></span>
                </div>
                <div class="browser-url">atelierkora.in/#shop · Live Gemini AI Connected</div>
                <div style="width:42px;"></div>
              </div>
              <img src="{AI_SHOP}" alt="AI Stylist filtering shop live" style="height:560px; object-fit:cover; object-position:center top;" />
            </div>

            <!-- Floating Architecture Pill showing Developer Engineering! -->
            <div style="position:absolute; left:24px; bottom:-20px; background:#252522; color:#F7F4EF; border-radius:18px; padding:16px 22px; box-shadow:0 22px 44px rgba(37,37,34,0.3); border:1px solid rgba(198,178,142,0.35); max-width:540px;">
              <div style="font-size:11.5px; letter-spacing:0.2em; text-transform:uppercase; color:#C6B28E; font-weight:700;">Structured Filter Output</div>
              <div style="margin-top:6px; font-family:monospace; font-size:14px; color:#ECE4D5; line-height:1.45;">
                &#123; "colors": ["Black","Beige"], "fit": ["Oversized"],<br/>
                &nbsp;&nbsp;"occasions": ["Casual"], "maxPrice": 2000 &#125;
              </div>
            </div>
          </div>

          <!-- Feature Row -->
          <div style="position:relative; z-index:2; margin-top:42px; display:flex; flex-wrap:wrap; gap:12px;">
            <span class="chip" style="background:#F7F4EF; color:#252522; border:1px solid rgba(37,37,34,0.12);">✓ Removable AI Chips</span>
            <span class="chip" style="background:#F7F4EF; color:#252522; border:1px solid rgba(37,37,34,0.12);">✓ Clear All AI Filters</span>
            <span class="chip" style="background:#7D8873; color:#F7F4EF;">🎤 Real Web Speech Voice</span>
            <span class="chip" style="background:#F7F4EF; color:#B8755A; border:1px solid rgba(184,117,90,0.35);">🔒 Key Safe on Server</span>
          </div>

          <div class="footer-bar" style="position:relative; z-index:2; border-top:1px solid rgba(37,37,34,0.12); color:rgba(37,37,34,0.68);">
            <span>Server-side proxy · Zero API key exposed in browser</span>
            <span class="swipe-pill" style="background:#252522; color:#F7F4EF;">Swipe →</span>
          </div>
        </div>
        """),
    ),

    # ---------------- SLIDE 04: PDP + 3D INSPECT + CART ----------------
    (
        "04-product-detail-ux.png",
        wrap_html(f"""
        <div class="slide" style="background: radial-gradient(circle at 80% 80%, #EAE2D6 0%, #F7F4EF 58%); color:#252522;">
          <div class="grid-bg"></div>

          <div class="topbar" style="position:relative; z-index:2; color:rgba(37,37,34,0.66);">
            <div class="brand-mark">
              <span class="dot" style="background:#B8755A;"></span>
              <span>Conversion UX · Product Page</span>
            </div>
            <span>04 / 06</span>
          </div>

          <div style="position:relative; z-index:2; margin-top:24px;">
            <div class="eyebrow" style="color:#7D8873;">
              <span class="eyebrow-line" style="background:#7D8873;"></span>
              Every Detail Built to Convert
            </div>
            <h2 class="serif" style="margin-top:16px; font-size:66px; line-height:1.05; color:#252522;">
              Feels Like a Real<br/>
              <span class="italic" style="color:#B8755A;">Flagship Boutique.</span>
            </h2>
            <p style="margin-top:16px; font-size:21px; line-height:1.48; color:rgba(37,37,34,0.74); max-width:900px;">
              Clicking any garment on the clothesline opens its exact page with <strong style="color:#252522;">click-to-zoom, 3D tilt inspect, size guide, live reviews &amp; checkout-ready bag.</strong>
            </p>
          </div>

          <!-- Real PDP Screenshot -->
          <div style="position:relative; z-index:2; margin-top:26px;">
            <div class="browser-frame">
              <div class="browser-chrome">
                <div class="browser-dots">
                  <span style="background:#B8755A;"></span>
                  <span style="background:#C6B28E;"></span>
                  <span style="background:#7D8873;"></span>
                </div>
                <div class="browser-url">atelierkora.in/#product/nila-draped-midi-dress</div>
                <div style="width:42px;"></div>
              </div>
              <img src="{PDP}" alt="Product Detail Page" style="height:560px; object-fit:cover; object-position:center top;" />
            </div>
          </div>

          <!-- 4 Crisp Feature Tiles -->
          <div style="position:relative; z-index:2; display:grid; grid-template-columns:1fr 1fr 1fr 1fr; gap:14px; margin-top:24px;">
            <div class="feature-card" style="background:#E9E1D6; border:1px solid rgba(37,37,34,0.08);">
              <div style="font-size:24px; font-weight:700; color:#252522;" class="serif">3D Tilt</div>
              <div style="margin-top:4px; font-size:14px; color:rgba(37,37,34,0.72);">Interactive angle &amp; fabric zoom inspect</div>
            </div>
            <div class="feature-card" style="background:#E9E1D6; border:1px solid rgba(37,37,34,0.08);">
              <div style="font-size:24px; font-weight:700; color:#252522;" class="serif">Swatches</div>
              <div style="margin-top:4px; font-size:14px; color:rgba(37,37,34,0.72);">Instant colour tint preview + Size Guide</div>
            </div>
            <div class="feature-card" style="background:#E9E1D6; border:1px solid rgba(37,37,34,0.08);">
              <div style="font-size:24px; font-weight:700; color:#252522;" class="serif">Cart &amp; Bag</div>
              <div style="margin-top:4px; font-size:14px; color:rgba(37,37,34,0.72);">Live qty, shipping bar &amp; KORA10 promo</div>
            </div>
            <div class="feature-card" style="background:#E9E1D6; border:1px solid rgba(37,37,34,0.08);">
              <div style="font-size:24px; font-weight:700; color:#252522;" class="serif">Reviews</div>
              <div style="margin-top:4px; font-size:14px; color:rgba(37,37,34,0.72);">Verified ratings + submit your own review</div>
            </div>
          </div>

          <div class="footer-bar" style="position:relative; z-index:2; border-top:1px solid rgba(37,37,34,0.12); color:rgba(37,37,34,0.68);">
            <span>100% Working State · LocalStorage Persisted</span>
            <span class="swipe-pill" style="background:#252522; color:#F7F4EF;">Swipe →</span>
          </div>
        </div>
        """),
    ),

    # ---------------- SLIDE 05: RESPONSIVE + TECH STACK ----------------
    (
        "05-responsive-tech-stack.png",
        wrap_html(f"""
        <div class="slide" style="background: linear-gradient(160deg, #353C30 0%, #2B3127 60%, #22261F 100%); color:#F7F4EF;">
          <div class="grid-bg-dark"></div>

          <div class="topbar" style="position:relative; z-index:2; color:rgba(247,244,239,0.66);">
            <div class="brand-mark">
              <span class="dot" style="background:#C6B28E;"></span>
              <span>Responsive Engineering · Stack</span>
            </div>
            <span style="color:#C6B28E;">05 / 06</span>
          </div>

          <div style="position:relative; z-index:2; margin-top:24px;">
            <div class="eyebrow" style="color:#C6B28E;">
              <span class="eyebrow-line" style="background:#C6B28E;"></span>
              Built For Every Screen
            </div>
            <h2 class="serif" style="margin-top:16px; font-size:66px; line-height:1.05; color:#F7F4EF;">
              Desktop Boutique.<br/>
              <span class="italic" style="color:#C6B28E;">Mobile-First Magic.</span>
            </h2>
            <p style="margin-top:14px; font-size:20.5px; line-height:1.48; color:rgba(247,244,239,0.75); max-width:900px;">
              Separate touch-optimized layouts, swipeable 3D clothesline, bottom-sheet AI Stylist &amp; full normal catalogue filters — zero overflow anywhere.
            </p>
          </div>

          <!-- Side-by-Side Real Desktop Shop + Real Mobile Phone -->
          <div style="position:relative; z-index:2; margin-top:32px; height:585px; display:flex; align-items:center;">
            <!-- Desktop Shop Behind Left -->
            <div class="browser-frame" style="width:760px; border-color:rgba(198,178,142,0.3); box-shadow:0 30px 70px rgba(0,0,0,0.42);">
              <div class="browser-chrome" style="background:#2A2E26; border-bottom-color:rgba(247,244,239,0.08);">
                <div class="browser-dots">
                  <span style="background:#B8755A;"></span>
                  <span style="background:#C6B28E;"></span>
                  <span style="background:#7D8873;"></span>
                </div>
                <div class="browser-url" style="background:rgba(247,244,239,0.09); color:rgba(247,244,239,0.75);">Desktop · Full Filter Grid</div>
                <div style="width:42px;"></div>
              </div>
              <img src="{SHOP}" alt="Desktop Shop Grid" style="height:465px; object-fit:cover; object-position:left top;" />
            </div>

            <!-- Real Mobile iPhone Mockup Overlapping Right -->
            <div class="phone-frame" style="position:absolute; right:0; top:0px; width:278px;">
              <div class="phone-screen" style="height:560px;">
                <div class="phone-notch"></div>
                <img src="{MOBILE_LINE}" alt="Mobile 3D Clothesline" style="width:100%; height:100%; object-fit:cover; object-position:center top;" />
              </div>
            </div>
          </div>

          <!-- Clean Tech Stack Row -->
          <div style="position:relative; z-index:2; margin-top:18px;">
            <div style="font-size:12px; letter-spacing:0.22em; text-transform:uppercase; color:#C6B28E; font-weight:700; margin-bottom:14px;">
              Production Tech Stack
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:11px;">
              <span class="chip" style="background:rgba(247,244,239,0.1); color:#F7F4EF; border:1px solid rgba(247,244,239,0.18);">React 19</span>
              <span class="chip" style="background:rgba(247,244,239,0.1); color:#F7F4EF; border:1px solid rgba(247,244,239,0.18);">TypeScript</span>
              <span class="chip" style="background:rgba(247,244,239,0.1); color:#F7F4EF; border:1px solid rgba(247,244,239,0.18);">Tailwind CSS v4</span>
              <span class="chip" style="background:rgba(247,244,239,0.1); color:#F7F4EF; border:1px solid rgba(247,244,239,0.18);">Framer Motion</span>
              <span class="chip" style="background:#C6B28E; color:#252522;">Gemini 2.5 Flash</span>
              <span class="chip" style="background:rgba(247,244,239,0.1); color:#F7F4EF; border:1px solid rgba(247,244,239,0.18);">Vite Proxy API</span>
            </div>
          </div>

          <div class="footer-bar" style="position:relative; z-index:2; border-top:1px solid rgba(247,244,239,0.14); color:rgba(247,244,239,0.68);">
            <span>Clean architecture · Reusable components</span>
            <span class="swipe-pill" style="background:#F7F4EF; color:#252522;">One Last Slide →</span>
          </div>
        </div>
        """),
    ),

    # ---------------- SLIDE 06: PORTFOLIO CTA ----------------
    (
        "06-client-cta.png",
        wrap_html(f"""
        <div class="slide" style="background: radial-gradient(circle at 80% 15%, #37342D 0%, #252522 58%, #1A1A18 100%); color:#F7F4EF;">
          <div class="grid-bg-dark"></div>

          <!-- Champagne architectural corner border -->
          <div style="position:absolute; inset:28px; border:1px solid rgba(198,178,142,0.28); border-radius:28px; pointer-events:none;"></div>

          <div class="topbar" style="position:relative; z-index:2; color:rgba(247,244,239,0.62);">
            <div class="brand-mark">
              <span class="dot" style="background:#B8755A;"></span>
              <span>Available For Projects</span>
            </div>
            <span style="color:#C6B28E;">06 / 06</span>
          </div>

          <!-- Floating Studio Cutout Collage Accent -->
          <div style="position:relative; z-index:2; display:flex; align-items:center; justify-content:center; gap:24px; margin-top:46px;">
            <img src="{CUTOUT_JACKET}" alt="" style="height:205px; transform:rotate(-7deg); opacity:0.92; filter:drop-shadow(0 20px 26px rgba(0,0,0,0.42));" />
            <img src="{CUTOUT_KURTA}" alt="" style="height:255px; transform:translateY(-10px); filter:drop-shadow(0 24px 32px rgba(0,0,0,0.48));" />
            <img src="{CUTOUT_SHIRT}" alt="" style="height:210px; transform:rotate(7deg); opacity:0.92; filter:drop-shadow(0 20px 26px rgba(0,0,0,0.42));" />
          </div>

          <!-- Big Editorial Headline -->
          <div style="position:relative; z-index:2; text-align:center; padding: 0 28px;">
            <div class="eyebrow" style="color:#C6B28E;">
              <span class="eyebrow-line" style="background:#C6B28E;"></span>
              Work With Me
              <span class="eyebrow-line" style="background:#C6B28E;"></span>
            </div>
            <h2 class="serif" style="margin-top:22px; font-size:74px; line-height:1.05; color:#F7F4EF;">
              Want a Website That<br/>
              Makes Clients <span class="italic" style="color:#B8755A;">Stop &amp; Stare?</span>
            </h2>
            <p style="margin:26px auto 0; max-width:740px; font-size:22px; line-height:1.5; color:rgba(247,244,239,0.74);">
              I design &amp; develop custom interactive stores, 3D product showcases, and AI-powered web apps that turn visitors into paying customers.
            </p>

            <!-- High-Contrast DM CTA Card -->
            <div style="margin:38px auto 0; max-width:660px; background:#F7F4EF; color:#252522; border-radius:26px; padding:32px 38px; box-shadow:0 30px 70px rgba(0,0,0,0.4);">
              <div style="font-size:13px; letter-spacing:0.24em; text-transform:uppercase; color:#7D8873; font-weight:700;">
                Ready To Upgrade Your Brand?
              </div>
              <div class="serif" style="margin-top:10px; font-size:44px; color:#252522; font-weight:600;">
                DM <span class="italic" style="color:#B8755A;">“KORA”</span> to build yours
              </div>
              <div style="margin-top:18px; display:flex; justify-content:center; gap:22px; font-size:15px; font-weight:600; color:rgba(37,37,34,0.7);">
                <span>🔖 Save for Inspo</span>
                <span>•</span>
                <span>↗ Share with a Founder</span>
              </div>
            </div>
          </div>

          <div class="footer-bar" style="position:relative; z-index:2; border-top:1px solid rgba(247,244,239,0.14); color:rgba(247,244,239,0.62);">
            <span>Web Developer · React · 3D UI · AI Apps</span>
            <span style="color:#C6B28E; font-weight:600;">Atelier Kora Case Study</span>
          </div>
        </div>
        """),
    ),
]


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        # Render at 1080x1350 with 2x scale for super crisp IG-ready PNGs (2160x2700 — IG scales crisply with zero blur!)
        ctx = browser.new_context(viewport={"width": 1080, "height": 1350}, device_scale_factor=2)
        page = ctx.new_page()

        for filename, html in SLIDES:
            out_path = os.path.join(OUT_DIR, filename)
            page.set_content(html, wait_until="networkidle")
            page.evaluate("() => document.fonts.ready")
            page.wait_for_timeout(450)
            page.screenshot(path=out_path, full_page=False)
            size_kb = os.path.getsize(out_path) // 1024
            print(f"Rendered {filename} ({size_kb} KB)")

        browser.close()
    print("All 6 Instagram Carousel slides generated!")


if __name__ == "__main__":
    main()
