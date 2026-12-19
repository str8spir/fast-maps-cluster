# fast-maps-cluster

<img src="docs/icons/maps_fast.svg" width="72" align="right">

**Maps on cluster (fast)** puts the CarPlay or Android Auto map on the instrument cluster of a BMW with iDrive 7,
tuned so it moves more smoothly, with live zoom, pan and a choice of sharpness. It's a modified copy of
**Robert Nisipeanu's** Maps on cluster
([robertnisipeanu/idrive-apps](https://github.com/robertnisipeanu/idrive-apps), GPL-3.0-or-later). Nearly all of
the code is Robert's; see [Credits](#credits).

![Maps on cluster (fast) with Google Maps over Android Auto in an X5 xDrive45e](docs/images/car-full-2026-12-16.jpg)

*Sorin's X5 xDrive45e (G05), Android Auto, 2026-12-16. The gauges around the map are
[Cluster+ (tuned)](https://github.com/str8spir/cluster-plus-tuned), also ours.*

- [Our apps](#our-apps) · [Why this fork](#why-this-fork) · [What's different](#whats-different)
- [The head-unit page](#the-head-unit-page) · [Cluster map view: zoom, pan, resolution](#cluster-map-view-zoom-pan-resolution)
- [Install](#install) · [Update](#update) · [Go back to Robert's](#go-back-to-roberts)
- [Status and known limits](#status-and-known-limits) · [Releases](#releases) · [Credits](#credits) · [For developers](#for-developers)

## Our apps

![Our apps](docs/images/our-apps.png)

| App | Repository | What it does |
|---|---|---|
| **Maps on cluster (fast)** | this one | The phone's map on the cluster, smoother |
| **Cluster+ (tuned)** | [str8spir/cluster-plus-tuned](https://github.com/str8spir/cluster-plus-tuned) | Hybrid gauges you place around the map, BMW's own widgets left alone (a fork of [chyiz's Cluster+](https://github.com/chyiz/idrive7-cluster-plus)) |
| **HUD ramp (hybrid)** | [str8spir/cluster-plus-tuned](https://github.com/str8spir/cluster-plus-tuned) | A ramp gauge and the next turn on the head-up display |
| **Start/Stop Off**, **Ride Height**, **Display Brightness** | [str8spir/start-stop-off](https://github.com/str8spir/start-stop-off) | Auto start/stop off, air suspension levels, brighter screens behind tinted windows |

The photo above is the first three together:

![Closer: the map, Google Maps' turn card and the arrival bar](docs/images/car-mid-2026-12-16.jpg)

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

## The head-unit page

The app's tile opens a drawn page, like M Vitals and Redline (on the
[idrive7-apps kit](https://github.com/cauliflowermossgrape/idrive7-apps)), with four tabs. Touch or the iDrive
controller presses everything; nothing is dragged. **Full menu** on the bar opens Robert's list page, unchanged.
Without the Store's renderer (mgu-render) the tile opens that list page instead.

| Turns | Phone |
|---|---|
| ![Turns tab](docs/images/drawn-turns.png) | ![Phone tab](docs/images/drawn-phone.png) |

| HUD |
|---|
| ![HUD tab](docs/images/drawn-hud.png) |

*Pictures from the kit's emulator on a PC. The drawn page comes with the next release of the app (after 0.7.4).*

## Cluster map view: zoom, pan, resolution

Since **Maps on cluster (fast) 0.7.3** (map service 0.16.8), the app has a
**Cluster map view** section:

![The Map tab of the drawn page: zoom, pan, resolution](docs/images/drawn-map.png)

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

- **Tested:** the full `waze-on-cluster` test suite, the app's page, drawn-page and control tests, the release
  tests and GitHub's CI. In the car (X5 xDrive45e, Android Auto): the map runs (photos above);
  the drawn page is not car-tested yet.
- Turning the HUD map on uses up to half of the upload budget, so the cluster map gets fewer frames while it is on.
- Phone apps cap the stream at 30 fps, so no setting goes above that.

## Releases

Each version is a GitHub release with notes and the installable file:
[Releases](https://github.com/str8spir/fast-maps-cluster/releases). Notes follow
[docs/RELEASE_NOTES.md](docs/RELEASE_NOTES.md).

| Version | What's new |
|---|---|
| Map service 0.16.11 | Fix for "Failed, press Patch to try again" on Android Auto after 0.16.10 |
| Maps on cluster (fast) 0.7.4 + map service 0.16.10 | Synced with Robert's Maps on cluster 0.8.0 (Android Auto zoom slider, turn card) |
| Map service 0.16.9 | Synced with Robert's waze-on-cluster fixes |
| Maps on cluster (fast) 0.7.3 + map service 0.16.8 | Live zoom and pan, Reset, Resolution choice |
| Maps on cluster (fast) 0.7.2 + map service 0.16.7 | First release: 888x392 packed by default, own app id |

## Credits

- **Robert Nisipeanu** ([robertnisipeanu](https://github.com/robertnisipeanu)): Maps on cluster, waze-on-cluster,
  cluster-render, the packed-block format, the upload budget this fork tunes, and the
  [mgu Store](https://github.com/robertnisipeanu/mgu-store). All of the hard work is his. If you like this, thank him
  first. His own README, with his photos and the HUD map: [robertnisipeanu/idrive-apps](https://github.com/robertnisipeanu/idrive-apps#readme).
- **cauliflowermossgrape**: root access ([idrive7-8-ssh-root](https://github.com/cauliflowermossgrape/idrive7-8-ssh-root))
  and the drawn-page kit ([idrive7-apps](https://github.com/cauliflowermossgrape/idrive7-apps), MIT).
- **adivro-hub** ([adivro-hub/maps-cluster](https://github.com/adivro-hub/maps-cluster)): the pattern for a renamed
  copy that keeps Robert's cluster-render.
- Google's Android Auto Desktop Head Unit, used for the preview bench.
- Changes by Sorin ([str8spir](https://github.com/str8spir)), written with Claude Code (Claude Opus 5.5). Licence:
  GPL-3.0-or-later, as upstream.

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

### Licence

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
