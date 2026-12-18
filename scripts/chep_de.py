"""Chép đề từ trang đào tạo kỹ thuật sang game: public/ext/data/de.json.

Nguồn (chỉ đọc): ngày học, hỏi nhanh, hotline lấy từ site/public/<pm>.json (bản trang đang chạy);
câu thi viết lấy từ noi-dung/<pm>.json mục thi_viet (trang chép vào db de-thi từ đây).
Chạy: python scripts/chep_de.py [thư mục _dao-tao-ky-thuat]

CẢNH BÁO: de.json đã sửa tay ngày 18/12/2026 theo docs/ra-soat-cau-hoi-2026-12-18.md (bỏ câu trùng,
ẩn 3 câu HKD lợi nhuận, tách ACC-TV-13/14, chuyển câu PMKT sang đúng chủ đề). Chép lại sẽ mất các sửa đó,
và mã câu đánh theo thứ tự sẽ lệch dap-an-sai/*.json cùng tiến độ người chơi đã lưu.
"""
import json, sys, datetime, pathlib

NGUON = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else r"D:\trum\video\_dao-tao-ky-thuat")
RA = pathlib.Path(__file__).resolve().parent.parent / "public" / "ext" / "data" / "de.json"


def doc(p):
    return json.loads((NGUON / p).read_text(encoding="utf-8"))


ket = {"ngay_chep": datetime.date.today().isoformat(), "phan_mem": {}}
for pm in ("ACC", "IVT", "PMKT"):
    site, nd = doc(f"site/public/{pm.lower()}.json"), doc(f"noi-dung/{pm.lower()}.json")
    ngay = [{"so": n["so"], "chu_de": n["chu_de"],
             "hoi_nhanh": [{"id": f"{pm}-HN-{n['so']}-{i + 1:02d}", "hoi": q["hoi"], "dap_an": q["dap_an"]}
                           for i, q in enumerate(n.get("hoi_nhanh", []))]}
            for n in site["ngay"]]
    ket["phan_mem"][pm] = {
        "ngay": ngay,
        "thi_viet": [{"id": f"{pm}-TV-{i + 1:02d}", **q} for i, q in enumerate(nd["thi_viet"])],
        "hotline": [{"id": f"{pm}-HL-{i + 1:02d}", **h} for i, h in enumerate(site["hotline"])],
    }

RA.parent.mkdir(parents=True, exist_ok=True)
RA.write_text(json.dumps(ket, ensure_ascii=False, indent=1), encoding="utf-8")
for pm, v in ket["phan_mem"].items():
    print(pm, "ngay", len(v["ngay"]), "hoi_nhanh", sum(len(n["hoi_nhanh"]) for n in v["ngay"]),
          "thi_viet", len(v["thi_viet"]), "hotline", len(v["hotline"]))
