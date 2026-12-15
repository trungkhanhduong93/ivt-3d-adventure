"""Kiểm đáp án sai của một phần mềm và xuất bảng cho Trum duyệt.

Chạy: python scripts/kiem_dap_an_sai.py IVT
Đọc public/ext/data/de.json và public/ext/data/dap-an-sai/<PM>.json, ghi docs/duyet-dap-an-sai-<PM>.md.
In "DAP AN SAI <PM> OK: N cau" và exit 0 khi đủ, ngược lại in từng lỗi và exit 1.
"""
import json, sys, pathlib

GOC = pathlib.Path(__file__).resolve().parent.parent
pm = sys.argv[1]
de = json.loads((GOC / "public/ext/data/de.json").read_text(encoding="utf-8"))["phan_mem"][pm]
sai = json.loads((GOC / f"public/ext/data/dap-an-sai/{pm}.json").read_text(encoding="utf-8"))
loi, dong = [], [f"# Duyệt đáp án sai {pm}", "", "| Mã | Câu hỏi | Đáp án đúng | 3 đáp án sai |", "|---|---|---|---|"]


def kiem(id_, dung, ds, ten):
    if not isinstance(ds, list) or len(ds) != 3 or len(set(ds)) != 3:
        loi.append(f"{id_} {ten}: cần đúng 3 câu sai khác nhau")
        return
    for s in ds:
        if s.strip().lower() == dung.strip().lower():
            loi.append(f"{id_} {ten}: câu sai trùng đáp án đúng")
        if not 0.4 <= len(s) / max(len(dung), 1) <= 1.8:
            loi.append(f"{id_} {ten}: độ dài lệch quá xa đáp án đúng ({len(s)} so với {len(dung)} ký tự)")


cau = [(q["id"], q["hoi"], q["dap_an"]) for q in de["thi_viet"]]
cau += [(q["id"], q["hoi"], q["dap_an"]) for n in de["ngay"] for q in n["hoi_nhanh"]]
for id_, hoi, dung in cau:
    kiem(id_, dung, sai.get(id_), "đáp án")
    dong.append(f"| {id_} | {hoi} | {dung} | {'<br>'.join(sai.get(id_) or [])} |")
for h in de["hotline"]:
    x = sai.get(h["id"]) or {}
    for k in ("nguyen_nhan", "huong_xu_ly"):
        kiem(h["id"], h[k], x.get(k), k)
        dong.append(f"| {h['id']} {k} | {h['khach_noi']} | {h[k]} | {'<br>'.join(x.get(k) or [])} |")
thua = set(sai) - {c[0] for c in cau} - {h["id"] for h in de["hotline"]}
loi += [f"{t}: mã không có trong de.json" for t in sorted(thua)]

(GOC / f"docs/duyet-dap-an-sai-{pm}.md").write_text("\n".join(dong), encoding="utf-8")
if loi:
    print("\n".join(loi))
    sys.exit(1)
print(f"DAP AN SAI {pm} OK: {len(cau) + len(de['hotline'])} cau")
