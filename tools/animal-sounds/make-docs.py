"""Generate the CREDITS.md rows and the audition page from sounds.tsv + the licence data fetch.py saved.
  python3 -I tools/animal-sounds/make-docs.py <scratch-dir> <out-dir>
Writes <out-dir>/listen.html (the audition page; goes to docs/spikes/animal-sounds/) and <out-dir>/credits-rows.md
(the table rows pasted into CREDITS.md). Judgement notes (what is doubtful and why) are kept here next to the data."""
import html, json, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SCR, OUTDIR = sys.argv[1], sys.argv[2]
meta = json.load(open(os.path.join(SCR, 'meta.json'), encoding='utf-8'))
lang = json.load(open(os.path.join(ROOT, 'lang', 'hu.json'), encoding='utf-8'))

AUTHOR = {  # where Commons has no usable author field, or a messy one
    'dolphin': 'Felix Blume (Freesound 161691)', 'horse': 'Hü', 'crow': 'Oona Räisänen (Mysid)',
    'woodpecker': 'Lawrence Shove, British Library Board', 'wolf': 'US Fish and Wildlife Service', 'whale': 'NOAA',
    'walrus': 'USGS Alaska Science Center (Anthony Fischbach)', 'elephant': 'தகவலுழவன் (Info-farmer)', 'bear': 'NPS & MSU Acoustic Atlas / Jennifer Jerrett',
}
LICENSE_OVERRIDE = {
    'walrus': 'Public domain (US federal work, USGS)', 'bear': 'Public domain (US federal work, NPS)',
    'wolf': 'Public domain (US federal work, USFWS)', 'whale': 'Public domain (US federal work, NOAA)',
}
PAGE_OVERRIDE = {'walrus': 'https://www.usgs.gov/media/audio/walruses-hauled-out-northwest-coast-alaska'}
# the 5 the user asked to audition, plus clips the build found doubtful or worth a check
FLAG = {
    'turkey': 'user audition: wild turkey, nervous calls (not a gobble); a quiet source of short bursts, so the clip is quiet',
    'elephant': 'user audition: Asian elephant, only 1.5 s',
    'tiger': 'user audition: a growl, not a chuff; recorded in a cage with reverb',
    'hippo': 'user audition: cut from a compilation of four animals; which part is the hippo was guessed from the gaps, LOW confidence',
    'monkey': 'user audition: woolly monkey alarm call',
    'goose': 'doubtful: very quiet night recording, raised by +31 dB, so noise may be audible',
    'owl': 'doubtful: tawny owl with traffic noise behind it',
    'stork': 'doubtful: bill clattering with ambient noise, may sound like a rattle',
    'heron': 'doubtful: night flight call, raised by +15 dB, noise may be audible',
    'hedgehog': 'doubtful: huffing and hissing (threat sounds), not a "snuffle"; steady, no single call',
    'boar': 'doubtful: growls rather than grunts',
    'penguin': 'doubtful: a noisy colony with wind and many birds',
    'zebra': 'doubtful: "sound effects" upload, said to be a blend of hippo and donkey',
    'fox': 'check: the gentle barking pick, not the scream (the scream is scary for small children)',
    'whale': 'check: sped-up blue whale call (approved), may sound like a squeak',
    'wolf': 'check: a howl chorus, steady',
    'bear': 'check: grizzly roars, levelled quiet but still a roar',
    'woodpecker': 'check: 1960s tape, may be hissy; drumming bursts',
}

def clean(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip().replace(' .', '.').replace('( ', '(').replace(' )', ')')

rows = []
for line in open(os.path.join(ROOT, 'tools', 'animal-sounds', 'sounds.tsv'), encoding='utf-8'):
    if line.startswith('#') or not line.strip():
        continue
    f = line.rstrip('\n').split('\t')
    aid, st, en = f[0], float(f[2]), float(f[3])
    m = meta[aid]
    name = re.sub(r'^Ez (a|az) ', '', lang['an.animal.' + aid]).rstrip('.')
    lic = LICENSE_OVERRIDE.get(aid) or (m['license'] if m['license'] != 'Public domain' else 'Public domain (author release)')
    rows.append(dict(id=aid, hu=name, page=PAGE_OVERRIDE.get(aid, m['page']), author=AUTHOR.get(aid) or clean(m['artist']),
                     lic=lic, len=en - st, st=st, en=en,
                     size=os.path.getsize(os.path.join(ROOT, 'assets', 'animals', 'sound', aid + '.m4a'))))

with open(os.path.join(OUTDIR, 'credits-rows.md'), 'w', encoding='utf-8') as o:
    o.write('| File | Source | Author | License | Changes |\n|---|---|---|---|---|\n')
    for r in rows:
        o.write(f"| `assets/animals/sound/{r['id']}.m4a` | {r['page']} | {r['author']} | {r['lic']} | "
                f"trimmed ({r['st']:.2f}-{r['en']:.2f} s of the source), faded, level-normalised, converted to AAC mono |\n")

def tr(r):
    flag = FLAG.get(r['id'])
    mark = '<span class="w">&#9888;</span>' if flag else ''
    return (f'<tr{" class=flag" if flag else ""}><td class=n>{mark}</td><td><b>{html.escape(r["hu"])}</b><br><small>{r["id"]}</small></td>'
            f'<td><audio controls preload="none" src="../../../assets/animals/sound/{r["id"]}.m4a"></audio><br><small>{r["len"]:.1f} s, {r["size"] // 1024} KB</small></td>'
            f'<td><a href="{html.escape(r["page"])}">source page</a><br><small>{html.escape(r["author"])}</small></td>'
            f'<td>{html.escape(r["lic"])}</td><td><small>{html.escape(flag) if flag else ""}</small></td></tr>')

page = f'''<!DOCTYPE html>
<html lang="hu"><head><meta charset="utf-8"><title>Animal sounds: audition</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
body{{font:16px/1.4 system-ui,sans-serif;margin:24px;max-width:1200px;color:#222}}
table{{border-collapse:collapse;width:100%}} td,th{{border-bottom:1px solid #ddd;padding:6px 10px;text-align:left;vertical-align:top}}
tr.flag{{background:#fff6dd}} .w{{color:#b26a00;font-size:20px}} td.n{{width:24px}} small{{color:#666}}
</style></head><body>
<h1>Animal sounds: audition ({len(rows)} clips)</h1>
<p>Serve the repo (<code>python3 -m http.server 8000</code>) and open <code>http://localhost:8000/docs/spikes/animal-sounds/listen.html</code>.
Every clip is levelled to the same quiet loudness. Rows marked with the warning sign are the ones to listen to carefully: the five
you asked to audition (turkey, elephant, tiger, hippo, monkey) and the clips the build found doubtful or worth a check (reason in the last column).
Nobody has listened to these clips yet. Tell me which to drop.</p>
<table><tr><th></th><th>Animal</th><th>Clip</th><th>Source</th><th>Licence</th><th>Note</th></tr>
{chr(10).join(tr(r) for r in rows)}
</table></body></html>
'''
open(os.path.join(OUTDIR, 'listen.html'), 'w', encoding='utf-8').write(page)
print(len(rows), 'rows;', sum(1 for r in rows if r['id'] in FLAG), 'flagged')
