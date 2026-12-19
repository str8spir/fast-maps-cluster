# Maps on cluster (fast) 0.7.4: synced with Robert's Maps on cluster 0.8.0

Install together with the map service **waze-on-cluster 0.16.10** (the Store does this for you).

### What's new (from Robert Nisipeanu's 0.8.0, [release commit](https://github.com/robertnisipeanu/idrive-apps/commit/457e7a9))
- **Android Auto → Zoom is a slider.** Left shows more map, right gives bigger text. It replaces the old Zoom out / Zoom in buttons that moved ~10 dpi per press.

  ![Android Auto zoom slider (Robert's screenshot)](https://raw.githubusercontent.com/str8spir/fast-maps-cluster/main/apps/str8spir_maps_cluster/docs/main-aa-zoom.png)
- **Turn card is a drop-down:** Off, Below the arrow, At the top.

  ![Turn card drop-down (Robert's screenshot)](https://raw.githubusercontent.com/str8spir/fast-maps-cluster/main/apps/str8spir_maps_cluster/docs/main-turn-card-open.png)
- CarPlay only: **Cluster map colours** (Dark default, Light, Auto) and **Same Apple Maps view on both screens**.

### Kept from the fast fork
The **Cluster map view** section (Zoom 100-400 %, Pan, Reset, Resolution Sharp/Balanced/Smooth) works as before. Defaults are unchanged (888x392, packed updates).

### Update
Store → Installed → update **Maps on cluster (fast)**, then restart the head unit. Update Robert's **Cluster renderer** to 0.9.12 from his source as well.

### Tested
App tests (page, control, profiles, i18n) pass, plus GitHub CI. Not yet tested on a car.

### Credits
Robert Nisipeanu's [Maps on cluster](https://github.com/robertnisipeanu/idrive-apps/tree/main/apps/robertn_waze_cluster), modified.

---
**Install / update:** MGU Store, source `str8spir/fast-maps-cluster`, channel **Releases**. All our apps: [fast-maps-cluster](https://github.com/str8spir/fast-maps-cluster) · [cluster-plus-tuned](https://github.com/str8spir/cluster-plus-tuned) · [start-stop-off](https://github.com/str8spir/start-stop-off)
