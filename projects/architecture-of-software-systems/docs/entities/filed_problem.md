### Filed problems
Optimistic locking with versioning column; no database row locks are needed

```java
class FiledProblem {

    private Instant createdAt;

    private Integer versionNumber; // use in the where clause when making update to a row + increment on change

    private Instant observedAt;

    private User filedBy;

    private Coordinates coordinates;

    private FiledProblemType problemType;

    private String imageUrl; // The image is stored in an object storage, we don't persist it on the file system or in the database

    private OutboxStatus status;

    private SeverityLevel severityLevel;

    private ResolutionStatus resolutionStatus = ResolutionStatus.NEW;

    private User claimedBy = null;
}
```

---
### Coordinates

```java
class Coordinates {

    private BigDecimal latitude;

    private BigDecimal longitude;    
}
```

---
### FiledProblemType enumeration

```java
enum FiledProblemType {

    SURFACE_DAMAGE,

    SLIPPERY_SURFACE,

    FLOODED_SURFACE,

    OBSTRUCTION,

    DRAINAGE_ISSUE,

    DAMAGED_INFRASTRUCTURE,

    ACCESSIBILITY,

    OTHER
}
```

---
### Severity level enumeration
Determined by the AI module

```java
enum SeverityLevel {

    LOW,

    MEDIUM,

    HIGH,

    EXTRA_HIGH
}
```

---
### ResolutionStatus
Default value NEW when created, the others are changed by the operator manually.

```java
enum ResolutionStatus {

    NEW,

    ACKNOWLEDGED,

    IN_PROGRESS,

    RESOLVED
}
```
