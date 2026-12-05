"""Genereert de app-iconen zonder dependencies."""
import struct, zlib

BG = (16, 18, 24)
COLORS = [(229, 56, 59), (18, 153, 90), (75, 46, 168)]

def png(path, size, scale):
    rows = bytearray()
    for y in range(size):
        rows.append(0)
        for x in range(size):
            u = ((x + .5) / size - .5) / scale + .5
            v = ((y + .5) / size - .5) / scale + .5
            c = BG
            if .1 <= u <= .9 and .18 <= v <= .82:
                c = (247, 247, 249)
                for i, cx in enumerate((.27, .5, .73)):
                    if abs(u - cx) / .095 + abs(v - .5) / .22 <= 1:
                        c = COLORS[i]
            rows.extend(c)
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    with open(path, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0))
                + chunk(b'IDAT', zlib.compress(bytes(rows), 9)) + chunk(b'IEND', b''))

png('icons/icon-192.png', 192, 1)
png('icons/icon-512.png', 512, 1)
png('icons/maskable-512.png', 512, .75)
