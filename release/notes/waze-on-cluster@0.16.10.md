# Map service (waze-on-cluster, fast) 0.16.10

The background part of **Maps on cluster (fast) 0.7.4**. You don't install it on its own; the Store updates it.

### What's new
Synced with Robert Nisipeanu's waze-on-cluster **0.17.0** ([release commit](https://github.com/robertnisipeanu/idrive-apps/commit/457e7a9)). Our version numbers differ from his: this is his 0.17.0 code plus the fast map.
- CarPlay: when the cluster map loses its picture (`Stream lost`), the head unit asks the phone for a new one, so the map comes back by itself within seconds ([0.16.10](https://github.com/robertnisipeanu/idrive-apps/commit/ef117a3)).
- CarPlay: the app's **Cluster map colours** and **Same Apple Maps view on both screens** reach CarPlay.
- Save logs: `wifi-power.txt` also holds P2P start errors and Wi-Fi chip failures ([0.16.9](https://github.com/robertnisipeanu/idrive-apps/commit/352c033)).
- Android Auto's map and the fast map's zoom, pan and resolution are unchanged.

### Cluster renderer
Still Robert's, from his source. Update it to **0.9.12**: the upload eases off as soon as the cluster answers late (0.9.11), and Save logs gets `stages.txt` with the time each step of the map upload takes (0.9.12).

### Tested
GitHub CI (unit, patch, preload and build tests, reproducibility). Not yet tested on a car.

### Credits
Robert Nisipeanu's [waze-on-cluster](https://github.com/robertnisipeanu/idrive-apps/tree/main/native/waze-on-cluster), modified.

---
**Install / update:** MGU Store, source `str8spir/fast-maps-cluster`, channel **Releases**. All our apps: [fast-maps-cluster](https://github.com/str8spir/fast-maps-cluster) · [cluster-plus-tuned](https://github.com/str8spir/cluster-plus-tuned) · [start-stop-off](https://github.com/str8spir/start-stop-off)
