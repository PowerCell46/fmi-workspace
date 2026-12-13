7.
Register view:
- users wants to join our system

Login view:
- user is logged out and wants to authenticate

---
8.
File problem view:
- address/gps coordinates (either manually entered or directly taken from the device position)
    Можем да обясним, че няма нужда да се *попълва* адрес, ако устройството може директно да вземе локацията
- type (dropdown of options)
- picture/image
- timestmap (either manually entered or ask the user to fill a previous one)
    **Въпросът тук е дали има логика да позволяваме на потребителя да създава записи в миналото - примерно потребител вижда паднало дърво, снима го и иска след 40-50 минути да го публикува в системата** Практически дори да е така, можем от метаданните на изображението да вземем датата и часа на снимката, което обезмисля това потребителя да се занимава с това. Това прави попълването възможно най-безболезнено, което би помогнало повече хора да интерактват със системата.

---
Internal views:

Admin Only:
    преглед на всички сигнали
    manage users and roles view
    *access levels* (практически, това съвпада с ролите, можем да го опишем в обосновката)
    system logs view: Grafana + Loki + Alloy; от панела може да има редирект линк към Grafana UI-я
    *AI model config*: runtime сменяне на тежестите на отделните райони
10.

Сигнали за проблеми, които се включват в приоритизацията на обработка от операторите по поддръжка.

Операторите по поддръжка получават списък с инциденти и приоритети за обработка според спешността и локацията, генерирани автоматично от AI module-а.
    Спешността и локацията играят ролята на тежести/коефициенти за определяне на приоритета

Трябва да се предвиди паралелна работа; 
някакъв вид priority queue, където с websocket ili polling mechanism преподрежваме
въпросът е точно какво правят с тези инциденти

ordered list of incidents (maintanence operator + admin only)