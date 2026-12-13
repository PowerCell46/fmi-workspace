# SafeSteps

A local presentation demo for the pedestrian safety system in [requirements](../requirements/), [diagrams](../diagrams/) and [docs](../docs/). The map uses real streets and parks in central Sofia. Sensor readings, incidents and risk estimates are simulated. Walking routes connect the 20 demo locations and are for presentation use only.

## Run

From the project root, run `cd SafeSteps` first. With Docker Desktop running, start both services from this directory.

```sh
docker compose up --build -d --wait
```

Open [SafeSteps](http://127.0.0.1:8080). The first build downloads the Node 24 Alpine base image. The app, icons, font and map run offline after the build. If port 8080 is occupied, set `PORT` in your shell before starting Compose.

- **Rehearse again** with **System → Architecture → Reset simulation**. This resets reports, attached images, sensor data, logs and district weights. Registered accounts remain available.
- **Stop** with `docker compose down`. Restarting or replacing the app container clears all in-memory data, including accounts.
- **Verify** delivery with `docker compose logs --tail 5 gateway`. Run `node --test` with local Node 24 for isolated API and routing checks.

## Presentation walkthrough

1. **Live map** opens as a demo administrator. Click a marker to see surface temperature, humidity, slipperiness and the one-hour risk forecast. Use **Filters** to narrow the map by district, issue or hour. Use the layers button to switch to sensor clusters or forecast risk.
2. **Plan route → Compare routes** shows two walks between Serdika Station and the National Palace of Culture. The shorter one crosses Vitosha Boulevard. The recommended one avoids its high-risk section. Select either route to show it on the map. Clear the route with the × beside its duration.
3. **Profile → Citizen** switches roles without a password. Choose **Report issue** and submit the default slippery surface at City Garden. The marker changes and the report appears in the feed. A sample photo is optional.
4. **Profile → Operator → Incidents** shows reports sorted by score. Open the City Garden report, select **Start work**, reopen it and select **Resolve incident**. Show the green marker again. **Inspection route** connects the highest-priority sites.
5. **Profile → Analyst → Analytics** shows the workload, risk estimates and resolution times. Select a location to see it on the map.
6. **Profile → Administrator** restores the full navigation. **Sensors** lets you add a device and inspect its recent measurements. **System** shows the architecture, user roles, district weights, event logs and public API examples. Register a fictional user to demonstrate editing roles. Built-in demo accounts have fixed roles.

The profile menu also offers larger text, high contrast, voice warnings, a smartwatch preview and privacy controls. Open the bell to demonstrate an alert. Speech depends on the browser and installed voices. Use fictional information throughout.

## What runs

Both services use one image with no npm runtime dependencies.

| Component | Demo behavior |
| --- | --- |
| `gateway` | Simulates 160 pavement sensors at 20 sites, plus any newly enrolled devices. Sends a keyed batch every 30 seconds. Per-device offsets are shown as metadata. |
| `app` | Serves the responsive web client, JSON API, accounts, sensor readings, photo attachments and incident workflow. Server-sent events notify clients when data changes. |
| Assessment and routing | Local rules combine report type, sensor evidence, photos and district weights. Walking routes use a weighted landmark graph. Resolving a report removes its contribution to risk. Sensor evidence can keep a site hazardous. |
| Analytics and operations | Seeded history, simulated pedestrian counts and illustrative card trends accompany live totals. The app keeps the latest 30 readings per device and snapshots aggregate scores every six hours in memory. |
| External infrastructure | The System view represents the architecture's separate services, data stores, broker, monitoring, training and device integrations. The demo uses a single application process for these responsibilities. |

The browser defaults to an administrator for easy presentation. Demo role selection is open to anyone who can reach the app. Keep it on localhost. This prototype does not provide production authentication, durable backups, native mobile builds, watch delivery or trained AI. The availability, 10,000-device throughput, latency, accessibility and compliance targets have not been certified or load-tested.

## Offline map and attribution

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), obtained from the [BBBike Sofia extract](https://download.bbbike.org/osm/bbbike/Sofia/). The adapted map data in [sofia.svg](public/sofia.svg) and [city.mjs](public/city.mjs) is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

The app preloads one compressed vector map of central Sofia. The local walking network contains simplified street and footpath segments with estimated lengths. The map uses a local projection with `x = 500 + (longitude − 23.3251) × 17730` and `y = 300 + (42.6951 − latitude) × 24100`. Search, pan, zoom and routing work without a map server, API key or internet connection.

Inter and Lucide are bundled with their licenses in `public/`.
