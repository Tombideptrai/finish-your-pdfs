#!/usr/bin/env python3
"""Publish a lesson to Alcheris without an account and print its play and claim links.

Use this when no Alcheris connector is available. The lesson plays in full for anyone
with the play link for 7 days. Whoever opens the claim link and signs in keeps it.

    python publish_trial.py lesson.json

lesson.json:

    {
      "title": "Photosynthesis in one page",
      "description": "From my biology notes",
      "pages": [
        {
          "title": "What a leaf does",
          "layout": "split",
          "rightPanelMode": "standard",
          "leftPanel":  [{"type": "text", "content": {...}}],
          "rightPanel": [{"type": "quiz", "content": {...}}]
        }
      ]
    }

Block `content` must already be in the stored shape (the same shape `raw: true` sends
through the connector); see references/alcheris-lesson-contracts.md. Limits: 40 pages,
40 blocks a page, 1.5 MB, a few lessons an hour. No Studio labs or database-graded code.

Only the standard library is used. Set ALCHERIS_URL to publish somewhere other than
https://alcheris.com.
"""
import json
import os
import sys
import urllib.error
import urllib.request


def main(argv):
    if len(argv) != 2:
        print(__doc__.strip().splitlines()[0])
        print('usage: python publish_trial.py lesson.json')
        return 2
    with open(argv[1], encoding='utf-8') as handle:
        lesson = json.load(handle)
    base = os.environ.get('ALCHERIS_URL', 'https://alcheris.com').rstrip('/')
    request = urllib.request.Request(
        f'{base}/api/trial-lessons/',
        data=json.dumps(lesson).encode('utf-8'),
        headers={'Content-Type': 'application/json', 'User-Agent': 'alcheris-lesson-agent'},
        method='POST',
    )
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            result = json.load(response)
    except urllib.error.HTTPError as error:
        body = error.read().decode('utf-8', 'replace')
        try:
            detail = json.loads(body)
        except ValueError:
            detail = body[:500]
        print(f'Alcheris refused the lesson ({error.code}):', file=sys.stderr)
        print(json.dumps(detail, indent=2) if isinstance(detail, dict) else detail, file=sys.stderr)
        return 1
    print(f"Play it (share this):  {result['play_url']}")
    print(f"Keep it (yours only):  {result['claim_url']}")
    print(f"Open until:            {result['expires_at']}")
    print(result.get('note', ''))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
