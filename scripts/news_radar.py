#!/usr/bin/env python3
"""Collect public Becky Armstrong coverage and open human-review pull requests."""
import hashlib, html, json, os, re, subprocess, sys, time, urllib.parse, xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse
import requests

ROOT = Path(__file__).resolve().parents[1]
NEWS = ROOT / "news.json"
REPO = os.environ.get("GITHUB_REPOSITORY", "juliphis/becky-in-brazil")
UA = "BeckyDatabaseEditorialRadar/1.0"
KEYWORDS = ("becky", "rebecca armstrong", "เบ็คกี้", "รีเบคก้า")
SOURCES = [
    ("Becky Entertainment", "beckyentertainment.co"),
    ("ELLE Thailand", "ellethailand.com"),
    ("Harper's Bazaar Thailand", "bazaarthailand.com"),
    ("Ralph Lauren", "ralphlauren.com"),
    ("Miu Miu", "miumiu.com"),
    ("L'Oréal Paris", "lorealparis.com"),
    ("TOD'S", "tods.com"),
]

class Meta(HTMLParser):
    def __init__(self):
        super().__init__(); self.values = {}; self.canonical = ""
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "meta":
            k = (a.get("property") or a.get("name") or "").lower()
            if k and a.get("content"): self.values.setdefault(k, a["content"].strip())
        if tag == "link" and "canonical" in (a.get("rel") or "").lower(): self.canonical = a.get("href", "")

def host_ok(host, domain):
    host = (host or "").lower().split(":")[0]
    return host == domain or host.endswith("." + domain)

def clean(value):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", value or ""))).strip()

def pubdate(value):
    try:
        dt = parsedate_to_datetime(value)
        if dt.tzinfo is None: dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc).date().isoformat()
    except Exception: return datetime.now(timezone.utc).date().isoformat()

def feed(domain):
    q = f'("Becky Armstrong" OR "Rebecca Armstrong" OR "เบ็คกี้") site:{domain}'
    params = urllib.parse.urlencode({"q": q, "hl": "th", "gl": "TH", "ceid": "TH:th"})
    r = requests.get("https://news.google.com/rss/search?" + params, headers={"User-Agent": UA}, timeout=35)
    r.raise_for_status()
    root = ET.fromstring(r.content)
    ch = root.find("channel")
    return ch.findall("item") if ch is not None else []

def image_from_rss(item):
    for node in item.iter():
        tag = node.tag.lower()
        u = node.attrib.get("url", "")
        if u.startswith("http") and (tag.endswith("thumbnail") or tag.endswith("content")): return u
        if u.startswith("http") and tag.endswith("enclosure") and "image" in node.attrib.get("type", ""): return u
    return ""

def article_details(link, domain, fallback_image):
    try:
        r = requests.get(link, headers={"User-Agent": UA}, timeout=25, allow_redirects=True)
        final = r.url
        if not host_ok(urlparse(final).hostname, domain): return None
        p = Meta(); p.feed(r.text[:1500000])
        canonical = urljoin(final, p.canonical) if p.canonical else final
        if not host_ok(urlparse(canonical).hostname, domain): canonical = final
        image = p.values.get("og:image") or p.values.get("twitter:image") or fallback_image
        return {
            "url": canonical,
            "imageUrl": urljoin(final, image) if image else "",
            "title": clean(p.values.get("og:title") or p.values.get("twitter:title") or ""),
            "summary": clean(p.values.get("og:description") or p.values.get("description") or ""),
        }
    except Exception as e:
        print("Article inspection failed:", e, file=sys.stderr); return None

def known_urls(items):
    return {x.get("url", "") for x in items if isinstance(x, dict)}

def open_pr_urls():
    try:
        raw = subprocess.check_output(["gh","pr","list","--repo",REPO,"--state","all","--limit","200","--json","title,body,state"], text=True)
        out = set()
        has_open_editorial = False
        for p in json.loads(raw):
            if (p.get("title") or "").startswith("[EDITORIAL] ") and p.get("state") == "OPEN":
                has_open_editorial = True
            m = re.search(r"Original article URL:\\s*(https?://\\S+)", p.get("body") or "")
            if m: out.add(m.group(1).rstrip(").,"))
        return out, has_open_editorial
    except Exception as e:
        print("Could not inspect existing review PRs:", e, file=sys.stderr); return set(), False

def open_review(item):
    h = hashlib.sha256(item["url"].encode()).hexdigest()[:12]
    branch = "editorial/news-" + h
    subprocess.run(["git","fetch","origin","main"], cwd=ROOT, check=True)
    subprocess.run(["git","checkout","-B",branch,"origin/main"], cwd=ROOT, check=True)
    data = json.loads(NEWS.read_text(encoding="utf-8"))
    if item["url"] in known_urls(data.get("items", [])): return False
    data.setdefault("items", []).append({**item, "status":"published"})
    data["updatedAt"] = datetime.now(timezone.utc).isoformat()
    NEWS.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for args in (["git","config","user.name","becky-database-news-bot"],["git","config","user.email","41898282+github-actions[bot]@users.noreply.github.com"],["git","add","news.json"],["git","commit","-m","Editorial review: "+item["title"][:65]],["git","push","--force","origin",branch]):
        subprocess.run(args, cwd=ROOT, check=True)
    body = "\n".join([
        "## Revisão editorial — Becky Database",
        "",
        "**Esta matéria NÃO será publicada até que esta solicitação seja aprovada e mesclada.**",
        "",
        "- Fonte: " + item["source"],
        "- Data: " + item["publishedAt"],
        "- Categoria sugerida: " + item["category"],
        "- Original article URL: " + item["url"],
        "- Imagem: " + item["imageUrl"],
        "",
        "### Resumo detectado",
        item.get("summary") or "A página original não forneceu descrição.",
        "",
        "### Checklist antes de aprovar",
        "- [ ] Confirmar que a matéria realmente se refere à Becky Armstrong.",
        "- [ ] Conferir fonte, data, imagem, crédito e contexto.",
        "- [ ] Verificar se não é republicação/duplicata.",
        "",
        "Ao mesclar, a notícia será incluída em news.json e ficará visível no Becky Now. Fechar sem mesclar equivale a rejeitar."
    ])
    subprocess.run(["gh","pr","create","--repo",REPO,"--base","main","--head",branch,"--title","[EDITORIAL] "+item["title"][:170],"--body",body], cwd=ROOT, check=True)
    return True

def main():
    if not (os.getenv("GH_TOKEN") or os.getenv("GITHUB_TOKEN")): raise SystemExit("Missing GitHub Actions token.")
    data = json.loads(NEWS.read_text(encoding="utf-8"))
    pr_urls, has_open_editorial = open_pr_urls()
    if has_open_editorial:
        print("An editorial review is still open. Waiting for approval or rejection before creating another PR.")
        return
    known = known_urls(data.get("items", [])) | pr_urls
    count = 0
    for source, domain in SOURCES:
        print("Checking", source, domain)
        try: entries = feed(domain)
        except Exception as e:
            print("Feed unavailable:", e, file=sys.stderr); continue
        for entry in entries[:20]:
            title = clean(entry.findtext("title", ""))
            desc = clean(entry.findtext("description", ""))
            if not any(k in (title + " " + desc).lower() for k in KEYWORDS): continue
            src = entry.find("source")
            src_url = src.attrib.get("url", "") if src is not None else ""
            src_host = urlparse(src_url if "://" in src_url else "https://" + src_url).hostname
            if not host_ok(src_host, domain): continue
            link = (entry.findtext("link") or "").strip()
            if not link: continue
            details = article_details(link, domain, image_from_rss(entry))
            if not details: continue
            url = details["url"]
            if url in known: continue
            title = details["title"] or title
            summary = details["summary"] or desc
            if not any(k in (title + " " + summary).lower() for k in KEYWORDS): continue
            if not details["imageUrl"]:
                print("Skipped, no article image:", title); continue
            lower = (title + " " + summary).lower()
            category = "CAMPANHA" if any(x in lower for x in ("campaign","beauty","makeup","skincare")) else "EDITORIAL"
            item = {
                "title": title[:180], "url": url, "imageUrl": details["imageUrl"],
                "imageAlt": title[:180], "summary": summary[:360], "source": source,
                "category": category, "publishedAt": pubdate(entry.findtext("pubDate","")),
            }
            print("Review candidate:", item["title"])
            try:
                if open_review(item):
                    known.add(url); count += 1
                    print("One review request created; stopping to keep news.json changes conflict-free.")
                    print("New editorial review requests:", count)
                    return
            except Exception as e: print("Could not create review PR:", e, file=sys.stderr)
            time.sleep(2)
    print("New editorial review requests:", count)

if __name__ == "__main__": main()
