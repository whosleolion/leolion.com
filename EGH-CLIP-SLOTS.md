# Eden Goes Home: video clip slots

Status (Dec 14): Lena says the recording of the first festival night is on its way, and she will talk with Sonja and Megan about which songs to cut. Nothing is cut yet. The "Performance video" card on `src/building/edengoeshome/index.html` (section `#media`) still says "Coming soon" and is ready to fill.

## Slots

| Slot | What goes in it | Notes |
|---|---|---|
| 1 | Opening number / first full-cast moment | Best thumbnail candidate; also usable as `og:video` |
| 2 | "Putting on a Show" (Eden's early song, per the About page) | Lena's origin song for the show |
| 3 | A Granny and family scene or song | Quiet, emotional contrast |
| 4 | An ensemble or ballad number | Pick with Sonja and Megan |
| 5 | Bows / curtain call (optional) | Matches the bows photo above it |

Final song choices come from Lena, Sonja and Megan. Rename slots 2 to 4 once they pick.

## Cut and file specs

- 30 to 60 seconds each, 16:9, H.264 MP4, around 720p, under 8 MB per clip (Neocities limits).
- Name files `images/show/clip-1-<song>.mp4`, with a poster frame `clip-1-<song>.webp`.
- Faces uncropped; no letterboxing crop.

## How to fill a slot

Replace the "Coming soon." paragraph in the Performance video card with:

```html
<video controls preload="none" poster="images/show/clip-1-song.webp" width="640" height="360">
  <source src="images/show/clip-1-song.mp4" type="video/mp4">
</video>
<p class="small">Song title, performers. Describe what the clip shows for screen readers.</p>
```

One `<video>` per clip, inside the same card or as extra `.card` blocks in `.cards.media`. Add captions or a text description for each clip. Pushing the files to `master` under `src/building/edengoeshome/` redeploys the site.
