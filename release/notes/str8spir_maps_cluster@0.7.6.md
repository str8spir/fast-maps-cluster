# Maps on cluster (fast) 0.7.6: turn card size, synced with Robert's Maps on cluster 0.11.0

Install together with the map service **waze-on-cluster 0.16.12** (the Store does this for you).

### What's new (from Robert Nisipeanu's 0.9.0 to 0.11.0, up to [f2b4eabf](https://github.com/robertnisipeanu/idrive-apps/commit/f2b4eabf))
- **Turn card size**, 75 % to 150 % in 5 % steps: on the drawn page's **Turns** tab (− / +) and in the menu. Without directions, changing it shows an example card.
- **Arrival times** on the turn card follow iDrive's 12-hour or 24-hour setting, also when you change it during navigation.
- **Illustrations**: highlight a setting in the menu to see a picture and a short explanation beside it, also for our Zoom, Pan, Reset and Resolution rows.
- If the Android Auto patch stops working because of the tool itself, the Store shows the reason on the app's row.

### Kept as it was
Android Auto stays on the 1280x720 cluster stream the fast map is tuned for. Robert's new 1920x1080 stream with live map layouts is left off. Zoom, pan and Resolution (Sharp / Balanced / Smooth) are unchanged.

### Update
1. Store → Installed → update **Maps on cluster (fast)** (the map service comes with it).
2. Optional: update Robert's **Cluster renderer** to 0.11.0.
3. Restart the head unit.

### Tested
App tests (control, drawn page, page, translations, profiles), release tests and GitHub CI. Not yet tested on a car.

### Credits
Robert Nisipeanu's [Maps on cluster](https://github.com/robertnisipeanu/idrive-apps), modified.

---
**Install / update:** MGU Store, source `str8spir/fast-maps-cluster`, channel **Releases**. All our apps: [fast-maps-cluster](https://github.com/str8spir/fast-maps-cluster) · [cluster-plus-tuned](https://github.com/str8spir/cluster-plus-tuned) · [start-stop-off](https://github.com/str8spir/start-stop-off)
