# Maps on cluster (fast) 0.7.2: first release

A modified copy of Robert Nisipeanu's **Maps on cluster 0.7.2** ([robertnisipeanu/idrive-apps](https://github.com/robertnisipeanu/idrive-apps), upstream commit 4709af7), tuned for a smoother moving map on the instrument cluster. Install together with **waze-on-cluster 0.16.7** (the Store does this).

### Why
The head unit can send only about 5,500 KB/s to the cluster before it flickers (Robert's measurement; it went black at 8,000). An exact 1088x480 frame is about 783 KB, so a map that pans in a turn gets only about **7 fps**.

### What changed
| Setting | Robert's | This release | Effect |
|---|---|---|---|
| `tex_size` | 1088x480 | 888x392 | Head unit shrinks the picture, the cluster stretches it back: about 2/3 of the bytes |
| `always_packed` | 0 | 1 | Updates sent as 4x4 colour blocks: about 1/3 of the bytes |

About 174 KB a frame, so a panning map reaches the phone's **30 fps** cap. The picture is slightly softer; turn card, street names and ETA stay readable.

![Bytes and frames per second for each resolution (calculated)](https://raw.githubusercontent.com/str8spir/fast-maps-cluster/main/docs/fast/fps-by-resolution.png)

Also: app id `str8spir_maps_cluster`, titles say "(fast)", and `cluster-render` is not published here (it stays Robert's, so other cluster apps keep working).

### Install
1. In the MGU Store, uninstall Robert's **Maps on cluster** app and tool. Keep his **Cluster renderer**.
2. Add the source `str8spir/fast-maps-cluster` (Releases).
3. Install **Maps on cluster (fast)** and restart the head unit.

### Tested
waze-on-cluster test suite, release tests, GitHub CI, and a visual preview on Google's Android Auto Desktop Head Unit 2.1 cluster screen. **Not yet tested on a car;** frame rates are calculated.

### Credits
All of the hard work is Robert Nisipeanu's ([robertnisipeanu](https://github.com/robertnisipeanu)): the app, map service, cluster-render, packed format and upload budget. Pattern for a renamed copy: [adivro-hub/maps-cluster](https://github.com/adivro-hub/maps-cluster). Root access: [cauliflowermossgrape](https://github.com/cauliflowermossgrape/idrive7-8-ssh-root). Changes by [str8spir](https://github.com/str8spir), written with Claude Code (Claude Opus 5.5).

---
**Install / update:** MGU Store, source `str8spir/fast-maps-cluster`, channel **Releases**. All our apps: [fast-maps-cluster](https://github.com/str8spir/fast-maps-cluster) · [cluster-plus-tuned](https://github.com/str8spir/cluster-plus-tuned) · [start-stop-off](https://github.com/str8spir/start-stop-off)
