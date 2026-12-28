"""Brumeforge cloud marks, "Plans" system. Grid 32, live area 2..30, gap 2.
Every mark is a list of path strings, front mass last. Run: python3 marks.py"""
from math import sqrt, hypot
import os

G = 2  # the mist: the only gap allowed between two masses


def n(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")


def dome(cx, base, r):
    return f"M{n(cx-r)} {n(base)}a{n(r)} {n(r)} 0 0 1 {n(2*r)} 0Z"


def slab(x, y, w, h):
    return f"M{n(x)} {n(y)}h{n(w)}v{n(h)}h{n(-w)}Z"


def grain(cx, cy, r=2):
    return f"M{n(cx-r)} {n(cy)}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0Z"


def meet(c1, r1, c2, r2):
    """Both intersections of two circles, left one first."""
    (x1, y1), (x2, y2) = c1, c2
    d = hypot(x2-x1, y2-y1)
    a = (r1*r1-r2*r2+d*d)/(2*d)
    h = sqrt(r1*r1-a*a)
    mx, my = x1+a*(x2-x1)/d, y1+a*(y2-y1)/d
    return sorted([(mx+h*(y2-y1)/d, my-h*(x2-x1)/d), (mx-h*(y2-y1)/d, my+h*(x2-x1)/d)])


def roll(cx, base, r=8, step=6):
    """Dome standing behind an equal dome placed one step lower left."""
    front = (cx-step, base+step)
    x, y = min(meet(front, r+G, (cx, base), r))
    d = sqrt((r+G)**2-step*step)
    return (f"M{n(x)} {n(y)}A{r} {r} 0 0 1 {cx+r} {base}H{n(front[0]+d)}"
            f"A{r+G} {r+G} 0 0 0 {n(x)} {n(y)}Z")


def cap(cx, half, base, top, dome_base, r):
    """Cap resting one gap above a dome of radius r."""
    h = base-top
    R = (half*half+h*h)/(2*h)
    d = sqrt((r+G)**2-(dome_base-base)**2)
    return (f"M{cx-half} {base}A{n(R)} {n(R)} 0 0 1 {cx+half} {base}H{n(cx+d)}"
            f"A{r+G} {r+G} 0 0 0 {n(cx-d)} {base}Z")


def lens_r(a, b):
    return (a*a+b*b)/(2*b)


def slices(cx, cy, r, rows):
    out = []
    for y0, y1, shift in rows:
        a, b = (sqrt(max(0, r*r-(y-cy)**2)) for y in (y0, y1))
        c = cx+shift
        out.append(f"M{n(c-a)} {y0}H{n(c+a)}A{r} {r} 0 0 1 {n(c+b)} {y1}"
                   f"H{n(c-b)}A{r} {r} 0 0 1 {n(c-a)} {y0}Z")
    return out


def halo_and_filament():
    tail, tip = (2, 24), (29.6, 8)
    w, h = tip[0]-tail[0], tail[1]-tip[1]
    mx, my = (tail[0]+tip[0])/2, (tail[1]+tip[1])/2
    half = hypot(w, h)/2
    nx, ny = -h/hypot(w, h), -w/hypot(w, h)

    def centre(r):
        d = sqrt(r*r-half*half)
        return mx+nx*d, my+ny*d
    r_in, r_out = 22, 17
    c = centre(r_in)
    ring, R, r = (14, 14), 12, 9
    (ax, ay), (bx, by) = meet(ring, R, c, r_in-G)
    (dx, dy), (ex, ey) = meet(ring, r, c, r_in-G)
    k = r_in-G
    ringp = (f"M{n(ax)} {n(ay)}A{R} {R} 0 1 1 {n(bx)} {n(by)}A{k} {k} 0 0 1 {n(ex)} {n(ey)}"
             f"A{r} {r} 0 1 0 {n(dx)} {n(dy)}A{k} {k} 0 0 1 {n(ax)} {n(ay)}Z")
    fil = f"M{tail[0]} {tail[1]}A{r_in} {r_in} 0 0 0 {tip[0]} {tip[1]}A{r_out} {r_out} 0 0 1 {tail[0]} {tail[1]}Z"
    return [ringp, fil]


def lenses():
    # two equal lenses, 24 x 10, the back one shifted 4 right and 9 up
    r = lens_r(12, 5)
    k = r+G
    (lx, ly), (rx, ry) = meet((18, 16-r), r, (14, 15+r), k)
    back = (f"M6 11A{n(r)} {n(r)} 0 0 1 30 11A{n(r)} {n(r)} 0 0 1 {n(rx)} {n(ry)}"
            f"A{n(k)} {n(k)} 0 0 0 {n(lx)} {n(ly)}A{n(r)} {n(r)} 0 0 1 6 11Z")
    return [back, f"M2 20A{n(r)} {n(r)} 0 0 1 26 20A{n(r)} {n(r)} 0 0 1 2 20Z"]


def rain():
    # four streaks leaning 4 over 12, slits exactly one gap wide across the slant
    slit = G*hypot(4, 12)/12
    w = (24-3*slit)/4
    d = "M2 16V12a8 8 0 0 1 8-8H22a8 8 0 0 1 8 8V16L26 28"
    for i in range(4):
        left = 26-w-i*(w+slit)
        d += f"H{n(left)}L{n(left+4)} 16" + (f"H{n(left+4-slit)}L{n(left-slit)} 28" if i < 3 else "Z")
    return [d]


MARKS = {
    "cirrus": ["M2 17C10 15 16 11 16 7A3.5 3.5 0 0 0 13 4C18 3 22 6 20 10.5C18 15 10 18 2 17Z",
               "M8 28C17 26 25 21 25 16A3.6 3.6 0 0 0 21.6 12.4C27 11.4 31 15 29 20C27 26 17 30 8 28Z"],
    "cirrocumulus": [grain(x+6-2*i, 6+6*i) for i in range(4) for x in (4, 10, 16, 22)],
    "cirrostratus": halo_and_filament(),
    "altocumulus": [dome(x, b, 5) for b, xs in ((10, (13, 25)), (18, (7, 19)), (26, (13, 25))) for x in xs],
    "altostratus": slices(16, 15, 11, [(4, 8, -3), (10, 14, 3), (16, 20, -3), (22, 26, 3)]),
    "nimbostratus": rain(),
    "stratocumulus": [roll(22, 14), roll(16, 20), dome(10, 26, 8)],
    "stratus": ["M2 18V14a6 6 0 0 1 6-6H18a6 6 0 0 1 6 6H16A10 10 0 0 0 8 18Z",
                "M8 24a8 8 0 0 1 8-8H22a8 8 0 0 1 8 8Z"],
    "cumulus": ["M2 26V16a10 10 0 0 1 20 0a10 10 0 0 0-10 10Z", dome(22, 26, 8)],
    "cumulonimbus": ["M2 4H30V6A8 8 0 0 0 22 14V17.61A12 12 0 0 0 10 17.61V14A8 8 0 0 0 2 6Z", dome(16, 28, 10)],
    "pileus": [cap(16, 13, 16, 6, 28, 12), dome(16, 28, 12)],
    "lenticularis": lenses(),
    "brumeforge": ["M2 4H30V8A6 6 0 0 0 24 14V16H12V14A10 10 0 0 0 2 4Z", slab(8, 18, 20, 4), slab(2, 24, 20, 2)],
    "brumeforge-b": ["M5 2H13a6 6 0 0 1 6 6H5Z", "M5 10H17a10 10 0 0 1 0 20H5Z"],
}
NAMES = {k: k.capitalize() for k in MARKS} | {"brumeforge-b": "Brumeforge"}


def paths(key):
    return f'<path d="{"".join(MARKS[key])}"/>'


def write_all(root):
    for d in ("svg", "favicon", "app-icon"):
        os.makedirs(f"{root}/{d}", exist_ok=True)
    for k in MARKS:
        a11y = f'xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{NAMES[k]}"'
        open(f"{root}/svg/{k}.svg", "w").write(
            f'<svg {a11y} viewBox="0 0 32 32" fill="currentColor">{paths(k)}</svg>\n')
        open(f"{root}/favicon/{k}.svg", "w").write(
            f'<svg {a11y} viewBox="0 0 32 32"><style>path{{fill:#18262c}}@media (prefers-color-scheme:dark)'
            f'{{path{{fill:#fff}}}}</style>{paths(k)}</svg>\n')
        open(f"{root}/app-icon/{k}.svg", "w").write(
            f'<svg {a11y} viewBox="0 0 512 512"><path fill="#18262c" d="M0 0h512v512H0Z"/>'
            f'<g fill="#fff" transform="translate(96 96) scale(10)">{paths(k)}</g></svg>\n')


if __name__ == "__main__":
    write_all(os.path.dirname(os.path.abspath(__file__)))
