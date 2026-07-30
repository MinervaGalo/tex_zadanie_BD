# Тестовое задание: Загрузка компаний в PostgreSQL

## Описание

Загрузка данных о компаниях из JSON-файлов в PostgreSQL с дедупликацией и созданием индексов.

## Требования

- Python 3.8+
- Docker Desktop (запущен)
- Библиотеки: psycopg2-binary, python-dotenv

## Установка и запуск

### 1. Установить зависимости Python

py -m pip install -r requirements.txt

### 2. Запустить PostgreSQL в Docker

docker run --name postgres_test -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=companies_db -p 5432:5432 -d postgres

### 3. Загрузить данные компаний

py load_[companies.py](http://companies.py)

Ожидаемый результат: Loaded 1000 companies from ... into table 'companies'

### 4. Проверить загрузку

docker exec -it postgres_test psql -U postgres -d companies_db -c "SELECT COUNT(*) FROM companies;"

## Аналитические запросы

Все запросы находятся в файле queries.sql.

Пример выполнения всех запросов:

docker exec -it postgres_test psql -U postgres -d companies_db -f queries.sql

### Запросы:

1. Топ-5 категорий по числу компаний
2. Средний рейтинг по городам (компании с 10+ отзывами)
3. Доля компаний с сайтом по категориям



## Структура проекта

tex_zadanie/

├── page_001.json ... page_020.json   # Исходные данные (JSON)

├── review.csv                        # Данные с отзывами (задача 3)

├── load_[companies.py](http://companies.py)                 # Скрипт загрузки JSON в PostgreSQL

├── requirements.txt                  # Зависимости Python

├── schema.sql                        # Схема таблицы companies + индексы

├── queries.sql                       # 3 аналитических запроса

├── [README.md](http://README.md)                         # Инструкция по запуску

└── [ANOMALIES.md](http://ANOMALIES.md)                      # Отчёт по аномалиям в review.csv

## Результат

- Загружено ~1000 компаний из 20 JSON-файлов
- Созданы индексы для ускорения поиска по category, city, name
- Реализована дедупликация по полю id
- Данные доступны для аналитических запросов



## Устранение проблем



### Ошибка: "pip не распознан"

Используйте py -m pip вместо pip:

py -m pip install -r requirements.txt

### Ошибка: "Connection refused"

Убедитесь, что контейнер Docker запущен:

docker ps

Если контейнер не запущен:

docker start postgres_test

### Ошибка: "No page_*.json files found"

Убедитесь, что JSON-файлы находятся в той же папке, где запускается скрипт.