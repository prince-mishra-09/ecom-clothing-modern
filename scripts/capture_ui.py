import os
import subprocess
import sys
import time
import urllib.request
from playwright.sync_api import sync_playwright

ROOT = r"e:\clothing"
CAP_DIR = os.path.join(ROOT, "instagram-carousel", "captures")
os.makedirs(CAP_DIR, exist_ok=True)

PORT = 5179
BASE_URL = f"http://127.0.0.1:{PORT}"


def wait_for_server(url, timeout=20):
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=2) as r:
                if r.status == 200:
                    return True
        except Exception:
            time.sleep(0.4)
    return False


def main():
    print(f"Starting Vite dev server on {BASE_URL}...")
    proc = subprocess.Popen(
        ["cmd.exe", "/c", "npx", "vite", "--port", str(PORT), "--host", "127.0.0.1", "--strictPort"],
        cwd=ROOT,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    try:
        if not wait_for_server(BASE_URL, timeout=25):
            print("ERROR: Vite server did not start in time.", file=sys.stderr)
            sys.exit(1)
        print("Vite server is ready!")

        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)

            # 1. Desktop captures (1440x900 @ 2x)
            ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
            page = ctx.new_page()
            page.goto(BASE_URL, wait_until="networkidle")
            page.wait_for_timeout(1200)
            # Ensure fonts are loaded
            page.evaluate("() => document.fonts.ready")
            page.wait_for_timeout(400)

            # Hero screenshot
            page.screenshot(path=os.path.join(CAP_DIR, "hero-desktop.png"))
            print("  Saved hero-desktop.png")

            # Scroll to 3D Clothesline & pause drift for razor-sharp framing
            line_sec = page.locator("#clothesline-experience")
            line_sec.scroll_into_view_if_needed()
            page.wait_for_timeout(900)
            # Scroll slightly so full clothesline stage + header fit nicely
            box = line_sec.bounding_box()
            if box:
                page.evaluate(f"window.scrollTo({{ top: {max(0, box['y'] + 45)}, behavior: 'instant' }})")
            page.wait_for_timeout(600)
            # Click Pause Drift if present
            pause_btn = page.get_by_role("button", name="Pause clothesline motion")
            if pause_btn.count() > 0:
                pause_btn.click()
            page.wait_for_timeout(500)
            page.screenshot(path=os.path.join(CAP_DIR, "clothesline-desktop.png"))
            print("  Saved clothesline-desktop.png")

            # Navigate to Shop Grid (full catalogue)
            page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
            page.wait_for_timeout(200)
            page.get_by_role("button", name="Shop", exact=True).click()
            page.wait_for_timeout(900)
            page.screenshot(path=os.path.join(CAP_DIR, "shop-desktop.png"))
            print("  Saved shop-desktop.png")

            # Open AI Personal Stylist & trigger real filter query
            page.get_by_role("button", name="Ask Your AI Stylist").click()
            page.wait_for_timeout(500)
            # Use quick prompt chip so it works smoothly even without external network!
            page.get_by_role("button", name="Black and beige oversized casual outfits under ₹2,000").click()
            # Wait for AI reply & filtered shop view update (Gemini live or fallback)
            page.wait_for_timeout(4500)
            page.screenshot(path=os.path.join(CAP_DIR, "ai-stylist-shop.png"))
            print("  Saved ai-stylist-shop.png")

            # Close AI Stylist & open Product Detail Page (Nila Draped Midi Dress)
            page.get_by_role("button", name="Close AI Stylist").click()
            page.wait_for_timeout(300)
            page.goto(f"{BASE_URL}/#product/nila-draped-midi-dress", wait_until="networkidle")
            page.wait_for_timeout(900)
            page.evaluate("() => document.fonts.ready")
            page.screenshot(path=os.path.join(CAP_DIR, "pdp-desktop.png"))
            print("  Saved pdp-desktop.png")

            ctx.close()

            # 2. Mobile captures (390x844 @ 2x)
            mctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
            mpage = mctx.new_page()
            mpage.goto(BASE_URL, wait_until="networkidle")
            mpage.wait_for_timeout(1200)
            mpage.evaluate("() => document.fonts.ready")

            # Mobile hero
            mpage.screenshot(path=os.path.join(CAP_DIR, "mobile-hero.png"))
            print("  Saved mobile-hero.png")

            # Mobile clothesline
            mline = mpage.locator("#clothesline-experience")
            mline.scroll_into_view_if_needed()
            mpage.wait_for_timeout(800)
            mbox = mline.bounding_box()
            if mbox:
                mpage.evaluate(f"window.scrollTo({{ top: {max(0, mbox['y'] + 95)}, behavior: 'instant' }})")
            mpage.wait_for_timeout(600)
            mpage.screenshot(path=os.path.join(CAP_DIR, "mobile-clothesline.png"))
            print("  Saved mobile-clothesline.png")

            mctx.close()
            browser.close()
        print("All live UI captures complete!")
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except Exception:
            proc.kill()


if __name__ == "__main__":
    main()
