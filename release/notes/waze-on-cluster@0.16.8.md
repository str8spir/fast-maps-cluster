# Map service (waze-on-cluster, fast) 0.16.8

The background part of **Maps on cluster (fast) 0.7.3**. You don't install it on its own.

### What's new
- `cluster_view` control command: sets the cluster map layer's scale (100-400 %) and pivot (pan 0-100 % each way) live, with no new layer and no extra upload.
- `cluster_res` in the map state file: 0 = 1088x480, 1 = 988x436, 2 = 888x392 (default). Replaces `tex_size` at the next start.
- patchd commands `view-get`, `cluster-view` and `map-res` save the view, shared by all driver profiles (profile settings are untouched).

![Zoom 100 % compared to 200 % panned down (illustration)](https://raw.githubusercontent.com/str8spir/fast-maps-cluster/main/docs/fast/zoom-pan.png)

### Tested
Unit tests (map_state, map_feed incl. a new cluster view test), patchd tests and GitHub CI pass. Not yet tested on a car.

### Credits
Robert Nisipeanu's [waze-on-cluster](https://github.com/robertnisipeanu/idrive-apps/tree/main/native/waze-on-cluster), modified.

---
**Install / update:** MGU Store, source `str8spir/fast-maps-cluster`, channel **Releases**. All our apps: [fast-maps-cluster](https://github.com/str8spir/fast-maps-cluster) · [cluster-plus-tuned](https://github.com/str8spir/cluster-plus-tuned) · [start-stop-off](https://github.com/str8spir/start-stop-off)
