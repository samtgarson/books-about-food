#!/usr/bin/env python3
"""Build a viewable copy of the spines-on-a-shelf exploration (spines.html).

spines.html has placeholders for the Graphik font, the typefaces used on the spines, ten cover
images and four placeholder publisher marks. This fills them in and writes one standalone page.

Usage:
    python3 docs/homepage-header/spines/build-spines.py                 # flat placeholder covers
    python3 docs/homepage-header/spines/build-spines.py path/to/covers  # real covers: 1.jpg … 10.jpg
    python3 docs/homepage-header/spines/build-spines.py --out /tmp/shelf.html

Spine colours are guessed from the cover images, so with the flat placeholder covers every spine is
just its cover colour and the lettering falls back to a light or dark neutral; use real covers.
"""
import argparse
import base64
import json
import pathlib
import urllib.parse

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parent.parent.parent
FONTS = REPO / 'src' / 'assets' / 'fonts'

# Cover ratios and colours of the six featured books read from the CMS (the covers themselves are not kept in the repo)
PLACEHOLDER_COVERS = [
    (800, 1242, '#f4ecdb'),
    (800, 1227, '#e4e3d8'),
    (800, 1197, '#e8431f'),
    (800, 1063, '#3a5d8f'),
    (800, 1047, '#ece6c6'),
    (800, 976, '#f79a35'),
    (800, 988, '#020202'),
    (800, 1007, '#313195'),
    (800, 1087, '#f2c5c5'),
    (800, 1096, '#0d644a'),
]


def b64(path: pathlib.Path) -> str:
    return base64.b64encode(path.read_bytes()).decode()


def placeholder_cover(width: int, height: int, colour: str) -> str:
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
        f'viewBox="0 0 {width} {height}"><rect width="100%" height="100%" fill="{colour}"/></svg>'
    )
    return 'data:image/svg+xml,' + urllib.parse.quote(svg)


def fonts_css() -> str:
    faces = []
    for f in json.loads((HERE / 'fonts' / 'fonts.json').read_text()):
        faces.append(
            "@font-face { font-family: '%s'; font-style: normal; font-weight: 100 900; font-display: block; "
            "src: url(data:font/woff2;base64,%s) format('woff2'); unicode-range: %s; }"
            % (f['family'], b64(HERE / 'fonts' / f['file']), f['range'])
        )
    return '\n'.join(faces)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('covers', nargs='?', help='folder containing 1.jpg … 10.jpg')
    parser.add_argument('--out', default=str(HERE / 'spines.built.html'))
    args = parser.parse_args()

    html = (HERE / 'spines.html').read_text()
    html = html.replace('__GRAPHIK_REGULAR__', b64(FONTS / 'Graphik-Regular-Trial.otf'))
    html = html.replace('__GRAPHIK_MEDIUM__', b64(FONTS / 'Graphik-Medium-Trial.otf'))
    html = html.replace('__FONTS_CSS__', fonts_css())
    for i in range(1, 5):
        html = html.replace(f'__LOGO_{i}__', b64(HERE / 'logos' / f'mark-{i}.jpg'))

    covers = pathlib.Path(args.covers) if args.covers else None
    for i, (width, height, colour) in enumerate(PLACEHOLDER_COVERS, start=1):
        token = f'data:image/jpeg;base64,__COVER_{i}__'
        image = covers / f'{i}.jpg' if covers else None
        if image and image.exists():
            html = html.replace(token, 'data:image/jpeg;base64,' + b64(image))
        else:
            html = html.replace(token, placeholder_cover(width, height, colour))

    pathlib.Path(args.out).write_text(html)
    print(f'Wrote {args.out}')


if __name__ == '__main__':
    main()
