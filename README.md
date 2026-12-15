# fast-maps-cluster

**Maps on cluster (fast)** puts the CarPlay or Android Auto map on the
instrument cluster of a BMW with iDrive 7, tuned so it moves more smoothly,
with live zoom, pan and a choice of sharpness. It's a modified copy of
Robert Nisipeanu's
[robertnisipeanu/idrive-apps](https://github.com/robertnisipeanu/idrive-apps)
(GPL-3.0-or-later), taken at upstream commit `4709af7` (waze-on-cluster 0.16.7,
Maps on cluster 0.7.2). Nearly all of the code is Robert's; see
[Credits](#credits).

![The map on the cluster, photo from Robert's repository](docs/hud/cluster-map.jpg)

*Photo: Robert Nisipeanu's Maps on cluster in a 2021 X5 45e (from his repository).*

- [Why this fork](#why-this-fork)
- [What's different](#whats-different)
- [Cluster map view: zoom, pan, resolution](#cluster-map-view-zoom-pan-resolution)
- [Install](#install) · [Update](#update) · [Go back to Robert's](#go-back-to-roberts)
- [Status and known limits](#status-and-known-limits)
- [Releases](#releases)
- [Credits](#credits)

## Why this fork

The head unit sends the map to the cluster (KOMBI) over a link that carries
about **5,500 KB/s** before the cluster starts to flicker. That number is
Robert's own measurement (`cluster-render.conf`): at 8,000 KB/s the cluster
flashed black, so it is not safe to raise.

One exact 1088x480 map frame (YUV 4:2:0) is about **783 KB**. When the map
pans in a turn, every part of the picture changes, so the link can only carry
about **7 frames a second**. That is the stutter you see in corners and
roundabouts. A still map was always smooth, because only changed 64x64 tiles
are sent.

This fork sends fewer bytes per frame, so the same link carries more frames.

![Bytes per frame and frames per second for each resolution](docs/fast/fps-by-resolution.png)

*Calculated from frame sizes and the 5,500 KB/s budget, not measured on a car.*

## What's different

| Setting | Robert's | This fork | Effect |
|---|---|---|---|
| `tex_size` | `1088x480` | `888x392` | The head unit's GPU shrinks the phone's picture, and the cluster stretches it back over the 1088x480 map area: about two thirds of the bytes. |
| `always_packed` | `0` | `1` | Every update is sent as 4x4 colour blocks (Robert's packed format): about a third of the bytes. |

Together that is about **174 KB** a frame, so a panning map reaches the
phone's **30 fps** cap instead of about 7.

**The cost** is a slightly softer picture. On a preview from Google's Android
Auto Desktop Head Unit (cluster stream), the turn card, street names, ETA bar
and route arrow stayed readable; only the smallest labels went soft. If you
prefer sharpness, pick **Sharp** or **Balanced** under Resolution.

![The three resolutions compared on a synthetic test map](docs/fast/resolution-compare.png)

*Synthetic test map (not a car photo), passed through each resolution and the
packed format, then stretched back to the 1088x480 map area.*

Also changed, so it can sit beside Robert's source in the Store:

- The app's id is `str8spir_maps_cluster` and its titles say "(fast)".
- The catalog publishes only the app and `waze-on-cluster`. `cluster-render`
  (the shared renderer every cluster app uses) always comes from Robert's
  source, so other cluster apps (Cluster+, Cluster Info, and so on) keep
  working with it.
- Release-history tests fetch Robert's release tags from his repository.

## Cluster map view: zoom, pan, resolution

Since **Maps on cluster (fast) 0.7.3** (map service 0.16.8), the app has a
**Cluster map view** section:

![Cluster map view settings (illustration)](docs/fast/settings-cluster-map-view.png)

*Illustration of the rows, not a screenshot from the car.*

| Control | Range | Takes effect |
|---|---|---|
| **Zoom** | 100-400 %, steps of 25 % | At once, no restart |
| **Pan left / right** | 0-100 %, steps of 10 % (only while zoomed) | At once |
| **Pan up / down** | 0-100 %, steps of 10 % (only while zoomed) | At once |
| **Reset zoom and pan** | back to 100 %, centred | At once |
| **Resolution** | Sharp 1088x480 (Robert's), Balanced 988x436, Smooth 888x392 (default) | After a head unit restart |

How it works: zoom and pan change the cluster map layer's own scale and pivot
point (cluster-render's `sx`, `sy`, `px`, `py`). The cluster does the
scaling itself, so **nothing extra is sent over the link** and the frame rate
doesn't change. Zooming enlarges the picture the phone sent, so the map gets
softer the further in you go. Pan picks the point that stays fixed while
zooming, for example 75 % up/down keeps your car arrow in view.

![Zoom 100 % compared to zoom 200 % panned down](docs/fast/zoom-pan.png)

*Illustration with the synthetic test map.*

The settings are saved on the head unit (`map_state` file) and are shared by
all driver profiles. Balanced is about 82 % of Sharp's bytes, Smooth about 67 %;
both are always packed in this fork.

## Install

1. In the MGU Store, uninstall Robert's **Maps on cluster** app and its
   **Maps on cluster** tool (`waze-on-cluster`). **Keep his Cluster renderer.**
2. Add the source **`str8spir/fast-maps-cluster`** with the channel
   **Releases**. The repository is public, so no GitHub sign-in is needed.
3. Install **Maps on cluster (fast)**. The Store installs the map service
   (`waze-on-cluster`, fast) with it.
4. Restart the head unit when the Store asks.
5. In the car's settings, set **Instrument cluster > Central display area**
   to **Map view**, connect your phone and start a route.

## Update

Open the Store, **Installed**, and update **Maps on cluster (fast)**. A
component updates only from the source that installed it, so keep this
source added. After an update that changes the map service, restart the head
unit.

## Go back to Robert's

Uninstall the (fast) app and its tool, then install **Maps on cluster** from
`robertnisipeanu/idrive-apps`. You can also try the speed settings on
Robert's own version over SSH: `always_packed = 1` in
`/var/opt/waze-on-cluster/features.conf`, then restart the head unit.

## Status and known limits

- **Tested:** the full `waze-on-cluster` test suite, the app's page and
  control tests, the release tests, GitHub's CI, and a visual preview on
  Google's Android Auto Desktop Head Unit 2.1 (cluster screen 1280x720).
- **Not yet tested on a car.** The frame rates are calculated. Please report
  what you see.
- The new Cluster map view rows are in English only for now.
- Turning the HUD map on uses up to half of the upload budget, so the
  cluster map gets fewer frames while it is on.
- Phone apps cap the stream at 30 fps, so no setting goes above that.

## Releases

Each version is a GitHub release with notes and the installable file:
[Releases](https://github.com/str8spir/fast-maps-cluster/releases).

| Version | What's new |
|---|---|
| Maps on cluster (fast) 0.7.3 + map service 0.16.8 | Live zoom and pan sliders, Reset, Resolution choice |
| Maps on cluster (fast) 0.7.2 + map service 0.16.7 | First release: 888x392 packed by default, own app id |

## Credits

- **Robert Nisipeanu** ([robertnisipeanu](https://github.com/robertnisipeanu)):
  Maps on cluster, waze-on-cluster, cluster-render, the packed-block format,
  the upload budget this fork tunes, and the
  [mgu Store](https://github.com/robertnisipeanu/mgu-store). All of the hard
  work is his. If you like this, thank him first.
- **adivro-hub** ([adivro-hub/maps-cluster](https://github.com/adivro-hub/maps-cluster)):
  the pattern for a renamed copy that keeps Robert's cluster-render.
- **cauliflowermossgrape** ([idrive7-8-ssh-root](https://github.com/cauliflowermossgrape/idrive7-8-ssh-root)):
  root access, without which none of this runs.
- Google's Android Auto Desktop Head Unit, used for the preview bench.
- Changes by Sorin ([str8spir](https://github.com/str8spir)), written with
  Claude Code (Claude Opus 5.5). Licence: GPL-3.0-or-later, as upstream.

The rest of this file is Robert's original README, kept for reference.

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
