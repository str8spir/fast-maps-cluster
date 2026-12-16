# fast-maps-cluster

**Maps on cluster (fast)**: the CarPlay or Android Auto map on the instrument
cluster of a BMW with iDrive 7, tuned to move more smoothly. It's a modified
copy of Robert Nisipeanu's
[robertnisipeanu/idrive-apps](https://github.com/robertnisipeanu/idrive-apps)
(GPL-3.0-or-later), taken at upstream commit `4709af7` (waze-on-cluster 0.16.7,
Maps on cluster 0.7.2). Nearly all of the code is Robert's.

## In the car

Maps on cluster (fast) with Google Maps over Android Auto on a BMW X5 xDrive45e (G05), 2026-12-16, with
[Cluster+ (tuned)](https://github.com/str8spir/cluster-plus-tuned) gauges around the map:

**This look is a combination of three apps**, all from str8spir's Store sources:

1. **[Maps on cluster (fast)](https://github.com/str8spir/fast-maps-cluster)**: the CarPlay / Android Auto map on the cluster, tuned to move more smoothly (a fork of robertnisipeanu's Maps on cluster).
2. **[Cluster+ (tuned)](https://github.com/str8spir/cluster-plus-tuned)**: the hybrid gauges along the map's cutout (power, brake force, oil, xDrive rear / front, ...), with BMW's own widgets left alone (a fork of chyiz's Cluster+).
3. **[HUD ramp (hybrid)](https://github.com/str8spir/cluster-plus-tuned/tree/main/apps/hud_ramp)**: the ramp gauge and the next turn on the head-up display (same repo as Cluster+, its own app).

![The map on the cluster of an X5 45e](docs/fast/photos/car-full-2026-12-16.jpg)

![Closer: the map, Google Maps' turn card and the arrival bar](docs/fast/photos/car-mid-2026-12-16.jpg)

## Why

The head unit sends the map to the cluster (KOMBI) over a link that carries
about 5,500 KB/s before the cluster starts to flicker (Robert's own
measurements, `cluster-render.conf`). One exact 1088x480 map frame is about
783 KB, so while the map pans in a turn and every part of it changes, it
gets only about 7 frames a second. That's the stutter.

## What changed

Two defaults in `native/waze-on-cluster/waze-on-cluster.conf` (and `src/keys.cpp`):

| Setting | Robert's | Here | Effect |
|---|---|---|---|
| `tex_size` | `1088x480` | `888x392` | The head unit's GPU shrinks the phone's picture to 888x392 and the cluster stretches it back over the 1088x480 map area: about two thirds of the bytes a frame. |
| `always_packed` | `0` | `1` | Every update goes as 4x4 colour blocks (Robert's packed format): about a third of the bytes. |

Worst case, a panning map, at 5,500 KB/s:

| | Bytes a frame | Frames a second |
|---|---|---|
| 1088x480 exact (upstream) | 783 KB | ~7 |
| 1088x480 packed | ~261 KB | ~21 |
| 888x392 exact | 522 KB | ~10 |
| **888x392 packed (this fork)** | **~174 KB** | **30 (the cap)** |

The cost is a slightly softer picture: in a preview from Android Auto's
cluster stream, the turn card, street names, ETA bar and route arrow stay
readable, and only the smallest building labels go soft. A still map was
already at 30 fps and is unchanged.

### Cluster map view (Maps on cluster (fast) 0.7.3 and later)

A section in the app with:

- **Zoom** (100-400 %) and **Pan left / right**, **Pan up / down** sliders.
  They change the map on the cluster at once, with no restart: the cluster
  scales the map layer itself (cluster-render's `sx`, `sy` and pivot), so
  nothing more is sent over the link. Zooming in enlarges the picture the
  phone sends, so it gets softer the further in you go.
- **Reset zoom and pan**.
- **Resolution**: Sharp 1088x480 (Robert's), Balanced 988x436 (about 82 % of
  the bytes) or Smooth 888x392 (about 67 %, the default). It takes effect
  after the head unit restarts.

Also changed, so it can sit beside Robert's repository:

- The app's id is `str8spir_maps_cluster` and its titles say "(fast)".
- The catalog publishes only the app and `waze-on-cluster`. `cluster-render`
  (the shared cluster renderer every cluster app uses) is built against here
  but always installed from Robert's source.
- Release-history tests fetch Robert's release tags from his repository.

## Status

Tested: the full `waze-on-cluster` test suite and the release tests, and a
visual preview from Google's Android Auto Desktop Head Unit 2.1 cluster
screen. **Not yet tested on a car.** The frame rates above are calculated,
not measured.

## Install

1. In the MGU Store, uninstall Robert's **Maps on cluster** app and its
   **Maps on cluster** tool (`waze-on-cluster`). Keep his **Cluster renderer**.
2. Add the source `str8spir/fast-maps-cluster` (Releases). It's private, so sign
   in to GitHub in the Store and install the mgu-store GitHub App on this repo.
3. Install **Maps on cluster (fast)** and restart the head unit when asked.

To go back: uninstall the (fast) app and tool, then install Robert's again.
The same two settings can also be tried on Robert's version by hand, over
SSH (`always_packed = 1` in `/var/opt/waze-on-cluster/features.conf`).

## Credits

- **Robert Nisipeanu** ([robertnisipeanu](https://github.com/robertnisipeanu)):
  Maps on cluster, waze-on-cluster, cluster-render, the packed-block format
  and the upload budget this fork tunes, and the
  [mgu Store](https://github.com/robertnisipeanu/mgu-store). All of the hard
  work is his.
- **adivro-hub** ([adivro-hub/maps-cluster](https://github.com/adivro-hub/maps-cluster)):
  the pattern for a renamed copy that keeps Robert's cluster-render.
- **cauliflowermossgrape** ([idrive7-8-ssh-root](https://github.com/cauliflowermossgrape/idrive7-8-ssh-root)):
  root access, without which none of this runs.
- Google's Android Auto Desktop Head Unit, used for the preview bench.
- Changes by Sorin ([str8spir](https://github.com/str8spir)), written with
  Claude Code (Claude Opus 5.5).

---

# idrive-apps

Apps for the iDrive 7 head unit of a BMW, installed from the
[mgu Store](https://github.com/robertnisipeanu/mgu-store).

## Maps on cluster

Shows your phone's navigation map on the instrument cluster: CarPlay (Waze,
Apple Maps or Google Maps) or Android Auto (Google Maps). It can also show it
on the head-up display (experimental).

![The map on the cluster](docs/hud/cluster-map.jpg)

**Install:** in the Store, install **Maps on cluster** from the
`robertnisipeanu/idrive-apps` source (add the source if your Store doesn't
list it). Restart the head unit when the Store asks, and
in the car's settings set **Instrument cluster > Central display area** to
**Map view**. On a
supported car the map turns on by itself; you don't need to press anything
in the app.

Settings, what to do if the map doesn't show, and how to send logs:
[Maps on cluster](apps/str8spir_maps_cluster/README.md).

### On the head-up display

Choose **HUD (experimental)** or **Cluster and HUD (experimental)** in the
app's **Show on**. You can set the map's size and position on the HUD. At
night the map's background is black, so only the roads, route and labels
show. Photos from a 2021 X5 xDrive45e (G05); street names blurred.

![The HUD map while driving](docs/hud/hud-on-the-road.jpg)

*The HUD map while driving. (The panel at the bottom right, battery power
and temperatures, is a separate app.)*

| Waze's grey-blue night background on the HUD | The background made black, which the HUD shows as nothing |
|---|---|
| ![Before](docs/hud/hud-before-black-background.jpg) | ![After](docs/hud/hud-night.jpg) |

## For developers

| Path | |
|---|---|
| [`native/cluster-render`](native/cluster-render) | the cluster renderer: one service that draws every app's layers on the instrument cluster and the HUD, on iDrive 7 and iDrive 8 |
| [`native/waze-on-cluster`](native/waze-on-cluster) | the CarPlay map (Waze, Apple Maps or Google Maps), or Android Auto's, on the instrument cluster, drawn through cluster-render |
| [`apps/str8spir_maps_cluster`](apps/str8spir_maps_cluster) | the iDrive app for it: where the map shows, the patches' status and buttons, Logs |
| [`release`](release) | builds and publishes the Store catalog |
| `tools` | `oap_pack.js`, `oap_link.js`: pack the app |

Installing the app installs what it requires first: `mgu-deploy` from
mgu-store, then `cluster-render` and `waze-on-cluster` from here. The
`waze-on-cluster` install hook writes the CarPlay patch, and the Android Auto
patch on a car that supports it; one head-unit start activates them. The
Store removes them in the reverse order: the app, then the tool, then the
renderer.

### Build

```sh
make -C native/cluster-render test test-x86 target    # host tests; the unit's toolchain and binary (Docker)
make -C native/waze-on-cluster test test-x86 target
node apps/str8spir_maps_cluster/tools/test_control.js
node apps/str8spir_maps_cluster/tools/test_page.js
node apps/str8spir_maps_cluster/tools/test_i18n.js
node release/test/release_test.js
node release/release.js check                         # reproducible artifacts
```

Each folder's README has the details; [`release/README.md`](release/README.md)
covers versions, the catalog and publishing. Before opening a pull request,
read [`CONTRIBUTING.md`](CONTRIBUTING.md): the release sets versions.

### License

GPL-3.0-or-later ([`LICENSE`](LICENSE)), unless a file's SPDX header says
otherwise. What apps compile in or copy from cluster-render, its `include/`,
`client/`, `kit/`, `js/cluster_render_client.js` and `PROTOCOL.md`, is
MPL-2.0 ([`LICENSES/MPL-2.0.txt`](LICENSES/MPL-2.0.txt)). Third-party files
keep their own licenses: the RAMSES and vsomeip interfaces in cluster-render
(MPL-2.0), the Intel Media SDK headers in waze-on-cluster (MIT), the turn
card's Roboto glyphs in waze-on-cluster (Apache-2.0,
[`native/waze-on-cluster/LICENSES/Apache-2.0.txt`](native/waze-on-cluster/LICENSES/Apache-2.0.txt),
installed with the tool), Project Nayuki's QR code generator in
str8spir_maps_cluster (MIT).
