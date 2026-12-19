# Maps on cluster (fast) 0.7.3: live zoom, pan and resolution

Install together with the map service **waze-on-cluster 0.16.8** (the Store does this for you).

### What's new
A **Cluster map view** section in the app:

![Cluster map view settings (illustration)](https://raw.githubusercontent.com/str8spir/fast-maps-cluster/main/docs/fast/settings-cluster-map-view.png)

| Control | Range | Takes effect |
|---|---|---|
| Zoom | 100-400 %, steps of 25 % | At once, no restart |
| Pan left / right | 0-100 % (while zoomed) | At once |
| Pan up / down | 0-100 % (while zoomed) | At once |
| Reset zoom and pan | back to 100 %, centred | At once |
| Resolution | Sharp 1088x480 (Robert's) · Balanced 988x436 · Smooth 888x392 (default) | After a head unit restart |

Zoom and pan use the cluster's own layer scaling (cluster-render `sx`/`sy` and pivot), so they send **no extra data** over the cluster link and the frame rate stays the same. Zooming enlarges the phone's picture, so it gets softer the further you zoom.

![Zoom 100 % compared to 200 % panned down (illustration)](https://raw.githubusercontent.com/str8spir/fast-maps-cluster/main/docs/fast/zoom-pan.png)

### Why
Sorin asked for a closer map on the small centre area, a way to keep the car arrow in view when zoomed, and a choice between Robert's sharpest picture and this fork's smoothest one, with a middle ground.

![The three resolutions on a synthetic test map](https://raw.githubusercontent.com/str8spir/fast-maps-cluster/main/docs/fast/resolution-compare.png)

![Bytes and frames per second for each resolution (calculated)](https://raw.githubusercontent.com/str8spir/fast-maps-cluster/main/docs/fast/fps-by-resolution.png)

### Update
Store → Installed → update **Maps on cluster (fast)**, then restart the head unit.

### Tested
Full waze-on-cluster test suite, app page/control tests, release tests and GitHub CI pass. **Not yet tested on a car.** The new rows are English only.

### Credits
Built on Robert Nisipeanu's [Maps on cluster](https://github.com/robertnisipeanu/idrive-apps) (GPL-3.0-or-later); the zoom uses his cluster-render's layer scaling. Changes by [str8spir](https://github.com/str8spir), written with Claude Code (Claude Opus 5.5).

---
**Install / update:** MGU Store, source `str8spir/fast-maps-cluster`, channel **Releases**. All our apps: [fast-maps-cluster](https://github.com/str8spir/fast-maps-cluster) · [cluster-plus-tuned](https://github.com/str8spir/cluster-plus-tuned) · [start-stop-off](https://github.com/str8spir/start-stop-off)
