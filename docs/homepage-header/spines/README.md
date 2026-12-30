# Spines-on-a-shelf exploration

A variant of the homepage header (see the main [README](../README.md) and [mockup](../mockup.html)) that opens on a **shelf of book spines** instead of a stack of covers. Everything after the landing slide is the same as the main mockup. This is an exploration, not a spec.

- **Source:** [`spines.html`](./spines.html), built from the main mockup. Script section **S** (and **S0**) holds everything new. Run `python3 docs/homepage-header/spines/build-spines.py [covers-folder]` to get a viewable copy.
- **Landing slide:** "Featured cookbooks" (no date), set at the foot of the header on tablet and desktop. The featured books stand side by side with their spines showing, different thicknesses and heights, **on the bottom edge of the header** (there is no shelf: that edge is the floor). They are as big as the header's height and width allow, and on tablet and desktop may cover the last 70px of the title. Choosing a spine pulls that book off the edge: it turns to face you and slides to the centre, and the rest slide away still showing their spines. **Every book on the shelf is a book in the carousel.**
- **The books are the six currently featured in the CMS plus four more with design commentary (_Code Noir_, _Cool Pasta_, _Kapusta_, _Bubala_, chosen for a spread of cover colours)** (titles, authors, page counts, design commentary and covers read through its MCP endpoint). Spine thickness comes from the page count; spine height is a small hand-set variation, since the CMS has no height. Covers are not committed: pass a folder of `1.jpg … 10.jpg` (1–6 in the CMS featured order, 7–10 the extra four in the order above) to `build-spines.py`, or get flat colour covers.
- **Typeface and weight are guessed per book** (`spine: { font, weight, round, upper }`): Allo (sans, [joshpuckett/allo](https://github.com/joshpuckett/allo), SIL OFL, subset to Latin with its weight and roundness axes kept) or Fraunces (serif). Both are variable: any weight 100–900, and Allo also takes a roundness from 0 (sharp) to 100 (round), set per book as `round`. These were picked by eye from each cover; in the app a vision model would suggest them at upload.
- **Publisher marks are dummies** (`logos/mark-*.jpg`), standing in for the real logos until SVG versions are available.
- **The shelf is the 3D books turned 90°.** The landing slide is the same carousel as before with the stack positions (`stack-1…5`) restyled as shelf positions, so the pull-out is just the existing slide transition.

## What is guessed, and how

A spine needs a colour, lettering, and a publisher mark. Only some of that can be worked out by code:

| Part                 | How                                                                                                                                                                                                                                                                                                                     |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Background colour    | **Automatic.** The commonest colour round the cover's edges (the left edge counts double, as it's the edge the spine is bound to).                                                                                                                                                                                      |
| Lettering colour     | **Automatic.** The strongest-contrast, most colourful colour in the top quarter of the cover (where titles sit) that isn't the background. Falls back to a light or dark neutral if nothing has enough contrast. Author and publisher mark use this colour, or the cover's accent colour if the lettering is too faint. |
| Typeface             | **Hand-picked here** (`feature.spine`): sans or serif, capitals or not. Code can't identify a cover's lettering. In the app this is one small field on the book, filled in by a vision model at upload time or chosen by an editor, and editable in the CMS.                                                            |
| Layout               | Always the same: title and author set vertically, top to bottom, with the mark at the foot. Deliberately plain.                                                                                                                                                                                                         |
| Publisher mark       | The publisher's uploaded logo, turned into a one-colour stencil (`stencilLogo`): whatever differs from the logo's background becomes ink in the lettering colour, so opaque JPEGs and PNGs both work. The marks in this mockup are invented placeholders. Best done once at upload time, stored as a white PNG.         |
| Thickness and height | **Made up per book** (`tm`, `sv`). There's no page count or measured height today; a page-count field would give true thickness.                                                                                                                                                                                        |

The colour guess ran on all five covers in the mockup and looked right on each, but five covers is a small sample: check it against a wider set before trusting it. The dev panel's "How each spine was guessed" readout shows what was picked, and "Spine design → Plain" shows the baseline (book colour, white title) for comparison.

## Not done

- Real publisher logos and a real page count / height per book.
- A phone check on a real device (only tested in Chromium at desktop, tablet and phone widths).
- Spines for books with no cover (the placeholder books here get a generated one; a real fallback would be needed).
