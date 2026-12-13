### IoTGateway
Entity/Table holding unique secret keys, each one associated with a IoTGateway. When initializing a new IoTGateway,
we insert a new entry in the table and assign it to the hardware device.

```java
class IoTGateway {

    private UUID secretKey;
}
```

---
### Data sent from a IoT sensor

```java
class SensorReport {

    private Instant reportedAt;

    private Sensor sensor;

    private BigDecimal surfaceTemperature;

    private BigDecimal humidity;

    private BigDecimal slippernessDegree; // slippernessLevel

    private OutboxStatus status;
}
```

---
### Sensor

```java
class Sensor {

    private UUID id;

    private BigDecimal latitude;

    private BigDecimal longitude;

    private Integer reportAtSecond; // value from 0 to 29 indicating on which second the sensor should send its report; the name should be changed
}
```
