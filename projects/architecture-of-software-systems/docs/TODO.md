
### Homework questions:

---
- Платформата трябва да поддържа автоматично архивиране на данните на всеки 6 часа: How should this be implemented? - sending docker volumes every 6 hours? Or something else?
    Dump the DB is a better approach
    ```terminal
    docker exec my-db pg_dump -U myuser -Fc mydb > /backups/mydb_$(date +%F_%H%M).dump
    ```
    automation: put the commands in a script; schedule with a cron job; compress, send to the target location; add retention (delete dumps older than 14 days); log failures and alert on them
    ---
    Archive: object storage + Parquet file format

---

Може архивната ни база да е DataWarehouse (различна от работещата), което ще е доста подходящо за аналитичната функционалност 
    (трябва да се види дали може да се трие от нея и да се правят промени за GDPR related stuff) - как се случват read операциите?

Can rabbit MQ have more than one consumers per topic/partition? - can the same message be consumed by more than 1 consumers

For 5. of the requirements: is Capacitor a guide suite for our case

*15. изисквания към фронтенда за контраст, цветове за хора с нарушено зрение*
 - за хора с увреждания може да се използва WCAG 2.2, Level AA като целеви стандарт за уеб интерфейса. Това е международно признат стандарт за уеб достъпност, разработен от W3C.
 - трябва да се предвидят следните функционалности:

| Функционалност | Предназначение | Засегнат модул |
|---|---|---|
| High Contrast Mode | Потребители с нарушено зрение | Web/Mobile Application |
| Text-to-Speech (TTS) | Гласово възпроизвеждане на предупреждения | Web/Mobile Application |
| Screen Reader Support | Използване на системата от незрящи | Web/Mobile Application |
| Keyboard Navigation | Навигация без мишка | Web Application |
| Adjustable Text Size | Увеличаване на текста | Web/Mobile Application |
| Accessible Map | Алтернативно представяне на информацията от картата | Interactive Map |
| Visual and Audio Alerts | Предупреждения чрез различни сетива | Notification Service |
| Accessibility Preferences | Запазване на индивидуалните настройки | User Service |

| Изискване | Тип |
|---|---|
| Системата трябва да поддържа WCAG 2.2 AA | Нефункционално – Accessibility |
| Потребителят може да активира контрастен режим | Функционално |
| Потребителят може да активира гласови предупреждения | Функционално |
| Потребителят може да запазва настройките си | Функционално |
| Основните функционалности са достъпни без използване на мишка | Нефункционално – Accessibility |
| Информацията за инцидентите не зависи единствено от цветове | Нефункционално – Accessibility |

*Да питаме AI agent какво според него се прави оператора за данни когато получи приоритизирани filed reports.*
- Ключовите думи са „спешност“, „локация“ и „приоритети за обработка“. Те предполагат оперативна дейност по отстраняване на реални проблеми.

възможни сценарии:

| Роля | Отговорности | Съответствие с изискването |
|---|---|---|
| Support Operator | Комуникация с потребители, обработка на сигнали, предоставяне на информация за статус | Частично |
| Maintenance Coordinator | Преглед на инциденти, разпределяне на задачи към екипи, проследяване на изпълнението | Високо |
| Field Maintenance Operator | Физическо отстраняване на проблеми на конкретна локация | Високо |
| IoT Maintenance Engineer | Поддръжка на сензори, устройства, свързаност и техническа инфраструктура | Ниско |

Според GPT може да се разграничат две роли за системата, но е по-добре да е по просто:

Maintenance Coordinator — координатор по поддръжката
- Получава приоритизиран списък с инциденти.
- Преглежда оценката на AI.
- Може да коригира автоматично определения приоритет.
- Разпределя инциденти към мобилни екипи.
- Следи изпълнението.

Field Maintenance Operator — служител от мобилен екип
- Получава възложени инциденти.
- Получава предложен оптимизиран маршрут.
- Посещава локациите.
- Обновява статуса на инцидента.
- Докладва резултата от извършената дейност.

Спокойно може да се запази един актьор Maintenance Operator, който обединява отговорностите на координатора и мобилния служител. Не е необходимо да се въвежда цяла система за управление на персонала.

Да се документира това като Design Assumption (проектантско допускане), тъй като оригиналното изискване не позволява еднозначно определяне на ролята.

in the architecture: add export service?
