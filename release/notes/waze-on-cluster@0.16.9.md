# Map service (waze-on-cluster, fast) 0.16.9

The background part of **Maps on cluster (fast)**. You don't install it on its own; the Store updates it.

### What's new
- Synced with Robert Nisipeanu's latest code ([waze-on-cluster 0.16.8](https://github.com/robertnisipeanu/idrive-apps/commit/3572d196f8611b1d7f7c93e852e3ca80c15d8546), [cluster-render 0.9.8](https://github.com/robertnisipeanu/idrive-apps/commit/c3e38c830b0f71e4eb9537c08ddd1ce7bbc4a2b4)).
- Save logs adds `wifi-power.txt`: when the car powered its Wi-Fi and P2P on and off, and when the Internet uplink took or gave back the car's Wi-Fi. It shows when the car switched its own Wi-Fi off right after starting it, which stops wireless CarPlay. No network names are saved.
- The map itself, zoom/pan and the resolution choice are unchanged.

### Cluster renderer
The cluster renderer is still Robert's, installed from his source. Update it to **0.9.8** there: when the cluster stops answering mid-drive while the map uploads, later drives upload one step slower, so the map stops going blank until the next drive ([#396](https://github.com/robertnisipeanu/idrive-apps/pull/396)).

### Tested
collect_logs test (the new wifi-power part passes; one older network check fails the same way without this change, on the test machine only), cluster-render governor and service tests pass, plus GitHub CI. Not yet tested on a car.

### Credits
Robert Nisipeanu's [waze-on-cluster](https://github.com/robertnisipeanu/idrive-apps/tree/main/native/waze-on-cluster), modified.

---
**Install / update:** MGU Store, source `str8spir/fast-maps-cluster`, channel **Releases**. All our apps: [fast-maps-cluster](https://github.com/str8spir/fast-maps-cluster) · [cluster-plus-tuned](https://github.com/str8spir/cluster-plus-tuned) · [start-stop-off](https://github.com/str8spir/start-stop-off)
