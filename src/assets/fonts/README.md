# Fonts

The site uses [Allo](https://github.com/joshpuckett/allo) 1.2.5 (SIL Open Font
License, see `OFL.txt`), with its roundness axis set to 0 for square stroke ends.

- `src/assets/fonts/*.ttf` render the link preview images
- `public/fonts/*.woff2` are used by the website and by emails, which need a
  stable URL, so don't rename or remove them

Allo only ships fixed fonts with rounded ends, so these were generated from its
`fonts/variable/AlloVariable.ttf` with
[fontTools](https://github.com/fonttools/fonttools) and then renamed:

```sh
fonttools varLib.instancer AlloVariable.ttf opsz=14 ROND=0 wght=400 -o AlloSharp-Regular.ttf
fonttools varLib.instancer AlloVariable.ttf opsz=14 ROND=0 wght=600 -o AlloSharp-SemiBold.ttf
fonttools ttLib.woff2 compress AlloSharp-Regular.ttf
fonttools ttLib.woff2 compress AlloSharp-SemiBold.ttf
```

SemiBold is loaded in the 500 weight slot because Allo's Medium is too light for
our labels and names.
