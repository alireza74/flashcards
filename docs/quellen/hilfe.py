# Fetch a SAP Help page (TM in S/4HANA 2025.002) as plain text.
# Usage: python -I hilfe.py <loio> <out.txt> [deliverable] [version]
import json, re, sys, urllib.request, html

BASE = "https://help.sap.com/http.svc/"
loio, out = sys.argv[1], sys.argv[2]
deliv = sys.argv[3] if len(sys.argv) > 3 else "e3dc5400c1cc41d1bc0ae0e7fd9aa5a2"
ver = sys.argv[4] if len(sys.argv) > 4 else "2025.002"


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept-Encoding": "identity"})
    return json.loads(urllib.request.urlopen(req, timeout=60).read().decode("utf-8"))


meta = get(BASE + "deliverableMetadata?product_url=SAP_S4HANA_ON-PREMISE&topic_url=" + loio + ".html&version=" + ver
           + "&deliverable_url=" + deliv + "&language=en-US&deliverableInfo=1&toc=0&state=PRODUCTION")
d = meta["data"]["deliverable"]
page = get(BASE + "pagecontent?deliverableInfo=1&deliverable_id=" + str(d["id"]) + "&buildNo=" + str(d["buildNo"])
           + "&file_path=" + loio + ".html&language=en-US&state=PRODUCTION")
body = page["data"]["body"]
title = page["data"].get("currentPage", {}).get("t", "")
body = re.sub(r"<(script|style)[^>]*>.*?</\1>", "", body, flags=re.S)
body = re.sub(r"<(br|/p|/li|/tr|/h\d|/div|/dt|/dd)[^>]*>", "\n", body)
body = re.sub(r"<td[^>]*>", " | ", body)
text = html.unescape(re.sub(r"<[^>]+>", "", body))
text = re.sub(r"\n\s*\n+", "\n", text)
open(out, "w", encoding="utf-8").write(title + " (" + ver + ")\n" + text)
print(out, len(text))
