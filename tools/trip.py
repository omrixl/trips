#!/usr/bin/env python3
"""Trip packs: one encrypted file (AES-256-GCM, key by PBKDF2-SHA256) holding trip.json plus private files.

  trip.py new <slug>                      copy template/ to docs/<slug>/ and print a fresh code
  trip.py unpack <file.enc> <code> <dir>  decrypt into <dir>/ (trip.json + photos, documents)
  trip.py pack <dir> <code> <file.enc> [--draft]
                                          check the plan, encrypt, refresh sw.js next to <file.enc>, print the summary.
                                          --draft: work in progress; the ready checks (photos, videos, dishes, design) only warn

Unpack only into work/ (git-ignored). Plain trip data never goes into git. Needs: pip install cryptography
"""
import sys, os, re, json, struct, base64, hashlib, secrets, shutil, mimetypes, datetime
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ITER = 250000
key = lambda code, salt, it: hashlib.pbkdf2_hmac('sha256', code.strip().encode(), salt, it, 32)
mins = lambda t: int(t[:2]) * 60 + int(t[3:]) if re.fullmatch(r'\d\d:\d\d', t or '') else None

def unpack(enc, code, out):
    b = open(enc, 'rb').read(); hl = struct.unpack('>I', b[:4])[0]; head = json.loads(b[4:4 + hl])
    pt = AESGCM(key(code, base64.b64decode(head['salt']), head['iter'])).decrypt(base64.b64decode(head['iv']), b[4 + hl:], None)
    jl = struct.unpack('>I', pt[:4])[0]; data = json.loads(pt[4:4 + jl])
    for name, (off, ln, _) in data.pop('blobs', {}).items():
        path = os.path.join(out, os.path.normpath('/' + name).lstrip('/'))   # never write outside <dir>
        os.makedirs(os.path.dirname(path), exist_ok=True); open(path, 'wb').write(pt[4 + jl + off:4 + jl + off + ln])
    if data:
        os.makedirs(out, exist_ok=True); json.dump(data, open(os.path.join(out, 'trip.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('unpacked to', out)

FOOD = {'מסעדה', 'קפה'}
LIMIT = {'family': 120}   # minutes of driving a day before a warning; the first and last day get 60 more for the way there and back
TRAVEL = re.compile(r'^נסיעה')
WELL, SHOP = {'ספא'}, {'קניות'}
LONG = 120   # minutes: a shopping or market stop this long counts as a real block (planning 6.14)
NEAR = 30    # km from the stay (or the trip center): farther than this on the last full day is out of town (planning 6.15)

def km(a, b):
    import math
    (la1, lo1), (la2, lo2) = [(math.radians(x), math.radians(y)) for x, y in (a, b)]
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 12742 * math.asin(math.sqrt(h))

def length(s):
    a, b = mins(s.get('t')), mins(s.get('end'))
    return None if a is None or b is None else (b - a) % 1440

def drive(s):
    """Minutes of travel into this stop: the stop's `min`, else the first number of minutes in `route`."""
    if isinstance(s.get('min'), (int, float)): return int(s['min'])
    m = re.search(r'(\d+)\s*(?:דק|min)', s.get('route') or '')
    return int(m.group(1)) if m else 0

def check(d, app=None, draft=False):
    """The rules a machine can enforce. Errors stop the pack. Ready errors stop a full pack and are warnings in a draft.
    Warnings are for the agent to resolve or explain. Returns the summary the agent sends the user (technical 5.1)."""
    err, ready, warn, places, today = [], [], [], d.get('places', {}), datetime.date.today().isoformat()
    t = d['trip']; week = (datetime.date.fromisoformat(t['from']) - datetime.timedelta(days=7)).isoformat()
    soon = week <= today <= t['to']
    sched, drives = set(), []
    for i, day in enumerate(d['days']):
        last, total = None, 0
        for s in day['stops']:
            where = f"{day['date']} {s.get('t')} {s.get('title') or s.get('place')}"
            a, b = mins(s.get('t')), mins(s.get('end'))
            if a is None: err.append(f'{where}: time must be HH:MM')
            if last is not None and a is not None and a - last > 45: warn.append(f'{where}: {a - last} idle minutes before this stop')
            last = b   # no end time, no check
            if 'place' in s and s['place'] not in places: err.append(f'{where}: unknown place id')
            if s.get('place'): sched.add(s['place'])
            for o in s.get('options', []):
                if o not in places: err.append(f'{where}: unknown place id {o} in options')
            if len(s.get('options', [])) > 2: warn.append(f'{where}: {len(s["options"])} alternatives. Choose: one backup, two at most (planning 6.6)')
            if not s.get('place') and TRAVEL.match(s.get('title') or ''): warn.append(f'{where}: travel is not a stop. Put mode and minutes in the next stop\'s route (planning 6.3)')
            if soon and s.get('tag') == 'צריך להזמין': warn.append(f'{where}: still not booked a week before departure. Book it or switch to its backup (planning 8.7)')
            total += drive(s)
        drives.append((day['date'], total))
        cap = LIMIT.get(t.get('profile'))
        if cap and total > cap + (60 if i in (0, len(d['days']) - 1) else 0): warn.append(f"{day['date']}: about {total} minutes of driving, above the family limit (planning 6.10)")
    for pid, p in places.items():
        v = p.get('verified', {})
        if not (v.get('on') and v.get('src')): err.append(f'{pid}: not verified. Unverified places are not allowed, scheduled or not')
        elif soon and v['on'] < week: warn.append(f'{pid}: last verified {v["on"]}, verify again (departure is within 7 days)')
        if not p.get('coords'): (err if pid in sched else warn).append(f'{pid}: no coords, it will be missing from the route map')
        if not p.get('photo'): ready.append(f'{pid}: no photo (technical 2.3)')
        if not (p.get('links') or p.get('book', {}).get('url')): ready.append(f'{pid}: no link of its own, official site or map page (planning 2.3)')
        if not p.get('viral') and not p.get('viral_none'): ready.append(f'{pid}: no video. Use a less popular one, or set viral_none to what you searched (planning 3.1.8)')
        if p.get('kind') in FOOD and not p.get('dishes'): ready.append(f'{pid}: serves food but has no dishes (planning 3.2)')
    balance(d, warn)
    per = 8 if t.get('profile') == 'family' else 12
    if len(places) > per * len(d['days']): warn.append(f"{len(places)} places for {len(d['days'])} days, above about {per} a day. Keep the list short and the plan decided (planning 3)")
    if app:
        for f, mark in (('app.js', 'Starter UI'), ('style.css', 'STARTER THEME')):
            path = os.path.join(app, f)
            if os.path.exists(path) and mark in open(path, encoding='utf-8').read(): ready.append(f'{f}: still the starter look. Design this trip (technical 6)')
    for w in warn + (ready if draft else []): print('warning:', w)
    for e in err + ([] if draft else ready): print('ERROR:', e)
    if err or (ready and not draft): sys.exit(1)
    n = len(places); has = lambda k: sum(1 for p in places.values() if p.get(k))
    food = [p for p in places.values() if p.get('kind') in FOOD]
    return '\n'.join([
        'סיכום לפני מסירה' + (' (טיוטה, עוד לא מוכן למסירה)' if draft else ''),
        f'מקומות: {n}, מתוכם {len(sched)} בתוכנית',
        f'תמונות: {has("photo")}/{n} · סרטונים: {has("viral")}/{n} · מנות חובה: {sum(1 for p in food if p.get("dishes"))}/{len(food)}',
        'נהיגה: ' + ' · '.join(f'{x[8:10]}.{x[5:7]} {m} דק׳' for x, m in drives),
        f'עוד לא הוזמן: {sum(1 for day in d["days"] for s in day["stops"] if s.get("tag") == "צריך להזמין")} · משימות פתוחות: {len(d.get("tasks", []))}',
        f'אזהרות: {len(warn) + (len(ready) if draft else 0)}'])

def balance(d, warn):
    """The schedule checks of planning 6.14 and 6.15: one wellness day, real shopping time, a last full day close by."""
    places, days, t = d.get('places', {}), d['days'], d['trip']
    kind = lambda s: places.get(s.get('place'), {}).get('kind')
    well = [day['date'] for day in days if any(kind(s) in WELL for s in day['stops'])]
    if len(well) > 1: warn.append(f"wellness on {len(well)} days ({', '.join(well)}). One combined session unless the user asked for more (planning 6.14)")
    shop = 'קניות' in (t.get('opening', {}).get('reason') or []) or any(kind(s) in SHOP for day in days for s in day['stops'])
    if shop and len(days) >= 3:
        blocks = [i for i, day in enumerate(days) for s in day['stops'] if kind(s) in SHOP and (length(s) or 0) >= LONG]
        if len(blocks) < 2: warn.append(f'{len(blocks)} long shopping or market blocks (at least {LONG} minutes). Give at least two (planning 6.14)')
        elif max(blocks) < len(days) // 2: warn.append('no long shopping or market block in the second half of the trip, so there is no going back to what they saw (planning 6.14)')
    if len(days) >= 3:
        last = days[-2]; homes = [x['coords'] for x in d.get('stays', []) if x.get('coords')] or ([t['center']] if t.get('center') else [])
        far = [places[s['place']]['name'] for s in last['stops'] if s.get('place') in places and places[s['place']].get('coords') and homes
               and min(km(places[s['place']]['coords'], h) for h in homes) > NEAR]
        if far: warn.append(f"{last['date']}: the last full day goes out of town ({', '.join(far)}). Keep it in or near the city and move the outing earlier (planning 6.15)")

def pack(src, code, enc, *flags):
    tj, data, blobs, body, summary = os.path.join(src, 'trip.json'), {}, {}, b'', ''
    if os.path.exists(tj):
        data = json.load(open(tj, encoding='utf-8'))
        if 'days' in data: summary = check(data, os.path.dirname(os.path.abspath(enc)), '--draft' in flags)
    for root, _, files in sorted(os.walk(src)):
        for f in sorted(files):
            path = os.path.join(root, f); name = os.path.relpath(path, src).replace(os.sep, '/')
            if name == 'trip.json' or f.startswith('.'): continue
            raw = open(path, 'rb').read()
            blobs[name] = [len(body), len(raw), mimetypes.guess_type(f)[0] or 'application/octet-stream']; body += raw
    data['blobs'] = blobs
    j = json.dumps(data, ensure_ascii=False, separators=(',', ':')).encode()
    salt, iv = secrets.token_bytes(16), secrets.token_bytes(12)
    head = json.dumps({'v': 1, 'salt': base64.b64encode(salt).decode(), 'iv': base64.b64encode(iv).decode(), 'iter': ITER}).encode()
    ct = AESGCM(key(code, salt, ITER)).encrypt(iv, struct.pack('>I', len(j)) + j + body, None)
    open(enc, 'wb').write(struct.pack('>I', len(head)) + head + ct)
    print(f'packed {enc}: {len(ct) // 1024 + 1} KB, {len(blobs)} files')
    if summary: print(summary)
    app = os.path.dirname(os.path.abspath(enc)); sw = os.path.join(app, 'sw.js')
    if os.path.exists(sw):   # the offline file list and its version follow the folder, so every publish reaches the phone
        files = sorted(os.path.relpath(os.path.join(r, f), app).replace(os.sep, '/') for r, _, fs in os.walk(app) for f in fs if f != 'sw.js' and not f.startswith('.'))
        ver = hashlib.sha256(b''.join(open(os.path.join(app, f), 'rb').read() for f in files)).hexdigest()[:10]
        text = re.sub(r'^const V=.*$', f"const V='{ver}',FILES={json.dumps(['./'] + files)};", open(sw, encoding='utf-8').read(), count=1, flags=re.M)
        open(sw, 'w', encoding='utf-8').write(text)

def new(slug):
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); dst = os.path.join(root, 'docs', slug)
    shutil.copytree(os.path.join(root, 'template'), dst, ignore=shutil.ignore_patterns('trip.example.json'))
    code = ''.join(secrets.choice('abcdefghjkmnpqrstuvwxyz23456789') for _ in range(12))
    print(f'created docs/{slug}/\ncode: {code}\nlink: https://<owner>.github.io/trips/{slug}/#k={code}\nGive the code to the user now. It is stored nowhere else.')

if __name__ == '__main__':
    cmd = {'new': new, 'unpack': unpack, 'pack': pack}.get(sys.argv[1] if len(sys.argv) > 1 else '')
    try: cmd(*sys.argv[2:])
    except TypeError: sys.exit(__doc__)
    except Exception as e: sys.exit('wrong code or damaged file' if type(e).__name__ == 'InvalidTag' else f'{type(e).__name__}: {e}')
