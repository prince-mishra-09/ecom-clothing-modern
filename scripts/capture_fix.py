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
    proc = subprocess.Popen(
        ["cmd.exe", "/c", "npx", "vite", "--port", str(PORT), "--host", "127.0.0.1", "--strictPort"],
        cwd=ROOT,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        if not wait_for_server(BASE_URL, timeout=25):
            print("ERROR: Vite server did not start.", file=sys.stderr)
            sys.exit(1)

        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)

            # Desktop exact clothesline capture (showing curved wire + hangers + tags + control pill!)
            ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
            page = ctx.new_page()
            page.goto(BASE_URL, wait_until="networkidle")
            page.evaluate("() => document.fonts.ready")
            page.wait_for_timeout(1200)

            # Re-capture hero with updated "14 Small-Batch Silhouettes"
            page.screenshot(path=os.path.join(CAP_DIR, "hero-desktop.png"))
            print("  Saved hero-desktop.png")

            # Compute exact clothesline section top & jump INSTANTLY (disable CSS smooth scroll for capture)
            page.evaluate("document.documentElement.style.scrollBehavior = 'auto'")
            y_pos = page.evaluate("""() => {
                const el = document.querySelector('#clothesline-experience');
                return el ? el.getBoundingClientRect().top + window.scrollY : 0;
            }""")
            # Position section right beneath fixed navbar (~68px)
            page.evaluate(f"window.scrollTo(0, {max(0, y_pos - 42)})")
            page.wait_for_timeout(600)
            pause_btn = page.get_by_role("button", name="Pause clothesline motion")
            if pause_btn.count() > 0:
                pause_btn.click()
            page.wait_for_timeout(600)
            page.screenshot(path=os.path.join(CAP_DIR, "clothesline-desktop.png"))
            print(f"  Saved clothesline-desktop.png (y={y_pos})")
            ctx.close()

            # Mobile exact clothesline capture (390x844 @ 2x)
            mctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
            mpage = mctx.new_page()
            mpage.goto(BASE_URL, wait_until="networkidle")
            mpage.evaluate("() => document.fonts.ready")
            mpage.wait_for_timeout(1000)
            mpage.evaluate("document.documentElement.style.scrollBehavior = 'auto'")
            my_pos = mpage.evaluate("""() => {
                const el = document.querySelector('#clothesline-experience');
                return el ? el.getBoundingClientRect().top + window.scrollY : 0;
            }""")
            mpage.evaluate(f"window.scrollTo(0, {max(0, my_pos - 52)})")
            mpage.wait_for_timeout(700)
            mpause = mpage.get_by_role("button", name="Pause clothesline motion")
            if mpause.count() > 0:
                mpause.click()
            mpage.wait_for_timeout(500)
            mpage.screenshot(path=os.path.join(CAP_DIR, "mobile-clothesline.png"))
            print(f"  Saved mobile-clothesline.png (y={my_pos})")
            mctx.close()

            browser.close()
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except Exception:
            proc.kill()


if __name__ == "__main__":
    main()
