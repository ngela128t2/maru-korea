#!/usr/bin/env python3
"""Fetch one freely licensed photo from Wikimedia Commons, center-crop it, save as WebP.

Usage: python fetch_photo.py "<search>" <out.webp> <W> <H> [max_candidates]
       python fetch_photo.py "File:Exact name.jpg" <out.webp> <W> <H>
Prints a credit record (JSON) on stdout. Requires Pillow.
"""
import html
import io
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

from PIL import Image, ImageOps

API = "https://commons.wikimedia.org/w/api.php"
UA = "StaticJournalPhotoFetcher/1.0 (Python-urllib; one-off editorial image fetch)"
ALLOWED = re.compile(r"^(cc0\b|public domain|pd\b|cc[ -]by(-sa)?([ -]\d|$))", re.I)


def get(url):
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or attempt == 3:
                raise
            wait = e.headers.get("Retry-After", "")
            time.sleep(min(int(wait), 60) if wait.isdigit() else 5 * (attempt + 1))


def license_ok(name):
    tokens = re.split(r"[^a-z0-9]+", name.lower())
    if "nc" in tokens or "nd" in tokens:
        return False
    return bool(ALLOWED.match(name.strip()))


def clean(value):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", value or ""))).strip()


def candidates(query, limit):
    params = {
        "action": "query", "format": "json", "prop": "imageinfo",
        "iiprop": "url|extmetadata|size|mime",
    }
    if query.startswith("File:"):
        params["titles"] = query
    else:
        params.update(generator="search", gsrsearch=query, gsrnamespace=6, gsrlimit=limit)
    data = json.loads(get(API + "?" + urllib.parse.urlencode(params)))
    if "error" in data:
        sys.exit(f"Commons API error: {data['error'].get('code')}: {data['error'].get('info')}")
    pages = data.get("query", {}).get("pages", {}).values()
    return sorted(pages, key=lambda p: p.get("index", 0))


def main():
    if len(sys.argv) < 5:
        sys.exit(__doc__)
    query, out, w, h = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
    limit = int(sys.argv[5]) if len(sys.argv) > 5 else 20
    for page in candidates(query, limit):
        info = (page.get("imageinfo") or [None])[0]
        if not info:
            continue
        meta = {k: v.get("value", "") for k, v in info.get("extmetadata", {}).items()}
        lic, title = clean(meta.get("LicenseShortName")), page["title"]
        reason = None
        if not license_ok(lic):
            reason = f"license {lic!r}"
        elif info["mime"] not in ("image/jpeg", "image/png", "image/webp", "image/tiff"):
            reason = f"type {info['mime']}"
        elif info["width"] < w or info["height"] < h:
            reason = f"too small {info['width']}x{info['height']}"
        if reason:
            print(f"skip {title}: {reason}", file=sys.stderr)
            continue
        im = ImageOps.exif_transpose(Image.open(io.BytesIO(get(info["url"])))).convert("RGB")
        if im.width < w or im.height < h:
            print(f"skip {title}: too small after rotation", file=sys.stderr)
            continue
        ImageOps.fit(im, (w, h), Image.LANCZOS, centering=(0.5, 0.5)).save(out, "WEBP", quality=82)
        print(json.dumps({
            "asset": out.replace("\\", "/").rsplit("/", 1)[-1],
            "title": title,
            "author": clean(meta.get("Artist")) or "Unknown",
            "license": lic,
            "licenseUrl": meta.get("LicenseUrl", ""),
            "source": info["descriptionurl"],
            "description": clean(meta.get("ImageDescription")),
            "date": clean(meta.get("DateTimeOriginal")),
        }, ensure_ascii=False, indent=2))
        return
    sys.exit("No acceptable image found.")


if __name__ == "__main__":
    main()
