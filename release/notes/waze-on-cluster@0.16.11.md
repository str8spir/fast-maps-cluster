# Map service (waze-on-cluster, fast) 0.16.11: fix for "Failed, press Patch to try again"

The background part of **Maps on cluster (fast)**. The Store updates it.

### Fixed
0.16.10 left out `cinemo_view_locate.js`, a file the Android Auto and CarPlay patchers load, so every patch failed on the head unit ("Status: Failed, press Patch to try again", Zoom "—"). 0.16.11 ships it. The release now also refuses a tool whose scripts need a file it doesn't ship, so this can't slip through again.

This is Robert Nisipeanu's fix from his waze-on-cluster 0.17.1 ([0f0ab93](https://github.com/robertnisipeanu/idrive-apps/commit/0f0ab93), issue [#410](https://github.com/robertnisipeanu/idrive-apps/issues/410)).

### Update
1. Store → Installed → update **Maps on cluster (fast)** / the map service.
2. Restart the head unit.
3. App → Android Auto → **Patch**, if the status isn't OK.

### Tested
Release tests (incl. the new missing-file check) and GitHub CI. Not yet tested on a car.

### Credits
Robert Nisipeanu's [waze-on-cluster](https://github.com/robertnisipeanu/idrive-apps/tree/main/native/waze-on-cluster), modified.

---
**Install / update:** MGU Store, source `str8spir/fast-maps-cluster`, channel **Releases**. All our apps: [fast-maps-cluster](https://github.com/str8spir/fast-maps-cluster) · [cluster-plus-tuned](https://github.com/str8spir/cluster-plus-tuned) · [start-stop-off](https://github.com/str8spir/start-stop-off)
