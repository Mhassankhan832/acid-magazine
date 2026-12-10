#!/usr/bin/env python3
"""Home grid: point the Fire card at the local route and add the 3 other new
essays as cards 3/4/5 of the Read group (they stack like the existing cards;
the group JS cycles them on hover)."""
import re

P = "/home/hatch/workspace/Websites/magma-lovable-v2/src/content/home.html"
t = open(P, encoding="utf-8").read()

# 1. Fire card -> local route (already local since the Acid rebrand)
assert 'href="/essay/the-fire-last-time"' in t

NEW = [
    ("Alive in the Skin of a River\u2019s Flow", "Susan Murphy Roshi",
     "/essay/alive-in-the-skin-of-a-rivers-flow",
     "/images/rar/Alive_Skin_River_THIUMB_portrait.jpg", 857, 1200,
     "The old season words of haiku were written for a world that arrived on time. What happens to the poem when the seasons themselves begin to slip?"),
    ("Supracellular", "Sophie Strand",
     "/essay/supracellular",
     "/images/rar/Supracellular_Thumb_portrait.jpg", 857, 1200,
     "A meditation on letting the imagination wander past the walls of the self \u2014 into river, into mycelium, into the blood of a butterfly."),
    ("Unraveling", "Terry Tempest Williams",
     "/essay/unraveling-ttw",
     "/images/TTW_Thumb_Portrait.jpg", 800, 1067,
     "To unravel is to come undone \u2014 and to reveal what was hidden all along. A walk, a dictionary, and a heron on the river."),
]

# isolate the Read group (group--1 ... group--2)
g1 = t.find("m-selected-stories__group--1")
g2 = t.find("m-selected-stories__group--2")
assert g1 > 0 and g2 > g1
group = t[g1:g2]

# 2. add metas (after data-group-meta="2" block, before the closing of the metas div)
meta_tpl = '''                                                                                            <div class="m-selected-stories__group-story-meta" data-group-meta="{i}">
                                                                            <div class="m-selected-stories__group-story-title">
                                            {title}
                                        </div>
                                                                                                                <div class="m-selected-stories__group-story-author">
                                            by {author}
                                                                                    </div>
                                                                    </div>
'''
metas = "".join(meta_tpl.format(i=3 + k, title=n[0], author=n[1]) for k, n in enumerate(NEW))
anchor_meta = group.rfind('</div>\n                                                    </div>\n\n                                                    <h3 class="m-selected-stories__group-label">')
assert anchor_meta > 0, "meta anchor"
group = group[:anchor_meta] + metas + group[anchor_meta:]

# 3. add standfirsts (after data-group-standfirst="2" block)
sf_tpl = '''                                                                                            <div data-group-standfirst="{i}">
                                                                            <p>{dek}</p>

                                                                    </div>
'''
sfs = "".join(sf_tpl.format(i=3 + k, dek=n[6]) for k, n in enumerate(NEW))
anchor_sf = group.rfind('</div>\n                                                    </div>\n                    </div>')
assert anchor_sf > 0, "standfirst anchor"
group = group[:anchor_sf] + sfs + group[anchor_sf:]

# 4. add cards (after card 2, before the close of group-stories div)
card_tpl = '''                                                    <div class="c-selected-story-card"
    data-selected-story-card="{i}"
>

    <div class="c-selected-story-card__media">
                                                        <span class="c-selected-story-card__category" data-story-overview="essay">Essay</span>
                                        <figure class="c-selected-story-card__thumbnail
                                            "
            data-thumbnail
            >
                
<div class="c-img-video "
            >
    <img loading="lazy" width="{w}" height="{h}" src="{thumb}" class="c-img-video__image lazyloaded" alt="" srcset="{thumb} 107w, {thumb} 214w, {thumb} {w}w" sizes="100vw" decoding="async" /></div>            </figure>
            </div>

    <div class="c-selected-story-card__text">
                    <h4 class="c-selected-story-card__title">
                <a
                    href="{href}"
                                        class="c-selected-story-card__link"
                    data-link
                >
                    {title}
                </a>
            </h4>

                            <div class="c-selected-story-card__author" data-author>
                    by {author}
                                    </div>
                        </div>

</div>'''
cards = "".join(card_tpl.format(i=3 + k, title=n[0], author=n[1], href=n[2],
                                thumb=n[3], w=n[4], h=n[5]) for k, n in enumerate(NEW))
# the cards end right before "                                            </div>\n\n                </div>\n            </div>" (group-stories close)
anchor_card = group.rfind("</div>                                            </div>")
assert anchor_card > 0, "card anchor"
group = group[:anchor_card] + cards + group[anchor_card:]

t = t[:g1] + group + t[g2:]
open(P, "w", encoding="utf-8").write(t)
print("home grid updated")
print("cards now:", len(re.findall(r'data-selected-story-card="(\d+)"', t)))
print("metas in group1:", len(re.findall(r'data-group-meta="(\d+)"', t[:t.find('m-selected-stories__group--2')])))
