# Spines-on-a-shelf exploration

A variant of the homepage header (see the main [README](../README.md) and [mockup](../mockup.html)) that opens on a **shelf of book spines** instead of a stack of covers. Everything after the landing slide is the same as the main mockup. This is an exploration, not a spec.

- **Source:** [`spines.html`](./spines.html), built from the main mockup. Script section **S** (and **S0**) holds everything new. Run `python3 docs/homepage-header/spines/build-spines.py [covers-folder]` to get a viewable copy.
- **Landing slide:** "Featured cookbooks" (no date), set at the foot of the header on tablet and desktop. The featured books stand side by side with their spines showing, different thicknesses and heights, **on the bottom edge of the header** (there is no shelf: that edge is the floor). They are as big as the header's height and width allow, and on tablet and desktop may cover the last 70px of the title. Choosing a spine pulls that book off the edge: it turns to face you and slides to the centre, and the rest slide away still showing their spines. **Every book on the shelf is a book in the carousel.**
- **Placeholder books.** Only five covers were supplied, so five of the ten books (invented titles, marked "placeholder" in the dev panel) have a plain generated cover, drawn on a canvas from a title, an author and two colours, so they can be opened like the rest. Replace them with real books and nothing else changes.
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
