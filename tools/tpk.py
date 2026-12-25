# The .tpk pack: 'TPK1' | u32 header length | JSON {meta, arrays} | typed arrays, 8-aligned, optionally stored as byte planes (which gzip likes).
# src/loader.js reads it (readTpk). Everything is gzip; `--best` squeezes harder with zopfli.
import gzip, json, sys
import numpy as np

BEST = '--best' in sys.argv
TYPES = {'i8': np.int8, 'u8': np.uint8, 'i16': np.int16, 'u16': np.uint16, 'i32': np.int32, 'u32': np.uint32, 'f32': np.float32}


def gz(raw):
    if not BEST: return gzip.compress(raw, 9, mtime=0)
    import zopfli.gzip
    return zopfli.gzip.compress(raw, numiterations=12)


def tpk(meta, arrays):  # arrays: (name, values, type)
    head, blobs, off = [], [], 0
    for name, a, t in arrays:
        a = np.asarray(a); lo, hi = (np.iinfo(TYPES[t]).min, np.iinfo(TYPES[t]).max) if t != 'f32' else (-np.inf, np.inf)
        assert not a.size or (a.min() >= lo and a.max() <= hi), f'{name} does not fit {t}: {a.min()}..{a.max()}'
        a = np.ascontiguousarray(a.astype(TYPES[t])); b = a.tobytes(); sh = a.itemsize > 1
        if sh: b = np.frombuffer(b, np.uint8).reshape(-1, a.itemsize).T.tobytes()
        head.append({'name': name, 'type': t, 'n': int(a.size), 'off': off, 'shuffle': sh}); pad = (-len(b)) % 8; blobs.append(b + b'\0' * pad); off += len(b) + pad
    h = json.dumps({'meta': meta, 'arrays': head}, separators=(',', ':')).encode(); h += b' ' * ((-(8 + len(h))) % 8)
    return b'TPK1' + np.uint32(len(h)).tobytes() + h + b''.join(blobs)
