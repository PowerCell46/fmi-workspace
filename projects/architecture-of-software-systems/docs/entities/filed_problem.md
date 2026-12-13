### Filed problems

```java
class FiledProblem {

    private Instant filedAt; // It could be renamed

    private User user;

    private Coordinates coordinates;

    private FiledProblemType problemType;

    private String imageUrl; // The image is stored in an object storage, we don't persist it on the file system or in the database

    private OutboxStatus status;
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
