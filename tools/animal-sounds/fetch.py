"""Download the sources of tools/animal-sounds/sounds.tsv into a scratch folder OUTSIDE the repo and decode them to
16-bit mono WAV (afconvert). Writes <scratch>/meta.json with the licence data Commons reports, for checking against CREDITS.md.
Usage: python3 -I tools/animal-sounds/fetch.py <scratch-dir> [id ...]
Downloaded files are untrusted data: only decoded by afconvert, never executed."""
import json, os, subprocess, sys, urllib.parse, urllib.request

API = 'https://commons.wikimedia.org/w/api.php'
UA = {'User-Agent': 'play-and-learn-asset-fetch/1.0 (hobby educational project)'}

def get(url, binary=False, tries=8):
    import time
    for attempt in range(tries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=120) as r:
                data = r.read()
            break
        except urllib.error.HTTPError as e:
            if e.code != 429 or attempt == tries - 1: raise
            time.sleep(30 * (attempt + 1))
    time.sleep(1.5)  # be polite to the Commons servers
    return data if binary else json.loads(data)

def commons_info(title):
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'prop': 'videoinfo', 'viprop': 'url|derivatives|extmetadata',
                                'titles': 'File:' + title})
    pages = get(API + '?' + q)['query']['pages']
    page = next(iter(pages.values()))
    vi = page['videoinfo'][0]
    md = vi['extmetadata']
    strip = lambda k: md.get(k, {}).get('value', '')
    mp3 = next((d['src'] for d in vi.get('derivatives', []) if d.get('type', '').startswith('audio/mpeg')), None)
    return {'page': vi['descriptionurl'], 'url': vi['url'].split('?')[0], 'mp3': mp3,
            'artist': strip('Artist'), 'license': strip('LicenseShortName'), 'credit': strip('Credit')}

def main():
    scratch = sys.argv[1]; only = set(sys.argv[2:])
    os.makedirs(scratch, exist_ok=True)
    meta_path = os.path.join(scratch, 'meta.json')
    meta = json.load(open(meta_path)) if os.path.exists(meta_path) else {}
    here = os.path.dirname(os.path.abspath(__file__))
    for line in open(os.path.join(here, 'sounds.tsv'), encoding='utf-8'):
        if line.startswith('#') or not line.strip(): continue
        f = line.rstrip('\n').split('\t')
        aid, src = f[0], f[1]
        if only and aid not in only: continue
        if src.startswith('https://') and 'wikimedia.org' not in src.split('/')[2] and not src.startswith('https://commons.'):
            info = {'page': src, 'url': src, 'mp3': None, 'artist': '', 'license': 'see tsv', 'credit': ''}
            dl = src
        else:
            info = commons_info(src)
            ext = src.rsplit('.', 1)[-1].lower()
            # afconvert reads wav/flac/mp3 but not ogg: use Commons' own mp3 transcode of the same file for ogg/oga
            dl = info['url'] if ext in ('wav', 'flac', 'mp3') else info['mp3']
            if not dl: print('NO DECODABLE SOURCE', aid); continue
        ext = dl.rsplit('.', 1)[-1].lower()
        raw = os.path.join(scratch, f'{aid}.src.{ext}')
        if not os.path.exists(raw):
            try:
                data = get(dl, True, 3)
            except urllib.error.HTTPError:
                if not info.get('mp3'): raise
                # large originals can be throttled by the Commons upload host: use Commons' own mp3 transcode of the same file
                dl = info['mp3']; ext = 'mp3'
                raw = os.path.join(scratch, f'{aid}.src.{ext}')
                data = get(dl, True)
            open(raw + '.part', 'wb').write(data); os.replace(raw + '.part', raw)
        wav = os.path.join(scratch, f'{aid}.wav')
        subprocess.run(['afconvert', '-f', 'WAVE', '-d', 'LEI16', '-c', '1', raw, wav], check=True)
        info['downloaded'] = dl
        meta[aid] = info
        print(aid, info['license'], os.path.getsize(raw), flush=True)
        json.dump(meta, open(meta_path, 'w'), ensure_ascii=False, indent=1)
    json.dump(meta, open(meta_path, 'w'), ensure_ascii=False, indent=1)

main()
