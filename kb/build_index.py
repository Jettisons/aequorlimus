#!/usr/bin/env python3
"""Build kb/data/kb-index.json from manifest.json, the article pages and websites.json."""
import datetime
import html
import json
import re
from pathlib import Path

BASE = Path(__file__).resolve().parent

def extract_article_text(page_html):
    m = re.search(r"<article\b[^>]*>(.*?)</article>", page_html, flags=re.S | re.I)
    body = m.group(1) if m else page_html
    body = re.sub(r"<(script|style|svg)\b[^>]*>.*?</\1>", " ", body, flags=re.S | re.I)
    body = re.sub(r"<[^>]+>", " ", body)
    body = html.unescape(body)
    return re.sub(r"\s+", " ", body).strip()

def main():
    manifest = json.loads((BASE / "manifest.json").read_text())
    sites = json.loads((BASE / "data" / "websites.json").read_text())
    items = []
    for a in manifest["articles"]:
        page = (BASE / a["file"]).read_text()
        items.append({
            "id": a["id"],
            "kind": "article",
            "title": a["title"],
            "url": a["file"],
            "category": a.get("category", ""),
            "tags": a.get("tags", []),
            "summary": a.get("summary", ""),
            "date": a.get("date", ""),
            "text": extract_article_text(page),
        })
    for e in sites["entries"]:
        text = " ".join([e["title"], e["sheet"], e["group"], e["note"], e["url"]])
        items.append({
            "id": e["id"],
            "kind": "website",
            "title": e["title"],
            "url": e["url"],
            "category": e["sheet"],
            "sheet": e["sheet"],
            "group": e["group"],
            "note": e["note"],
            "summary": e["note"],
            "source": sites["source"],
            "tags": [e["sheet"]] + ([e["group"]] if e["group"] else []),
            "text": text,
        })
    out = {
        "generated_at": datetime.date.today().isoformat(),
        "total": len(items),
        "items": items,
    }
    (BASE / "data" / "kb-index.json").write_text(
        json.dumps(out, ensure_ascii=False, indent=2) + "\n"
    )
    print(f"wrote kb/data/kb-index.json: {len(items)} items "
          f"({len(manifest['articles'])} articles + {len(sites['entries'])} websites)")

if __name__ == "__main__":
    main()
