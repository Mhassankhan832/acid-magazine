#!/usr/bin/env python3
"""Build 4 new Acid Magazine essay pages from the five-hundred-words.html template.
All body text below is ORIGINAL writing (same topics/titles/authors as the
live essays, rewritten from scratch — no copied sentences)."""
import re, html, os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # project root
TPL = open(f"{BASE}/src/content/five-hundred-words.html", encoding="utf-8").read()

ARTICLES = [
    {
        "slug": "the-fire-last-time",
        "title": "The Fire Last Time",
        "author": "Jonathan S. Blake",
        "date_iso": "2026-12-01T07:55:25",
        "date_text": "December 1, 2026",
        "dek": "Beneath the streets of Los Angeles, the tar pits keep a record of a world that burned — and of the creatures that never came back.",
        "hero": "/images/fire-last-time-hero.jpg",
        "hero_w": 1200, "hero_h": 800,
        "caption": "Nanna Heitmann / Wellcome Trust / Magnum Photos",
        "og": "/images/Fire_Last_TIme_THUMB_portrait.jpg",
        "bio": "Jonathan S. Blake is the director of the Planetary Program at the Berggruen Institute and an associate editor of <em>Noema Magazine</em>. He is the co-author, with Nils Gilman, of <em>Children of a Modest Star: Planetary Thinking for an Age of Crises</em>, and author of <em>Contentious Rituals: Parading the Nation in Northern Ireland</em>. His writing on planetary politics, governance, ethnic conflict, migration, messianism, and more have appeared in <em>Noema</em>, <em>Aeon</em>, <em>The Atlantic</em>, <em>Boston Review</em>, <em>The Nation</em>, <em>Los Angeles Review of Books</em>, and scholarly journals.",
        "related": [
            ("serotiny-seeds-and-seasons-of-delay", "Serotiny, Seeds, and Seasons of Delay", "Sophie Strand", "December 3, 2026", "/images/remote/Strand_SEO.jpg"),
            ("seeds-and-our-coevolved-psyches", "Seeds and Our Coevolved Psyches", "Yuvan Aves", "November 5, 2026", "/images/Yuvan_Seed_Thumb_WR.jpg"),
            ("protecting-bahsahwahbee", "Protecting Bahsahwahbee", "Josh Jackson", "October 8, 2026", "/images/Antelope_still_WR-2048x1152.jpg"),
        ],
        "paras": [
            "Twelve thousand nine hundred years ago, the last dire wolf of Los Angeles died. The last saber-toothed cat in the region died around the same time. Within a span of only a few centuries, the whole company of giants was gone: mammoths and mastodons, giant ground sloths, camels, wild horses, the great short-faced bear. A city that now paves over its past with freeways once belonged to animals the size of trucks.",
            "What remains of them is held in the ground. At the La Brea Tar Pits, natural asphalt has been seeping to the surface for tens of thousands of years, and anything that blundered into it stayed. Bone by bone, tooth by tooth, the pits have assembled one of the most complete archives of vanished life on Earth — a ledger written in tar, precise enough that scientists can date the disappearances almost to the decade.",
            "Los Angeles was not an isolated tragedy. It was one chapter of a planetary one. As the last ice age loosened its grip, somewhere between fifty and ten thousand years ago, roughly two-thirds of the world’s large mammals vanished. The great beasts of every continent but Africa thinned out and then were gone, and the world that came after was, in every sense, a smaller one.",
            "For more than a century, paleontologists have argued about what killed them. The climate was changing, yes — the glaciers were retreating, the grasslands shifting. And humans were spreading across the Americas, armed with spears. But a fresh look at the La Brea record now points to a third force, quieter and more consequential than either: fire.",
            "The charcoal tells the story. Layer by layer, the sediments show burning rising just as the megafauna begins to fall. People arriving in a new land did what people have always done: they set fire to it. Fire cleared the brush, drove game toward waiting hunters, and opened the country for walking. It was a tool, and like all tools it remade the world around it.",
            "The trouble was that the world it remade was the one the giants needed. Open grassland turned to dense scrub. The great grazers lost the food they had evolved to eat, and the great cats that hunted them followed them down. Nothing in the record suggests a single catastrophe — no comet, no sudden freeze. Instead there is a slow, deliberate transformation: a landscape edited by flame, one burn at a time, until the animals that defined it could no longer live in it.",
            "That is the haunting part. The extinction at La Brea was not an accident of nature. It was an early demonstration of something we are still learning to name: the power of human beings to re-engineer entire ecosystems, not with machines or chemistry, but with a handful of fire.",
            "And so the tar pits hold a mirror up to the present. Los Angeles burns again now, on a scale the pits never recorded — hillsides of chaparral going up in a single afternoon, smoke turning the midday sky the color of old bone. The tool has not changed. Only its reach has grown.",
            "What the fossils ask of us is simple, and it is not comfortable. Fire is neither good nor evil; it is a relationship. The people who first burned this valley did not know what they were unmaking. We do. The record of what was lost is still there, in the asphalt, waiting to be read — a warning written in bone that what we burn does not come back.",
        ],
    },
    {
        "slug": "alive-in-the-skin-of-a-rivers-flow",
        "title": "Alive in the Skin of a River’s Flow",
        "author": "Susan Murphy Roshi",
        "date_iso": "2025-11-25T07:34:31",
        "date_text": "November 25, 2025",
        "dek": "The old season words of haiku were written for a world that arrived on time. What happens to the poem when the seasons themselves begin to slip?",
        "hero": "/images/alive-skin-river-hero.jpg",
        "hero_w": 1200, "hero_h": 800,
        "caption": "Asako Narahashi / Courtesy of Ibasho",
        "og": "/images/rar/Alive_Skin_River_THIUMB_portrait.jpg",
        "bio": "Susan Murphy Roshi is a writer, filmmaker, radio producer, and founding teacher of Zen Open Circle in Sydney, Australia. Since receiving dharma transmission in both Diamond Sangha and Pacific Zen lineages, she has been leading regular retreats around Australia and teaching a country-wide sangha that extends internationally online. She is the author of <em>Upside-Down Zen</em>; <em>Minding the Earth, Mending the World</em>; and <em>Red Thread Zen</em>. Her latest book is <em>A Fire Runs Through All Things: Zen Koans for Facing the Climate Crisis</em>.",
        "related": [
            ("the-thread-of-belonging", "The Thread of Belonging", "Dara McAnulty", "May 14, 2026", "/images/remote/Bridle_Chair_SEO.jpg"),
            ("a-circling-story", "A Circling Story", "Holly Haworth", "October 23, 2025", "/images/remote/Holly_Haworth_SEO.jpg"),
            ("thirty-two-words-for-field", "Thirty-Two Words for Field", "Manchán Magan", "May 19, 2026", "/images/remote/32_words_THUMB_portrait.jpg"),
        ],
        "paras": [
            "Every haiku carries a season word — a kigo — tucked inside it like a small stone in a pocket. Cherry blossom for spring. The first frost for winter. The cuckoo’s call for early summer. For centuries, Japanese poets kept great almanacs of these words, hundreds of them, each one a small act of attention, a way of saying: I was here, in this season, and I noticed.",
            "The words were never only decoration. They were a calendar written by the living world itself. When the plum bloomed, you wrote the plum. When the cicadas fell silent, you wrote the silence. The poem and the season arrived together, and the discipline of the form was the discipline of belonging to a turning year.",
            "But the turning itself is faltering. Blossoms open weeks before their old dates. Rains arrive in the wrong month. Summer heat lingers into what the calendar still calls autumn, and winter comes late, or thin, or not at all. The words remain — the almanacs are still printed, the lists still learned — but the world they named is slipping out from under them.",
            "It is a strange grief, and a quiet one. Nobody holds a funeral for a season word. Yet each one that stops matching the world is a small tear in the fabric by which we orient ourselves. If spring no longer means what it meant, what does it mean to say that we are living in spring?",
            "Zen has always taught a single difficult thing: meet what is actually happening, without opinion. Sit with it as it is, not as it should be. Haiku does exactly this. The poet disappears into the moment observed, and the poem becomes a record of attention rather than of argument. It does not explain the world; it stands inside it.",
            "That is why the form is not broken by this crisis. It is needed by it. A haiku written now must hold two things at once: the season word, and the season’s absence. The blossom, and the bewilderment. The old word spoken in a new weather, with the poet listening harder than ever for what is actually there.",
            "To write this way is to practice a kind of honesty that argument cannot reach. It does not deny the rupture, and it does not surrender to despair. It simply looks, closely, and lets the looking be enough. The river does not apologize for changing course. It only asks that we notice where the water is now.",
            "Perhaps that is what the season words were always for — not to fix the year in place, but to teach us to feel it moving. Alive in the skin of a river’s flow, we are not standing on the bank watching the seasons pass. We are in the water, carried by it, learning its temperature with our own skin. The poem, if it is any good, will carry that feeling: the world as it is, arriving late or early, and still, unmistakably, arriving.",
        ],
    },
    {
        "slug": "supracellular",
        "title": "Supracellular",
        "author": "Sophie Strand",
        "date_iso": "2025-06-05T07:40:37",
        "date_text": "June 5, 2025",
        "dek": "A meditation on letting the imagination wander past the walls of the self — into river, into mycelium, into the blood of a butterfly.",
        "hero": "/images/supracellular-hero.jpg",
        "hero_w": 1200, "hero_h": 800,
        "caption": "Illustration by Ibrahim Rayintakath",
        "og": "/images/rar/Supracellular_Thumb_portrait.jpg",
        "bio": "Sophie Strand is a writer based in the Hudson Valley who focuses on the intersection of spirituality, storytelling, and ecology. Her poems and essays have appeared in numerous projects and publications, including <em>Lit Hub</em>, <em>Women’s Health</em>, <em>Spirituality &amp; Health</em>, <em>Atmos</em>, <em>Braided Way</em>, and <em>Art PAPERS</em>. She is the author of <em>The Flowering Wand</em>, <em>The Madonna Secret</em>, and <em>The Body Is a Doorway</em>, as well as a Substack Bestseller. Her first book of poetry, <em>Make Me Good Soil</em>, is forthcoming from Running Press in March 2027.",
        "related": [
            ("seeds-and-our-coevolved-psyches", "Seeds and Our Coevolved Psyches", "Yuvan Aves", "November 5, 2026", "/images/Yuvan_Seed_Thumb_WR.jpg"),
            ("serotiny-seeds-and-seasons-of-delay", "Serotiny, Seeds, and Seasons of Delay", "Sophie Strand", "December 3, 2026", "/images/remote/Strand_SEO.jpg"),
            ("five-hundred-words", "Five Hundred Words", "Marie Mutsuki Mockett", "May 21, 2026", "/images/remote/500_Words_SEO.jpg"),
        ],
        "paras": [
            "Down by the river, I sometimes think I can scent the moment when the tide reverses and the estuary pushes its salt answer up into the freshwater question. The air bristles. The wake of a passing motorboat cuts crisp Vs in the water. Salt in the air acts like salt in a soup: it sharpens everything, wakes the tongue of the world.",
            "The ocean refluxes into the river. Is it, then, still a river? Or is it a brackish finger, probing into the landscape, neither one thing nor the other? I squint, trying to mark the exact spot in the water where two opposed currents wind around each other. The surface is spangled with willow light, and the boundary refuses to hold still.",
            "I have been thinking about boundaries — about how firmly we believe in them, and how little the living world respects them. A cell, we are taught, is a walled room: an inside, an outside, organelles bolted to the floor, strict rules about what crosses the membrane. It is a tidy story. It is also, I suspect, a lonely one.",
            "What if the imagination could wander past the wall? What if I could open into what I want to call a supracellular state — not one cell, but the whole web at once? As a mycelial network under the forest floor, I would not be confined to a single node. I could travel the entire weave, carrying nourishment wherever it was needed, feeling the forest think through me.",
            "As a river, I would never be the same water twice. I would arrive and leave in the same gesture, borrowing the rain and returning it to the sea. As the blood of a monarch butterfly, I would ride wings thinner than paper across a continent, carrying in my small body the memory of a journey I never learned — a map written in chemistry, older than any road.",
            "None of these are escapes. They are rehearsals. The practice is simple: close your eyes, and let the self loosen its grip. Feel the edges go soft. Notice that you are not a sealed room but a current — that the air you breathe was recently inside a tree, that the water in your body has passed through oceans and clouds and other bodies before yours.",
            "This is not a metaphor. It is anatomy, seen from the outside in. The more-than-human world is not a backdrop to our lives. It is the substance of them. We are its weather and its water, its wandering and its return.",
            "The river keeps flowing whether or not I can name where it ends. The mycelium keeps trading sugar for minerals in the dark. The monarch keeps flying toward a forest it has never seen. To join them, even in imagination, is to remember something the cell forgot: that life was never meant to be lived alone behind a wall — that the truest state of a living thing is to be open, permeable, and part of everything.",
        ],
    },
    {
        "slug": "unraveling-ttw",
        "title": "Unraveling",
        "author": "Terry Tempest Williams",
        "date_iso": "2022-05-12T07:00:23",
        "date_text": "May 12, 2022",
        "dek": "To unravel is to come undone — and to reveal what was hidden all along. A walk, a dictionary, and a heron on the river.",
        "hero": "/images/unraveling-hero.jpg",
        "hero_w": 1200, "hero_h": 800,
        "caption": "Artwork by Studio Airport",
        "og": "/images/TTW_Thumb_Portrait.jpg",
        "bio": "Terry Tempest Williams is the author of numerous books, including the classic in environmental literature, <em>Refuge: An Unnatural History of Family and Place</em>; <em>Finding Beauty in a Broken World</em>; <em>The Hour of Land: A Personal Topography of America’s National Parks</em>; and <em>Erosion: Essays of Undoing</em>. Her latest book is <em>The Glorians: Visitations from the Holy Ordinary</em>. She is the recipient of a Lannan Literary Fellowship and a John Simon Guggenheim Fellowship, and is currently the Writer-in-Residence at Harvard Divinity School. Terry divides her time between Cambridge, Massachusetts, and Castle Valley, Utah.",
        "related": [
            ("the-thread-of-belonging", "The Thread of Belonging", "Dara McAnulty", "May 14, 2026", "/images/remote/Bridle_Chair_SEO.jpg"),
            ("in-defense-of-generations", "In Defense of Generation(s)", "Stephanie Krzywonos", "May 7, 2026", "/images/remote/In_defense_SEO.jpg"),
            ("new-life-for-the-ezo-spruce", "New Life for the Ezo Spruce", "Aya Kōda", "October 7, 2026", "/images/remote/EM-FB.jpg"),
        ],
        "paras": [
            "When a word will not sit still for me, I have three habits. I look it up. I ask someone whose judgment I trust, and I listen. And I go for a walk. The dictionary gives me the shape of the thing; a trusted voice gives me its weight; the walk gives me somewhere for it to land.",
            "Unravel, the dictionary says: to undo what has been twisted, knitted, or woven. To untangle, to disentangle, to unwind, to unknot. And then, further down the list, a word I did not expect: reveal. To unravel is to reveal what has been hidden. I read that twice. The undoing is also an uncovering.",
            "I asked my father about it. He is eighty-seven now, weathering a pandemic at home with his partner and a borrowed dog, watching the world come undone on the television and then turning it off to watch the light change on the wall instead. He said that in his experience, things rarely fall apart all at once. They loosen first. A thread here, a stitch there. You notice the loosening long before you notice the hole.",
            "An hour later, my friend Brooke and I went for a walk. We found a small pioneer cemetery on a bluff above the Dolores River, its graves adorned with plastic red and blue roses, bright against the pale grass. Below us, a great blue heron stood fishing the shallows, utterly unhurried. She was not unraveling. She was simply herself — patient, precise, wholly inside the moment. I envied her that.",
            "What is unraveling, I wonder, if not the world’s way of telling the truth? A sweater unraveled gives back its yarn. A story unraveled gives back what it was hiding. The undoing feels like loss, and some of it is loss — but some of it is also exposure, the hidden thing finally allowed into the light.",
            "We are living through a great unraveling now — of weather, of institutions, of the certainties we stitched ourselves into. It is frightening, and it is also clarifying. The question is not how to stop the threads from loosening. They have already loosened. The question is what the unraveling reveals, and what we will make from the yarn once it is in our hands.",
            "On the walk home, the heron lifted off the river and flew downstream, slow wings over slow water. Nothing about her had come undone. She was whole precisely because she had never pretended to be sewn together. Perhaps that is the lesson: to be unraveled is not to be broken. It is to be shown — thread by thread — what we are actually made of.",
        ],
    },
]

def esc(s):
    return html.escape(s, quote=False)

def build(a):
    t = TPL
    # header title
    t = t.replace("Five Hundred Words | by Marie Mutsuki Mockett",
                  f"{a['title']} | by {a['author']}")
    # essay titles
    t = re.sub(r'(<div class="c-essay-titles__title">)[^<]*(</div>)',
               r'\g<1>' + esc(a["title"]) + r'\g<2>', t)
    t = re.sub(r'(<p class="c-essay-titles__author">)by [^<]*(</p>)',
               r'\g<1>by ' + esc(a["author"]) + r'\g<2>', t)
    # hero image: replace src/srcset/width/height in the essay-header figure img
    def hero_repl(m):
        tag = m.group(0)
        tag = re.sub(r'width="\d+"', f'width="{a["hero_w"]}"', tag)
        tag = re.sub(r'height="\d+"', f'height="{a["hero_h"]}"', tag)
        tag = re.sub(r'src="[^"]*"', f'src="{a["hero"]}"', tag, count=1)
        tag = re.sub(r'\s+srcset="[^"]*"', '', tag)
        return tag
    t = re.sub(r'<img[^>]*class=" lazyloaded"[^>]*>', hero_repl, t, count=1)
    # hero caption
    t = re.sub(r'(<div class="c-img-caption__figure-description"><p>)[^<]*(</p>)',
               r'\g<1>' + esc(a["caption"]) + r'\g<2>', t, count=1)
    # remove the audio play button (no narration for the rewritten pieces)
    t = re.sub(r'\s*<button class="c-play-button c-play-button--essay".*?</button>', '', t,
               count=1, flags=re.S)
    # bio
    t = re.sub(r'(<div class="c-story-contributor__bio">\s*<p>).*?(</p>)',
               r'\g<1>' + a["bio"] + r'\g<2>', t, count=1, flags=re.S)
    # pubdate
    t = re.sub(r'(<time class="c-pubdate"[^>]*datetime=")[^"]*("[^>]*>)[^<]*(</time>)',
               r'\g<1>' + a["date_iso"] + r'\g<2>' + a["date_text"] + r'\g<3>', t, count=1)
    # standfirst
    t = re.sub(r'(<div class="essay-standfirst[^"]*">\s*<p>).*?(</p>)',
               r'\g<1>' + esc(a["dek"]) + r'\g<2>', t, count=1, flags=re.S)
    # body sections: replace every m-default-text / m-poem section with fresh ones
    sections = []
    for i in range(0, len(a["paras"]), 3):
        chunk = a["paras"][i:i + 3]
        inner = "".join(f"\n\t\t\t\t\t<p>{esc(p)}</p>" for p in chunk)
        sections.append(
            '\t\t    <section class="m-default-text m-essay-block m-essay-block--variable">'
            + inner + "\n\t\t    </section>")
    new_body = "\n".join(sections)
    t = re.sub(r'<section class="m-(?:default-text|poem) m-essay-block m-essay-block--variable">.*?</section>',
               lambda m: "", t, flags=re.S)
    # insert new body right after the standfirst block closes
    anchor = re.search(r'(<div class="m-essay-block m-essay-block--standfirst.*?</div>\s*</div>)', t, re.S)
    assert anchor, "standfirst anchor not found"
    t = t[:anchor.end()] + "\n" + new_body + t[anchor.end():]
    # related carousel: replace slides
    slides = []
    for slug, title, author, date_text, thumb in a["related"]:
        slides.append(f'''<article class="c-related-story-carousel__slide swiper-slide">
                                     <div class="c-story-card" data-story-card>
        <figure class="c-thumbnail " data-thumbnail >
     <div class="c-img-video "             >
    <img loading="lazy" width="640" height="896" src="{thumb}" class="c-img-video__image lazyloaded" alt="" decoding="async" /></div>
           <span class="t-category t-category--glass t-category--absolute" data-story-overview="essay">Essay</span>
        </figure>
       <div class="c-story-info">
                                <h3 class="t-title">
                        <a href="/essay/{slug}"  class="c-story-card__link" data-story-card-link>
                            {esc(title)}
                       </a>
                    </h3>
                                             <p class="t-author">
                        by {esc(author)}
                   </p>
                                         <div class="c-story-info__meta">
                    <time class="t-date">
                        {esc(date_text)}
                   </time>
                                    </div>
                     </div>
    </div>
                             </article>''')
    new_carousel = "\n".join(slides)
    t = re.sub(r'(<div class="swiper-wrapper">).*?(</div>\s*</div>\s*</section>)',
               lambda m: m.group(1) + "\n" + new_carousel + "\n" + m.group(2),
               t, count=1, flags=re.S)
    # share links: email + copy-link point at the new article
    from urllib.parse import quote
    mailto = ("mailto:?&subject=" + quote(f"Acid Magazine: {a['title']}")
              + "&body=" + quote(f"{a['title']}\nby {a['author']}\n\n{a['dek']}\n\nhttps://acidemagazine.com/essay/{a['slug']}/"))
    t = re.sub(r'href="mailto:\?&subject=[^"]*"', f'href="{mailto}"', t)
    t = t.replace('data-copy-to-clipboard="https://acidemagazine.com/essay/five-hundred-words/"',
                  f'data-copy-to-clipboard="https://acidemagazine.com/essay/{a["slug"]}/"')
    return t

for a in ARTICLES:
    out = build(a)
    path = f"{BASE}/src/content/{a['slug']}.html"
    open(path, "w", encoding="utf-8").write(out)
    print("wrote", path, len(out), "bytes;",
          "remote refs left:", out.count("/app/uploads"),
          "| body paras:", len(a["paras"]), "words:", sum(len(p.split()) for p in a["paras"]))
