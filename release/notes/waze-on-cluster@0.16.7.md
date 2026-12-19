# Map service (waze-on-cluster, fast) 0.16.7

The background part of **Maps on cluster (fast) 0.7.2**: Robert Nisipeanu's waze-on-cluster 0.16.7 with faster defaults. You don't install it on its own.

### What changed
- `tex_size = 888x392` (was 1088x480): the cluster stretches it over the map area.
- `always_packed = 1` (was 0): every update as 4x4 colour blocks.
- About 174 KB per fully changed frame instead of 783 KB, so a panning map can reach 30 fps instead of about 7 within the 5,500 KB/s budget.

![Bytes and frames per second for each resolution (calculated)](https://raw.githubusercontent.com/str8spir/fast-maps-cluster/main/docs/fast/fps-by-resolution.png)

Upstream 0.16.7 itself also hides the phone map while BMW's own navigation guides a route, so BMW's map shows; it comes back when that route ends.

### Tested
Full waze-on-cluster test suite and GitHub CI. Not yet tested on a car.

### Credits
Robert Nisipeanu's [waze-on-cluster](https://github.com/robertnisipeanu/idrive-apps/tree/main/native/waze-on-cluster), modified.

---
**Install / update:** MGU Store, source `str8spir/fast-maps-cluster`, channel **Releases**. All our apps: [fast-maps-cluster](https://github.com/str8spir/fast-maps-cluster) · [cluster-plus-tuned](https://github.com/str8spir/cluster-plus-tuned) · [start-stop-off](https://github.com/str8spir/start-stop-off)
