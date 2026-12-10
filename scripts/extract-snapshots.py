"""Turn the uploaded Acid Magazine page snapshots into page markup for the app.

Run: python3 scripts/extract-snapshots.py <folder with the uploaded .html files>
"""
import re
import sys
from pathlib import Path

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else "/mnt/user-uploads/project")
OUT = Path(__file__).resolve().parent.parent / "src" / "content"

PAGES = {
    "Connecting_the_threads_between_ecology_culture_pasted.html": "home",
    "Engage_8211_Acid_Magazine_pasted.html": "engage",
    "Print_8211_Acid_Magazine_pasted.html": "print",
    "A_Circling_Story_8211_Holly_Haworth_pasted.html": "a-circling-story",
    "Serotiny_Seeds_and_Seasons_of_Delay_8211_pasted.html": "serotiny",
    "Seeds_and_Our_Coevolved_Psyches_8211_Yuvan_pasted.html": "seeds-and-our-coevolved-psyches",
    "Protecting_Bahsahwahbee_8211_Josh_Jackson_pasted.html": "protecting-bahsahwahbee",
    "Benchma_r_king_8211_James_Bridle_pasted.html": "benchmarking",
    "New_Life_for_the_Ezo_Spruce_8211_Aya_Kōda_pasted.html": "new-life-for-the-ezo-spruce",
    "Thirty-Two_Words_for_Field_8211_Manchán_Magan_pasted.html": "thirty-two-words-for-field",
    "The_Thread_of_Belonging_8211_Dara_McAnulty_pasted.html": "the-thread-of-belonging",
    "Five_Hundred_Words_8211_Marie_Mutsuki_Mockett_pasted.html": "five-hundred-words",
    "Language_is_a_Fluid_8211_Jake_Skeets_pasted.html": "language-is-a-fluid",
    "In_Defense_of_Generation_s_8211_Stephanie_pasted.html": "in-defense-of-generations",
}

LOCAL = {
    "/": "/",
    "/engage/": "/engage",
    "/print/": "/print",
    "/essay/a-circling-story/": "/essay/a-circling-story",
    "/essay/serotiny-seeds-and-seasons-of-delay/": "/essay/serotiny-seeds-and-seasons-of-delay",
    "/essay/seeds-and-our-coevolved-psyches/": "/essay/seeds-and-our-coevolved-psyches",
    "/essay/protecting-bahsahwahbee/": "/essay/protecting-bahsahwahbee",
    "/essay/benchmarking/": "/essay/benchmarking",
    "/essay/new-life-for-the-ezo-spruce/": "/essay/new-life-for-the-ezo-spruce",
    "/essay/thirty-two-words-for-field/": "/essay/thirty-two-words-for-field",
    "/essay/the-thread-of-belonging/": "/essay/the-thread-of-belonging",
    "/essay/five-hundred-words/": "/essay/five-hundred-words",
    "/op_ed/language-is-a-fluid/": "/op_ed/language-is-a-fluid",
    "/essay/in-defense-of-generations/": "/essay/in-defense-of-generations",
}

# Magazine section paths: links under these belong to the magazine itself.
MAGAZINE_PREFIXES = ("/essay/", "/op_ed/", "/feature/", "/poem/", "/practice/", "/event/")


def rewrite_img(match: re.Match) -> str:
    tag = match.group(0)
    tag = re.sub(r"\sdata-src=", " src=", tag)
    tag = re.sub(r"\sdata-srcset=", " srcset=", tag)
    tag = re.sub(r'\sdata-sizes="auto"', ' sizes="100vw"', tag)
    tag = re.sub(r"\blazyload\b", "lazyloaded", tag)
    if "fetchpriority" not in tag and "loading=" not in tag:
        tag = tag.replace("<img", '<img loading="lazy"', 1)
    return tag


for name, slug in PAGES.items():
    if not (SRC / name).exists():
        print("skipped (not in upload folder):", name)
        continue
    html = (SRC / name).read_text(errors="replace")
    body = re.search(r"<body\b[^>]*>(.*)</body\s*>", html, re.I | re.S).group(1)
    body = re.sub(r"<script\b.*?</script\s*>", "", body, flags=re.I | re.S)
    body = re.sub(r"<noscript\b.*?</noscript\s*>", "", body, flags=re.I | re.S)
    body = re.sub(r"<img\b[^>]*>", rewrite_img, body, flags=re.I | re.S)
    # Internal links point at the local copies; other magazine pages go home.
    # The site's own host is read from the snapshot's canonical link, so
    # outside links (bookshops, socials) are left untouched.
    canon = re.search(r'<link rel="canonical" href="(https?://[^/]+)', html)
    site = canon.group(1) if canon else None
    def rewrite_href(m):
        host, path = m.group(1), m.group(2)
        if site is not None and host != site:
            return m.group(0)
        if path in LOCAL:
            return f'href="{LOCAL[path]}"'
        if path.startswith(MAGAZINE_PREFIXES):
            return 'href="/"'
        return m.group(0)
    body = re.sub(r'href="(https?://[^/"]+)(/[^"]*)"', rewrite_href, body)
    style = re.findall(r"<style\b[^>]*>.*?</style\s*>", html.split("<body", 1)[0], re.I | re.S)
    (OUT / f"{slug}.html").write_text("\n".join(style) + "\n" + body.strip() + "\n")
    print(slug, len(body))
