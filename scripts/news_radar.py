#!/usr/bin/env python3
"""Collect recent Becky Armstrong coverage and X posts for human editorial review."""
import hashlib, html, json, os, re, subprocess, sys, time, urllib.parse, xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse
import requests

ROOT = Path(__file__).resolve().parents[1]
NEWS = ROOT / "news.json"
REPO = os.environ.get("GITHUB_REPOSITORY", "juliphis/becky-in-brazil")
UA = "BeckyDatabaseEditorialRadar/2.0"
KEYWORDS = ("becky", "rebecca armstrong", "เบ็คกี้", "รีเบคก้า")
WINDOW_DAYS = 7
MEDIA_SOURCES = [
    ("ELLE Thailand", "ellethailand.com"),
    ("Harper's Bazaar Thailand", "bazaarthailand.com"),
    ("Ralph Lauren", "ralphlauren.com"),
    ("Miu Miu", "miumiu.com"),
    ("L'Oréal Paris", "lorealparis.com"),
    ("TOD'S", "tods.com"),
    ("Becky Entertainment", "beckyentertainment.co"),
]
# Public X timelines via RSSHub are best-effort; X does not provide an unauthenticated
# public search API. Official accounts only; posts remain leads until human review.
X_ACCOUNTS = [
    ("Becky Armstrong · X", "AngelssBecky"),
    ("Becky Entertainment · X", "beckyentofc"),
    ("ELLE Thailand · X", "ELLEThailand"),
    ("Harper's Bazaar Thailand · X", "bazaarthailand"),
    ("Miu Miu · X", "miumiu"),
    ("Ralph Lauren · X", "RalphLauren"),
    ("L'Oréal Paris · X", "LOrealParis"),
]
SESSION = requests.Session()
SESSION.headers.update({"User-Agent": UA})

class Meta(HTMLParser):
    def __init__(self):
        super().__init__(); self.values = {}; self.canonical = ""
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "meta":
            k = (a.get("property") or a.get("name") or "").lower()
            if k and a.get("content"): self.values.setdefault(k, a["content"].strip())
        if tag == "link" and "canonical" in (a.get("rel") or "").lower(): self.canonical = a.get("href", "")

def clean(value):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", value or ""))).strip()

def parsed_date(value):
    try:
        dt = parsedate_to_datetime(value)
        if dt.tzinfo is None: dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc)
    except Exception: return None

def recent(value):
    dt = parsed_date(value)
    return bool(dt and dt >= datetime.now(timezone.utc) - timedelta(days=WINDOW_DAYS))

def google_feed(query):
    params = urllib.parse.urlencode({"q": query, "hl": "en-US", "gl": "US", "ceid": "US:en"})
    r = SESSION.get("https://news.google.com/rss/search?" + params, timeout=35)
    r.raise_for_status()
    root = ET.fromstring(r.content)
    ch = root.find("channel")
    return ch.findall("item") if ch is not None else []

def x_feed(handle):
    # RSSHub public instance; may be rate-limited or unavailable at times.
    r = SESSION.get("https://rsshub.app/twitter/user/" + urllib.parse.quote(handle), timeout=25)
    r.raise_for_status()
    root = ET.fromstring(r.content)
    ch = root.find("channel")
    return ch.findall("item") if ch is not None else []

def rss_image(item):
    for node in item.iter():
        tag = node.tag.lower()
        u = node.attrib.get("url", "")
        if u.startswith("http") and (tag.endswith("thumbnail") or tag.endswith("content")): return u
        if u.startswith("http") and tag.endswith("enclosure") and "image" in node.attrib.get("type", ""): return u
    return ""

def article_details(link, allowed_domain=None, fallback_image=""):
    try:
        r = SESSION.get(link, timeout=25, allow_redirects=True)
        final = r.url
        host = (urlparse(final).hostname or "").lower()
        if allowed_domain and not (host == allowed_domain or host.endswith("." + allowed_domain)): return None
        p = Meta(); p.feed(r.text[:1500000])
        canonical = urljoin(final, p.canonical) if p.canonical else final
        c_host = (urlparse(canonical).hostname or "").lower()
        if allowed_domain and not (c_host == allowed_domain or c_host.endswith("." + allowed_domain)): canonical = final
        image = p.values.get("og:image") or p.values.get("twitter:image") or fallback_image
        return {"url": canonical, "imageUrl": urljoin(final, image) if image else "",
                "title": clean(p.values.get("og:title") or p.values.get("twitter:title") or ""),
                "summary": clean(p.values.get("og:description") or p.values.get("description") or "")}
    except Exception as e:
        print("Article inspection failed:", e, file=sys.stderr); return None

def known_urls(items):
    return {x.get("url", "") for x in items if isinstance(x, dict)}

def open_pr_urls():
    try:
        raw = subprocess.check_output(["gh","pr","list","--repo",REPO,"--state","all","--limit","200","--json","title,body,state"], text=True)
        out = set(); has_open = False
        for p in json.loads(raw):
            if (p.get("title") or "").startswith("[EDITORIAL] ") and p.get("state") == "OPEN": has_open = True
            m = re.search(r"Original article URL:\s*(https?://\S+)", p.get("body") or "")
            if m: out.add(m.group(1).rstrip(").,"))
        return out, has_open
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
    for args in (["git","config","user.name","becky-database-news-bot"],["git","config","user.email","41898282+github-actions[bot]@users.noreply.github.com"],["git","add","news.json"],["git","commit","-m","Editorial review: "+item["title"][:65]],["git","push","--force","origin",branch]):
        subprocess.run(args, cwd=ROOT, check=True)
    body = "\n".join([
        "## Revisão editorial — Becky Database", "",
        "**Esta matéria NÃO será publicada até que esta solicitação seja aprovada e mesclada.**", "",
        "- Fonte: " + item["source"], "- Data: " + item["publishedAt"],
        "- Categoria sugerida: " + item["category"], "- Original article URL: " + item["url"],
        "- Imagem: " + (item["imageUrl"] or "Não localizada automaticamente; conferir na fonte original."), "",
        "### Resumo detectado", item.get("summary") or "A publicação original não forneceu descrição.", "",
        "### Checklist antes de aprovar",
        "- [ ] Confirmar que se refere à Becky Armstrong.",
        "- [ ] Conferir fonte, data, imagem, crédito e contexto.",
        "- [ ] Verificar se não é republicação/duplicata.",
        "", "Ao mesclar, a notícia será incluída em news.json e ficará visível no Becky Now. Fechar sem mesclar equivale a rejeitar."
    ])
    subprocess.run(["gh","pr","create","--repo",REPO,"--base","main","--head",branch,"--title","[EDITORIAL] "+item["title"][:170],"--body",body], cwd=ROOT, check=True)
    return True

def candidate(source, title, summary, link, published, fallback_image="", allowed_domain=None):
    if not recent(published): return None
    if not any(k in (title + " " + summary).lower() for k in KEYWORDS): return None
    details = article_details(link, allowed_domain, fallback_image)
    if not details: return None
    title = details["title"] or title
    summary = details["summary"] or summary
    if not any(k in (title + " " + summary).lower() for k in KEYWORDS): return None
    if not details["url"]: return None
    lower = (title + " " + summary).lower()
    category = "CAMPANHA" if any(x in lower for x in ("campaign","beauty","makeup","skincare")) else "EDITORIAL"
    dt = parsed_date(published)
    return {"title":title[:180], "url":details["url"], "imageUrl":details["imageUrl"],
            "imageAlt":title[:180], "summary":summary[:360], "source":source,
            "category":category, "publishedAt":(dt or datetime.now(timezone.utc)).date().isoformat()}

def main():
    if not (os.getenv("GH_TOKEN") or os.getenv("GITHUB_TOKEN")): raise SystemExit("Missing GitHub Actions token.")
    data = json.loads(NEWS.read_text(encoding="utf-8"))
    pr_urls, has_open = open_pr_urls()
    if has_open:
        print("An editorial review is still open. Waiting for approval or rejection before creating another PR.")
        return
    known = known_urls(data.get("items", [])) | pr_urls
    candidates = []
    # Recent general coverage, then focused searches for priority publishers and brands.
    queries = ['"Becky Armstrong" OR "Rebecca Armstrong"', '"Becky Armstrong" (ELLE OR Bazaar OR Ralph Lauren OR Miu Miu OR L\'Oreal OR Tod\'s)']
    for query in queries:
        try:
            for entry in google_feed(query)[:40]:
                title = clean(entry.findtext("title", "")); desc = clean(entry.findtext("description", ""))
                link = (entry.findtext("link") or "").strip(); pub = entry.findtext("pubDate", "")
                if not link or not recent(pub): continue
                src = entry.find("source")
                source = clean(src.text if src is not None else "Google News · conferir veículo original")
                item = candidate(source, title, desc, link, pub, rss_image(entry))
                if item and item["url"] not in known: candidates.append(item)
        except Exception as e: print("Google News query unavailable:", e, file=sys.stderr)
    # Public X timeline feeds: official profiles only, and treated as leads for manual checking.
    for source, handle in X_ACCOUNTS:
        print("Checking X:", handle)
        try:
            for entry in x_feed(handle)[:30]:
                title = clean(entry.findtext("title", "")); desc = clean(entry.findtext("description", ""))
                link = (entry.findtext("link") or "").strip(); pub = entry.findtext("pubDate", "")
                if not link or not recent(pub): continue
                text_blob = title + " " + desc
                if not any(k in text_blob.lower() for k in KEYWORDS): continue
                item = {"title":(title or text_blob)[:180], "url":link, "imageUrl":rss_image(entry),
                        "imageAlt":title[:180], "summary":desc[:360], "source":source,
                        "category":"X / POST OFICIAL", "publishedAt":(parsed_date(pub) or datetime.now(timezone.utc)).date().isoformat()}
                if item["url"] not in known: candidates.append(item)
        except Exception as e: print("X feed unavailable for", handle, ":", e, file=sys.stderr)
    # Oldest first; only one open PR at a time so news.json never conflicts.
    unique = {}
    for item in candidates: unique.setdefault(item["url"], item)
    ordered = sorted(unique.values(), key=lambda x:x["publishedAt"])
    print("Recent candidates:", len(ordered), "| window:", WINDOW_DAYS, "days")
    for item in ordered:
        print("Review candidate:", item["title"], "|", item["source"])
        try:
            if open_review(item):
                print("New editorial review requests: 1")
                return
        except Exception as e: print("Could not create review PR:", e, file=sys.stderr)
        time.sleep(2)
    print("New editorial review requests: 0")
if __name__ == "__main__": main()
