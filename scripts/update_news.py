
import json
import urllib.request
import urllib.error
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import urlparse
import html
import re

# PIB Hindi RSS feeds
FEEDS = [
    "https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=2&Regid=3&reg=48",
    "https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=2&Regid=3"
]

OUTPUT_FILE = Path(__file__).resolve().parent.parent / "news.json"


def clean_text(value):
    value = html.unescape(value or "")
    value = re.sub(r"<[^>]+>", " ", value)
    value = re.sub(r"\s+", " ", value)
    return value.strip()


def fetch_news(feed_url):
    request = urllib.request.Request(
        feed_url,
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
            "Accept": "application/rss+xml, application/xml, text/xml, */*",
            "Referer": "https://www.pib.gov.in/"
        }
    )

    with urllib.request.urlopen(request, timeout=30) as response:
        raw = response.read()

    root = ET.fromstring(raw)

    channel = root.find("channel")

    if channel is None:
        raise ValueError("RSS channel not found")

    items = []

    for node in channel.findall("item")[:40]:

        title = clean_text(node.findtext("title"))
        link = (node.findtext("link") or "").strip()
        description = clean_text(
            node.findtext("description")
        )

        pub_date = (node.findtext("pubDate") or "").strip()

        try:
            pub_date = parsedate_to_datetime(
                pub_date
            ).astimezone(timezone.utc).isoformat()
        except Exception:
            pass

        parsed_url = urlparse(link)

        if (
            title
            and parsed_url.scheme == "https"
            and parsed_url.hostname
            and parsed_url.hostname.endswith("pib.gov.in")
        ):
            items.append({
                "title": title,
                "link": link,
                "description": description[:700],
                "pub_date": pub_date,
                "source": "PIB"
            })

    return items


def main():

    news_items = []
    successful_feed = None

    for feed in FEEDS:

        try:
            print("Fetching:", feed)

            news_items = fetch_news(feed)

            if news_items:
                successful_feed = feed
                break

        except Exception as error:
            print("Feed error:", str(error))

    if not news_items:
        print("No news received. Existing news.json will be preserved.")
        raise RuntimeError(
            "All PIB RSS feeds failed. Check the feed access."
        )

    data = {
        "source": "PIB Hindi RSS",
        "feed_url": successful_feed,
        "updated_at": datetime.now(
            timezone.utc
        ).isoformat(),
        "items": news_items
    }

    OUTPUT_FILE.write_text(
        json.dumps(
            data,
            ensure_ascii=False,
            indent=2
        ),
        encoding="utf-8"
    )

    print("================================")
    print("NEWS UPDATE SUCCESSFUL")
    print("Total news:", len(news_items))
    print("Saved to:", OUTPUT_FILE)
    print("================================")


if __name__ == "__main__":
    main()
