#!/usr/bin/env python3
"""Import 《重要网站 V1.2.xlsx》 into kb/data/websites.json.

Usage: python3 kb/import_websites.py "/path/to/重要网站 V1.2.xlsx"
Requires: openpyxl
"""
import argparse
import json
import re
from collections import Counter, OrderedDict
from pathlib import Path

URL_RE = re.compile(r"https?://[^\s|]+")

def parse_workbook(path):
    import openpyxl
    wb = openpyxl.load_workbook(path, data_only=True)
    entries = []
    sheet_order = []
    groups_by_sheet = OrderedDict()
    for ws in wb.worksheets:
        sheet_order.append(ws.title)
        groups_by_sheet[ws.title] = []
        group = ""
        for row in ws.iter_rows(values_only=True):
            vals = [("" if x is None else str(x).strip()) for x in row]
            nonempty = [v for v in vals if v]
            if not nonempty:
                continue
            joined = " | ".join(vals)
            urls = URL_RE.findall(joined)
            if not urls:
                # A row with only a label is a sub-category header.  The
                # wordbook uses "正在逐渐补充" as a status note; keep it out
                # of the category name.
                if len(nonempty) == 1:
                    label = nonempty[0]
                    if label == "正在逐渐补充":
                        group = ""
                    elif label == "输入城市名称":
                        # Row 5 in 房地产相关 is a note under the preceding
                        # 迪拜房产信息 link, not a category.
                        if entries and entries[-1]["sheet"] == ws.title:
                            prev = entries[-1]
                            prev["note"] = (prev["note"] + "；" if prev["note"] else "") + label
                    else:
                        group = label
                        if group not in groups_by_sheet[ws.title]:
                            groups_by_sheet[ws.title].append(group)
                continue
            url = urls[0]
            url_idx = next(i for i, v in enumerate(vals) if url in v)
            before = [v for v in vals[:url_idx] if v]
            title = before[0] if before else url
            notes = [v for i, v in enumerate(vals) if i != url_idx and v and v != url and v != title]
            entries.append({
                "sheet": ws.title,
                "group": group,
                "title": title,
                "url": url,
                "note": "；".join(notes),
            })
    return entries, sheet_order, groups_by_sheet

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("xlsx", nargs="?", default="/Users/bytedance/Library/Containers/com.tencent.xinWeChat/Data/Documents/xwechat_files/wxid_6prz5sfq35vz22_6268/temp/RWTemp/2026-12/9e20f478899dc29eb19741386f9343c8/重要网站 V1.2.xlsx")
    ap.add_argument("--out", default=str(Path(__file__).resolve().parent / "data" / "websites.json"))
    args = ap.parse_args()
    entries, sheet_order, groups_by_sheet = parse_workbook(args.xlsx)
    for i, e in enumerate(entries, 1):
        e["id"] = f"site-{i:03d}"
    counts = OrderedDict((s, sum(1 for e in entries if e["sheet"] == s)) for s in sheet_order)
    data = {
        "source": "重要网站 V1.2.xlsx",
        "source_file": "sources/important-websites-v1.2.xlsx",
        "generated_at": "2026-12-15",
        "total": len(entries),
        "counts": counts,
        "groups": groups_by_sheet,
        "entries": entries,
    }
    out = Path(args.out)
    out.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    print(f"wrote {out}: {len(entries)} entries; {dict(counts)}")

if __name__ == "__main__":
    main()
