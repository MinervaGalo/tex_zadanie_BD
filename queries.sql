-- Топ-5 категорий по числу компаний
SELECT
    category,
    COUNT(*) AS company_count
FROM companies
GROUP BY category
ORDER BY company_count DESC
LIMIT 5;


-- Средний рейтинг по городам для компаний с 10 и более отзывами
SELECT
    city,
    ROUND(AVG(rating), 2) AS avg_rating
FROM companies
WHERE reviews_count >= 10
  AND rating IS NOT NULL
GROUP BY city
ORDER BY avg_rating DESC;


-- Доля компаний с сайтом по категориям
SELECT
    category,
    COUNT(*) AS total_count,
    COUNT(*) FILTER (WHERE site IS NOT NULL AND site <> '') AS count_with_site,
    ROUND(
        100.0 * COUNT(*) FILTER (WHERE site IS NOT NULL AND site <> '') / COUNT(*),
        2
    ) AS site_percent
FROM companies
GROUP BY category
ORDER BY site_percent DESC;
