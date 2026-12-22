# Map service (waze-on-cluster, fast) 0.16.12: turn card size and 12/24 h arrival times

The background part of **Maps on cluster (fast)**. The Store updates it.

### What's new (from Robert Nisipeanu's waze-on-cluster 0.17.2 to 0.20.0)
- The turn card on the cluster map can be drawn from 75 % to 150 % of its size (set in Maps on cluster (fast) 0.7.6).
- The turn card's arrival time follows iDrive's 12-hour or 24-hour format.
- When the Android Auto or CarPlay patch fails because of the tool, the Store shows why on the app's row; the line goes once the patch works again.
- Faster Android Auto and CarPlay compatibility checks.

### Left out on purpose
Robert's 0.18.0 moves Android Auto's cluster stream to 1920x1080 with live map layouts. Our fork keeps it off, so the phone keeps sending the 1280x720 stream the fast map is tuned for.

### Update
1. Store → Installed → update **Maps on cluster (fast)** / the map service.
2. Restart the head unit.
3. App → Android Auto → **Patch**, if the status isn't OK.

### Tested
Map service tests and release tests on GitHub CI (incl. the check that every file the patchers load is shipped). Not yet tested on a car.

### Credits
Robert Nisipeanu's [waze-on-cluster](https://github.com/robertnisipeanu/idrive-apps/tree/main/native/waze-on-cluster), modified.

---
**Install / update:** MGU Store, source `str8spir/fast-maps-cluster`, channel **Releases**. All our apps: [fast-maps-cluster](https://github.com/str8spir/fast-maps-cluster) · [cluster-plus-tuned](https://github.com/str8spir/cluster-plus-tuned) · [start-stop-off](https://github.com/str8spir/start-stop-off)
