
import json
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
import html
import re


FEED = "https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=2&Regid=3"

request = urllib.request.Request(
    FEED,
    headers={
        "User-Agent": "Mozilla/5.0",
        "Accept": "application/rss+xml, application/xml, text/xml, */*",
        "Referer": "https://www.pib.gov.in/"
    }
)
    "Referer": "https://www.pib.gov.in/"
    }

with urllib.request.urlopen(request, timeout=30) as response:
    raw = response.read()

root = ET.fromstring(raw)
channel = root.find("channel")
items = []

if channel is not None:
    for node in channel.findall("item")[:40]:
        title = (node.findtext("title") or "").strip()
        link = (node.findtext("link") or "").strip()
        description = html.unescape(
            node.findtext("description") or ""
        )
        description = re.sub(r"<[^>]+>", " ", description)
        description = re.sub(r"\s+", " ", description).strip()

        pub = (node.findtext("pubDate") or "").strip()
        try:
            pub = parsedate_to_datetime(pub).astimezone(
                timezone.utc
            ).isoformat()
        except Exception:
            pass

        if title and link.startswith("https://www.pib.gov.in/"):
            items.append({
                "title": title,
                "link": link,
                "description": description[:700],
                "pub_date": pub,
                "source": "PIB"
            })

data = {
    "source": "PIB Hindi RSS",
    "feed_url": FEED,
    "updated_at": datetime.now(timezone.utc).isoformat(),
    "items": items
}

Path("news.json").write_text(
    json.dumps(data, ensure_ascii=False, indent=2),
    encoding="utf-8"
)

print(f"Saved {len(items)} PIB news items")
