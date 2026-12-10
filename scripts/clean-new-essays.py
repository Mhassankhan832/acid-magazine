import re, os
files = ['the-fire-last-time','alive-in-the-skin-of-a-rivers-flow','supracellular','unraveling-ttw']
for slug in files:
    p = f'src/content/{slug}.html'
    t = open(p, encoding='utf-8').read()
    before = len(t)
    # 1. Remove leftover template m-epigraph sections (Akoya + ancestors)
    t, n1 = re.subn(r'<section class="m-epigraph[^>]*>.*?</section>\s*', '', t, flags=re.S)
    # 2. Remove the Basho endnote block (and the whole endnotes wrapper if now empty)
    t, n2 = re.subn(r'<div class="c-endnotes__endnote[^>]*>.*?Matsuo Bash.*?</div>', '', t, flags=re.S)
    t, n3 = re.subn(r'<div class="c-endnotes">\s*</div>', '', t, flags=re.S)
    open(p, 'w', encoding='utf-8').write(t)
    print(slug, 'bytes', before, '->', len(t), 'epigraph removed:', n1, 'endnote removed:', n2, 'empty wrapper removed:', n3)
    # verify
    bad = re.findall(r'Akoya|Matsuo Bash|Man.y.sh.|Mockett|saijiki', t)
    print('   remaining template refs:', sorted(set(bad)))
