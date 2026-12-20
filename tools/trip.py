#!/usr/bin/env python3
"""Trip packs: one encrypted file (AES-256-GCM, key by PBKDF2-SHA256) holding trip.json plus private files.

  trip.py new <slug>                      copy template/ to docs/<slug>/ and print a fresh code
  trip.py unpack <file.enc> <code> <dir>  decrypt into <dir>/ (trip.json + photos, documents)
  trip.py pack <dir> <code> <file.enc>    check the plan, encrypt, refresh sw.js next to <file.enc>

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

def check(d):
    """The rules a machine can enforce. Errors stop the pack; warnings are for the agent to resolve or explain."""
    err, warn, places, today = [], [], d.get('places', {}), datetime.date.today().isoformat()
    week = (datetime.date.fromisoformat(d['trip']['from']) - datetime.timedelta(days=7)).isoformat()
    for day in d['days']:
        last = None
        for s in day['stops']:
            where = f"{day['date']} {s.get('t')} {s.get('title') or s.get('place')}"
            a, b = mins(s.get('t')), mins(s.get('end'))
            if a is None: err.append(f'{where}: time must be HH:MM')
            if last is not None and a is not None and a - last > 45: warn.append(f'{where}: {a - last} idle minutes before this stop')
            last = b   # no end time, no check
            if 'place' in s and s['place'] not in places: err.append(f'{where}: unknown place id')
    for pid, p in places.items():
        v = p.get('verified', {})
        if not (v.get('on') and v.get('src')): err.append(f'{pid}: not verified. Unverified places are not allowed, scheduled or not')
        elif week <= today <= d['trip']['to'] and v['on'] < week: warn.append(f'{pid}: last verified {v["on"]}, verify again (departure is within 7 days)')
        if not p.get('coords'): warn.append(f'{pid}: no coords, it will be missing from the route map')
        if not (p.get('links') or p.get('book', {}).get('url')): warn.append(f'{pid}: no link of its own (official site or map page)')
        if not p.get('viral'): warn.append(f'{pid}: no video link. Use a less popular video when no popular reel exists')
    for w in warn: print('warning:', w)
    for e in err: print('ERROR:', e)
    if err: sys.exit(1)

def pack(src, code, enc):
    tj, data, blobs, body = os.path.join(src, 'trip.json'), {}, {}, b''
    if os.path.exists(tj):
        data = json.load(open(tj, encoding='utf-8'))
        if 'days' in data: check(data)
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
