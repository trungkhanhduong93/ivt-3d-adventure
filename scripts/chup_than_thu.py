# Chup trang than-thu-xem.html (can dev server o localhost:3000).
# python scripts/chup_than_thu.py <anh.png> [nt=dat | ma=dat-D-1,dat-D-2] [cot=4]
# In so luot ve, tam giac moi con; exit 1 neu trang co loi.
import sys
from playwright.sync_api import sync_playwright

anh = sys.argv[1]
thamSo = "&".join(sys.argv[2:])
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_page(viewport={"width": 1600, "height": 900})
    loi = []
    pg.on("console", lambda m: loi.append(m.text) if m.type == "error" and "favicon" not in m.text and "404" not in m.text else None)
    pg.on("pageerror", lambda e: loi.append(str(e)))
    pg.goto(f"http://localhost:3000/than-thu-xem.html?xoay=0&{thamSo}")
    pg.wait_for_function("document.body.dataset.sanSang === '1'", timeout=60000)
    pg.wait_for_timeout(2500)
    pg.screenshot(path=anh, full_page=True)
    for t in pg.query_selector_all(".the"):
        print(t.inner_text().replace("\n", " | "))
    print("LOI:", loi[:8] if loi else "khong")
    b.close()
sys.exit(1 if loi else 0)
