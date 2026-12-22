# Maps on cluster (fast) 0.7.5: a drawn page, and the cluster Zoom slider fixed

![The drawn page's Map tab (kit emulator, example values)](https://raw.githubusercontent.com/str8spir/fast-maps-cluster/main/apps/str8spir_maps_cluster/docs/drawn-map.png)

- **A drawn page,** like M Vitals and Redline. It's drawn with the [idrive7-apps kit](https://github.com/cauliflowermossgrape/idrive7-apps) by cauliflowermossgrape. The tile opens four tabs:
  - **Map:** Show on, Own settings for this driver, zoom −/+, pan arrows, Reset, Resolution.
  - **Turns:** Turn card, Show an example, Hide BMW's turn box.
  - **Phone:** Android Auto and CarPlay, with Patch, Remove patch, zoom, turn card, colours and same view. Restart head unit needs a second press.
  - **HUD:** size, position, and keep over pop-ups.

  Touch and the iDrive controller press everything, and nothing is dragged.
- **Full menu** on the bar opens Robert Nisipeanu's list page, unchanged. If the Store's renderer (mgu-render) isn't installed, the tile opens that list page instead.
- **Fixed:** since 0.7.4, the **Cluster map view → Zoom** slider changed Android Auto's zoom instead of the cluster map's.
- Needs map service **waze-on-cluster 0.16.11**, which has the Android Auto patch fix. The Store installs it for you.

![Phone tab](https://raw.githubusercontent.com/str8spir/fast-maps-cluster/main/apps/str8spir_maps_cluster/docs/drawn-phone.png)

**Tested:** the app's tests pass (control, page, profiles, i18n, and new drawn-page tests), plus GitHub CI. The page was checked in the kit emulator with example values. Not yet tested in the car.
**Install / update:** Store source `str8spir/fast-maps-cluster`, channel Releases. Update **Maps on cluster (fast)**. A head-unit restart is not needed.
