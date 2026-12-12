1. & 2. & 3. & 4.
Each sensor periodically (every 30 seconds) transmits its measurements, together with a unique sensor identifier, to the IoT Gateway.
The IoT Gateway has an Internet connection and is configured to communicate with our central system.

![sensor_architecture](images/sensor_architecture.png)

When a new sensor is connected, it makes a request to the IoT gateway with its exact coordinates. The gateway forwards the request to the central system (HTTPS/TLS), adding a unique secret key (used to confirm to the server that the request is our own and not someone pretending to be us). The central system confirms that the secret key is correct and if that's the case persists the sensor in the database and assigns it a id which returns as a response. The gateway receives the id and assigns it to the sensor.

![init_new_sensor_diagram](images/init_new_sensor_diagram.png)

---

DHT11 or ESP32 sensors:
Designed to withstand vehicles, water, pressure and extreme temperatures.

![sensor_image_first](images/sensor_image_first.png)

![sensor_image_second](images/sensor_image_second.png)

IoT gateway components:
- Antennas: Wireless communication (4G, Wi-Fi, etc.).
- Ethernet ports: Connect the gateway to a network or Internet router.
- SIM card: Provides cellular Internet connectivity.
- Power connector: Supplies electricity.
- USB / serial ports: Connect additional devices.

![iot_gateway_first](images/iot_gateway_first.png)

![iot_gateway_second](images/iot_gateway_second.png)

**When the server receives a request from a sensor reading:**
- if the secret key is invalid (3-5 times): we blacklist the IP and don't allow more requests from this user on gateway level; so before forwarding the request to the SensorService, we check that the IP is not blacklisted. Then we forward the request to the sensor service. If the secret-key & the id is valid, we write the entry to TimescaleDB (with an outbox)

![sensor_internal_architecture](images/sensor_internal_architecture.png)

---
5. IOS, Android and Web client/s

