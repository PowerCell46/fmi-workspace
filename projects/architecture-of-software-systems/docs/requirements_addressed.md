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

Capacitor is a tool that allows you to take an existing web application (HTML, CSS, JS) and package it as a native IOS and Android Application. *Doesn't actually convert the frontend code into Swift/Kotlin. It runs your web application inside a native application container.*
- Bridge between two environments: Web environment; Native environment
Capacitor creates native projects for both platforms and embeds your web application inside a native WebView. A webView is essentially a browser embedded inside a native application.

Capacitor - Fireship: <br/>
https://youtu.be/x2jRs7Qqai8?si=cL3vN3xNNX2-zrMm

Can you publish these applications to the App Store and Google play?
- yes. This is one of the main purposes of Capacitor. It doesn't guarantee store approval. **You still need to comply with Apple's and Google's application requirements, including appropriate functionality, privacy disclosures, permissions and store policies.**

If the application is properly developed, the visual quality can be virtually indistinguishable from an application built with React Native, Flutter, or native Swift/Kotlin.

Things to be careful with:
- keyboard behaviour
- startup time (a large JS bundle can increase app startup time)
*Test scrolling, animations, keyboard behaviour, navigation and responsiveness.*

---

13. в обосновката, освен това да обясним, че сме планирали архиктурно, че рикуеста се обработва за минимално време (регистриране на записа и нататъшна асинхронна обработка, използвайки message queue - 
    изпращане от сензора към IoT gateway device-a, добавяне на secret key-я на gateway-я, secured изпращане на данните към системата. API gateway-я на системата проверява дали IP-то на изпращача не е blacklist-нато, ако не е - препраща рикуеста към сензор сървиса. Той валидира secreet key-я и id-то на сензора. Ако не съществуват след няколко подобни рикуеста IP-то се blacklist-ва, а ако е съществуват данните се записват в TimescaleDb
), да обясним, че сме планирали Jmeter load tests, които доказват пред клиента, че нашата система издържа на натоварване от 10 000+ рикуеста от сензори. Използайки Jmeter, ние можем да демонстрираме, че системата не само твърди, че поддържа такова натоварване, а със симулация го доказваме.

Примерен поток от данни при 10к сензори:

| Period | Requests |
|---|---:|
| 1 second, average | **333.33** |
| 30 seconds | 10,000 |
| 1 minute | 20,000 |
| 1 hour | 1,200,000 |
| 1 day | 28,800,000 |
| 30 days | **864,000,000** |
| 1 year, 365 days | **10,512,000,000** |

| Payload per request | Average incoming bandwidth | Per day | Per 30 days |
|---|---:|---:|---:|
| 500 bytes | 0.167 MB/s ≈ 1.33 Mbps | 14.4 GB | 432 GB |
| 1 KB | 0.333 MB/s ≈ 2.67 Mbps | 28.8 GB | 864 GB |
| 5 KB | 1.67 MB/s ≈ 13.33 Mbps | 144 GB | 4.32 TB |

---

14. Избрали сме приложението да бъде диплойнато на Digital ocean, поради следните причини:
- една от най-добрите съотношения между качество на услуга и цена на пазара към този момент
- техническа запознатост: работил/и съм/сме с digital ocean и няма да има learning curve за работа с cloud provider-a
- предоставят множество дата центрове, разпложени на различни геолокации: така имаме сигурност, че ако нещо като природно бедствие недай си боже се случи на една от локациите, системата няма да загуби данните си, както и ще продължи да оперира.
- позволява скалиране на ресурсите, без да се налага рестарт (ако рам-а, CPU-то не са ни достатъчни, през техния UI може да се увеличат без да се налага прехвърляне, както е в други Cloud provider-и като Hetzner)
Освен това сме планирали Docker compose-a да има конфигурирани пропъртита за всеки контейнер като `restart: always`, като разбира се тук трябва да се внимава контейнера да не изпадне в безкраен цикъл на спиране и пускане.
99.9% от 1 година, позволява до 8 часа и 46 минути downtime
```
365 дни по 24 часа = 8760 часа
downtime позволен процент: 100% - 99.9 = 0.01%
преобразуваме в десетично: 0.1% = 0.001
умножаваме: 8760 х 0.001 = 8.76 часа == 8h 45m 36s
```

- uptime monitoring: continiously checking whether the application is accessible and functional.
    - UptimeRobot, BetterStack, Pingdom, Prometheus + Graffana
You can configure alerts when an installation goes down.
*The monitoring system has to be hosted independently of the system it monitors*
- high availability: designing the infrastructure so that invidivual failures don't bring the application down.
- service level agreement (SLA): formally committing to a certain level of availability for your customers.

За архивирането разгледахме разликите между бекъп и архивиране и намерихме следното решение - cron job, който на всеки 6 часа прави дъмп на базата и изпраща под криптиран вид информация на дадена локация. Старите бекъпи се почистват, за да не заемат излишно място.

Dump the DB is a better approach
```terminal
docker exec my-db pg_dump -U myuser -Fc mydb > /backups/mydb_$(date +%F_%H%M).dump
```
automation: put the commands in a script; schedule with a cron job; compress, send to the target location; add retention (delete dumps older than 14 days); log failures and alert on them
Archive: object storage + Parquet file format

---
15. За покриване на изискването сме планирали да се използва WCAG 2.2 (accessability standard), Level AA (55 изисквания) като целеви стандарт във фронтенда на приложението.
Изисквания/ 4 принципа:
- content must be *Perceivable* (nothing important should be invisible), *Operable* (should never require only 1 way to use it; the interface cannot require interaction that a user cannot perform), *Understandable* (people shouldn't guess what's happening or what happens next), and *Robust* (must continue to work as technologies evolve; users must be able to access the content as technologies advance) **(POUR)**
- Color contrast of at least 4.5:1 for regular text and its background
- Text that can be resized without loss of content or functionality
- Consistent navigation and consistent identification across pages
- Keyboard navigation: all or most of the functionality is accessible with keyboard only
- No keyboard traps: users must be able to navigate away from every interactive component.
- Clear language: understandable labels, instructions and descriptions.
- Predictable behaviour: Navigation, controls and interface elements should behave consistently across pages. 
- Error identification and suggestions for recovery
- Text to speech (TTS): гласово възпроизвеждане на предупреждения
- Screen reader support: използване на системата от незрящи
- visual and audio alerts: предупреждения чрез различни сетива

За верификация и доказуемост, може да използваме следните инструменти: 
- Lighthouse (вграден в Хром браузър)
- axe DevTools
- NVDA

---

16. За да работим съгласно GDPR изискванията и системата да може да бъде използвана на територията на Европейския съюз сме взели следните решения:
- използваме HTTPS, за да може данните, които пътуват по мрежата да бъдат криптирани и да не могат хора с лоши намерение (man in the middle) да виждат какво се изпраща. TLS за всички комуникационни канали.
- Всички данни в user service database-а са в енкриптнат вид.
- позволяваме на потребителите да имат функционалността да могат да си изтриват акаунтите, като това включва базите данни, object storage-ите, и архивите.
- В логовете не логваме никакви данни на потребителя, освен неговото UUID (с цел дебъгване). При изтриване на записите от базите, никой не може да направи linking *user to id*. Помислили сме да имаме log retention 30 days.
- Имаме ендпойнт, който потребителите могат да извикват, който им позволява да могат да ескпортват данните си в структуриран вид (JSON). Това включва user data + related entities.
- Имаме ендпойнт, който връща ZIP файл с всички качени снимки/изображения, които са били прикачвани към FiledProblems.
- ендпойнт, който държи в бекенд часта privacy notice-а (a short page saying what you store, why, and for how long). Ако правим промени по това как пазим данните, промяната на случва в бекенда, докато фронтенда само визуализира получената информация. По този начин постигаме decoupling, cohesion и минимализираме броя на сървисите, които имат нужда от ъпдейтване и рестартиране. Ендпойнтът също поддържа и versioning, за да може да знаем за кой момент отговаря отговорът на всяка една заявка. Включен е и имейл за връзка, където потребителите могат да изпращат въпроси и да упражняват техните GDPR права.
- *Data Processing Agreement (DPA)* с хостинг компанията + third-party компании, кото обработват лични данни от наше име.
    Data Processing Agreement is a legally binding contract between a data controller (our company) and a data processor (a third-party provider) that defines how the provider must process, protect, and handle your users' personal data on your behalf.
- за аналитиките и дашбордите искаме позволение от потребителите, тяхните данни да се използват за подобни цели
- уведомяване на властите при възникване на data breach в рамките на 72 часа. Може да се наложи и push notifications на юзърите, тъй като ние не изискваме от тях да ни предоставят имейл или друг вид комуникационен канал с който да се свържем с тях при подобен случай.
*Това са основните неща на които сме наблегнали, като със сигурност не всичко е покрито.*