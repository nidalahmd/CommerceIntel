-- Executive KPIs
SELECT COUNT(*) AS transactions, ROUND(ROUND(SUM(sales),4),2) AS total_sales,
       SUM(quantity) AS units, ROUND(AVG(sales),2) AS avg_order,
       ROUND(AVG(rating),2) AS avg_rating, ROUND(SUM(gross_income),2) AS gross_income FROM sales;

-- Monthly sales and month-over-month change. First month has no comparison.
WITH monthly AS (
  SELECT substr(date,1,7) AS month, SUM(sales) AS total FROM sales GROUP BY 1
), comparison AS (
  SELECT *, LAG(total) OVER (ORDER BY month) AS previous FROM monthly
)
SELECT month, ROUND(total,2) AS total, ROUND(100.0*(total-previous)/NULLIF(previous,0),2) AS mom_pct
FROM comparison ORDER BY month;

-- City share of sales
SELECT city, COUNT(*) AS orders, ROUND(ROUND(SUM(sales),4),2) AS sales,
       ROUND(100.0*SUM(sales)/SUM(SUM(sales)) OVER (),2) AS sales_share_pct
FROM sales GROUP BY city ORDER BY sales DESC;

-- Top product categories
SELECT category, SUM(quantity) AS units, COUNT(*) AS orders,
       ROUND(ROUND(SUM(sales),4),2) AS sales
FROM sales GROUP BY category ORDER BY sales DESC;

-- Payment mix
SELECT payment, COUNT(*) AS transactions, ROUND(ROUND(SUM(sales),4),2) AS sales
FROM sales GROUP BY payment ORDER BY transactions DESC;

-- Customer types, based on transaction counts, not unique people.
SELECT customer_type, COUNT(*) AS transactions, ROUND(AVG(sales),2) AS avg_order,
       ROUND(AVG(rating),2) AS avg_rating
FROM sales GROUP BY customer_type ORDER BY transactions DESC;
