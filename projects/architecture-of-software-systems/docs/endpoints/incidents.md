Връщат се всички инциденти (приоритизирани проблеми)  
GET
/api/incidents

Връща отворорените инциденти  
GET
/api/incidents?status=OPEN

Връща инциденти с най-висок статус/приоритет  
GET
/api/incidents?priority=CRITICAL

Взимане на определен инцидент по id  
GET
/api/incidents/{id}