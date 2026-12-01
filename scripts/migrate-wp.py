#!/usr/bin/env python3
"""One-off migration helper: converts WordPress post HTML into Markdown + downloads images.

Usage: python3 scripts/migrate-wp.py <dir-with-saved-html> <repo-root>
Kept in the repo for reference only; not part of the site build.
"""
import re, sys, json, pathlib, urllib.parse, requests
from bs4 import BeautifulSoup
from markdownify import markdownify as md

src_dir = pathlib.Path(sys.argv[1]); root = pathlib.Path(sys.argv[2])
ORIGIN = "https://houjin-list-shop.work"
posts = [u.strip() for u in (src_dir / "posts.txt").read_text().splitlines() if u.strip()]
images = set()

def local(url):
    """absolute wp-content URL -> site-relative path (keeps original URL structure)."""
    p = urllib.parse.urlparse(url)
    if p.netloc and p.netloc != "houjin-list-shop.work":
        return url  # external image (e.g. BASE shop CDN): keep as-is
    images.add(p.path)
    return urllib.parse.quote(urllib.parse.unquote(p.path))

def meta(s, key):
    m = s.find("meta", attrs={"property": key}) or s.find("meta", attrs={"name": key})
    return m["content"].strip() if m and m.get("content") else None

feed = (src_dir / "feed.xml").read_text(encoding="utf8")
feed_cats = {}
for it in re.findall(r"<item>.*?</item>", feed, re.S):
    link = urllib.parse.unquote(re.search(r"<link>(.*?)</link>", it).group(1)).strip("/").split("/")[-1]
    feed_cats[link] = [c for c in re.findall(r"<category><!\[CDATA\[(.*?)\]\]>", it) if c != "コラム"]

out_index = []
for i, url in enumerate(posts, 1):
    s = BeautifulSoup((src_dir / f"posts/{i}.html").read_text(encoding="utf8"), "lxml")
    slug = urllib.parse.unquote(urllib.parse.urlparse(url).path.strip("/"))
    title = s.select_one("h1.entry-title").get_text(strip=True)
    c = s.select_one(".entry-content")
    for t in c.select("#ez-toc-container, .ez-toc-container, .wp-block-spacer, script, style"):
        t.decompose()
    for t in c.select("span.ez-toc-section, span.ez-toc-section-end"):
        t.unwrap() if t.get_text() else t.decompose()
    for h in c.find_all(re.compile("^h[1-6]$")):
        h.attrs = {}
    # figures with images -> placeholder raw html (keeps width/height => no layout shift)
    holders = {}
    for n, fig in enumerate(c.select("figure.wp-block-image")):
        img = fig.find("img"); a = fig.find("a")
        w, h = img.get("width"), img.get("height")
        if img.get("srcset"):  # use the largest declared width as intrinsic ratio if no dims
            pass
        attrs = f'src="{local(img["src"])}" alt="{img.get("alt","")}"'
        if w and h: attrs += f' width="{w}" height="{h}"'
        attrs += ' loading="lazy" decoding="async"'
        html = f"<img {attrs}>"
        if a and a.get("href"):
            rel = "noopener" + (" noreferrer" if "listshop.base.ec" in a["href"] else "")
            html = f'<a href="{a["href"]}" target="_blank" rel="{rel}">{html}</a>'
        cap = fig.find("figcaption")
        html = f"<figure>{html}" + (f"<figcaption>{cap.get_text(strip=True)}</figcaption>" if cap else "") + "</figure>"
        key = f"@@FIG{n}@@"; holders[key] = html
        fig.replace_with(key)
    for a in c.find_all("a"):
        for k in ("class", "style"): a.attrs.pop(k, None)
        href = a.get("href", "")
        if href.startswith(ORIGIN): a["href"] = href[len(ORIGIN):] or "/"
    for t in c.find_all(True):
        for k in ("class", "style", "id", "data-wp-editor-id"): t.attrs.pop(k, None)
    body = md(c.decode_contents(), heading_style="ATX", bullets="-", escape_asterisks=False, escape_underscores=False)
    for k, v in holders.items():
        body = body.replace(k, "\n" + v + "\n")
    body = re.sub(r"\n{3,}", "\n\n", body).strip() + "\n"
    # hero (post thumbnail) + og image
    hero = s.select_one("img.wp-post-image")
    og = meta(s, "og:image")
    fm = {
        "title": title,
        "description": meta(s, "description"),
        "pubDate": meta(s, "article:published_time"),
        "updatedDate": meta(s, "article:modified_time"),
        "category": "コラム",
        "tags": feed_cats.get(slug, []),
        "heroImage": local(hero["src"]) if hero else None,
        "heroAlt": hero.get("alt", "") if hero else "",
        "heroWidth": int(hero["width"]) if hero else None,
        "heroHeight": int(hero["height"]) if hero else None,
        "ogImage": local(og) if og else None,
    }
    for k in ("heroImage", "ogImage"):
        pass
    # also mirror hero/og files
    fm = {k: v for k, v in fm.items() if v not in (None, "")}
    front = "---\n" + "\n".join(f"{k}: {json.dumps(v, ensure_ascii=False)}" for k, v in fm.items()) + "\n---\n\n"
    # slug is derived from the file name, so name the file after the (decoded) WP slug
    p = root / "src/content/posts" / f"{slug}.md"
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(front + body, encoding="utf8")
    out_index.append((slug, title))

# extra images used on home/about pages
for f in ("home", "about_"):
    for m in re.findall(r'https://houjin-list-shop\.work(/wp-content/uploads/[^"\'\s)]+?\.(?:png|jpe?g|webp|gif))', (src_dir / f).read_text(encoding="utf8")):
        if not re.search(r"-\d+x\d+\.", m): images.add(m)
for pth in ["/wp-content/uploads/2022/08/PAK86_pennotekakikomi20140312-1024x683.jpeg"]: images.add(pth)

for pth in sorted(images):
    dest = root / "public" / urllib.parse.unquote(pth).lstrip("/")
    if dest.exists(): continue
    dest.parent.mkdir(parents=True, exist_ok=True)
    r = requests.get(ORIGIN + urllib.parse.quote(urllib.parse.unquote(pth)), timeout=60)
    print(r.status_code, len(r.content), pth)
    if r.ok: dest.write_bytes(r.content)
print(json.dumps(out_index, ensure_ascii=False, indent=1))
