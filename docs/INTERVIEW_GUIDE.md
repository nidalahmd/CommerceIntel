# CommerceIntel — Interview preparation

This guide is designed to help explain the project accurately rather than memorize buzzwords. Start with [the README](../README.md), then explore the linked source files.

## 60-second project explanation

CommerceIntel is a retail sales analytics project using a Kaggle supermarket dataset of 1,000 unique invoices from January through March 2019. I prepared the data in Python, checked invoice uniqueness and data quality, normalized column names and engineered calendar features. I built a Power BI Desktop report with six reusable DAX measures and visuals for daily trends, product categories, cities, payment methods and customer types. The project also includes a self-contained MySQL analysis script and a working Python-to-SQLite validation pipeline. The interactive web dashboard reproduces the report's analysis with client-side filters, a transaction explorer, CSV import/export and a public Netlify deployment. The dataset reconciles to 322,966.75 in sales, 5,510 units and a 6.97 average rating. I use these results to explain business trade-offs, not to make unverified causal or forecasting claims.

**Be transparent about your contribution:** You worked through the Python and Power BI steps yourself with guidance. AI assistance helped prepare the SQL script, build the hosted web dashboard and document the repository. The MySQL CSV import on your computer originally failed; the replacement script embeds the records and still needs execution in Workbench. SQLite was executed successfully. The native Power BI workbook exists separately and has not been added to this repository. Use these distinctions rather than claiming an untested live MySQL-to-Power BI connection.

## Dataset and data quality

**1. Where did you get the data, and why this dataset?**  
The [Kaggle Supermarket Sales Dataset](https://www.kaggle.com/datasets/faresashraf1001/supermarket-sales) is small enough to understand end to end but supports realistic retail questions across several dimensions. Data covers 89 calendar days, three cities, six product lines and three payment methods. The 1,000 records represent historical transactions, not live activity.

**2. What is the grain and primary key?**  
One row represents an invoice in this particular dataset. Invoice ID is the primary key because the 1,000 cleaned rows contain 1,000 distinct invoice IDs. It is not a customer ID. In a real line-item dataset, an invoice ID might repeat, requiring a line-item key or composite key.

**3. How did you clean the data?**  
I normalized headers (lowercase, underscores), stripped whitespace, removed exact duplicate rows, parsed dates, derived year/month/month number/day/weekday, checked missing values and validated numeric ranges. I verified invoice uniqueness. The web-build ETL independently validates its required fields and keeps the first valid row for duplicate invoice IDs. It rejects rows that fail parsing or numeric checks.

**4. How did you handle missing values?**  
The supplied full dataset produced 1,000 accepted records, zero rejected rows and zero duplicate IDs removed in the ETL. I did not invent values or automatically impute missing financial records. The validation rejects required missing fields; a real project should investigate the cause before deciding whether to impute.

**5. Why generate month_number as well as month?**  
Month names are useful labels, but alphabetical sorting is not chronological. In Power BI, sort the month label by month number for this single-year dataset. For multiple years, a year-month key or a proper date dimension is better.

## SQL and data engineering

**6. Why both MySQL and SQLite?**  
MySQL was chosen to learn a conventional relational database and Workbench. The original local file import failed, so a self-contained MySQL script now includes the entire dataset. The automated web builder uses SQLite because it is lightweight, embedded in Python and can validate the aggregates without a server. Power BI consumed the cleaned CSV directly. These are separate but reconciled paths, not a live database connection.

**7. What is a primary key? Why use DECIMAL?**  
A primary key enforces unique and non-null invoice IDs. MySQL uses DECIMAL for monetary fields to preserve fixed decimal precision; quantities are integers, and dates are DATE values. SQLite uses REAL for the lightweight analytical build, and JavaScript uses numbers; totals are rounded for display. A financial-grade production system would store precise decimals or integer minor units consistently.

**8. What SQL skills are demonstrated?**  
COUNT, COUNT(DISTINCT), SUM, AVG, GROUP BY, ORDER BY, filtering, table constraints, indexes, a CTE, LAG window function, an idempotent MySQL insert/update and a reporting view. There is intentionally one fact table, so JOINs are not required for these questions.

```sql
-- Sales by city (MySQL and SQLite)
SELECT city, ROUND(SUM(sales), 2) AS total_sales
FROM sales
GROUP BY city
ORDER BY total_sales DESC;
```

**9. Explain CTE and LAG in the monthly trend.**  
The first CTE aggregates sales for each year-month; the next step uses LAG to read the prior month's revenue within chronological order. Growth = (current - previous) / previous × 100. NULLIF prevents division by zero. January has no prior month within the dataset; February is -16.4% and March is +12.6% rounded.

**10. Why use a SQL view?**  
A view is a saved query rather than a duplicate stored table. The MySQL reporting view is intended to provide consistently named transaction-level data, so downstream BI tools can aggregate it under filters. It has not been tested against a running MySQL instance yet.

## Power BI and DAX

**11. What is DAX? What is a measure?**  
DAX is the formula language used in Power BI. A measure calculates results at query time under the active filter context, unlike a calculated column that stores a per-row computation during refresh. I used explicit measures rather than relying on implicit dragging-and-summing so the metric logic is reusable.

**12. Why DISTINCTCOUNT(invoice_id) rather than COUNTROWS?**  
Both return 1,000 for this one-invoice-per-row dataset, but DISTINCTCOUNT states the intended business definition of unique transactions. If the dataset later contained split invoice rows, COUNTROWS would count line items instead. Revenue would then need grain-aware validation.

**13. What is average transaction value?**  
Total Sales divided by Total Transactions, or 322,966.749 / 1,000 = 322.97 rounded. DAX DIVIDE handles a zero denominator safely. It is spending per transaction, not per customer.

**14. Why did you choose those visuals?**  
A line chart shows time variation, ranked bars compare categories, columns compare cities, a donut communicates payment shares, and a bar compares average spend for two customer types. KPI cards summarize headline measures; slicers make comparisons interactive. The actual field assignments and formulas are in [BI_GUIDE.md](../BI_GUIDE.md).

**15. What happens when you choose Yangon?**  
The filter restricts the active set to 340 invoices. Measures and charts recalculate; sales becomes 106,200.37. Reset removes the selection and restores the 1,000-invoice total.

## Business findings

**16. What were the three most useful insights?**  
- Food and beverages was the leading product category (56,144.84; 17.4% of sales).
- Naypyitaw led city sales (110,568.71), but geographic shares were fairly balanced.
- Member transactions averaged 335.74 versus 306.37 for normal transactions (about 9.6% higher).

**17. What action would you recommend from the results?**  
Monitor stock availability for high-selling categories, investigate why members exhibit higher average transaction value, and keep cash and e-wallet payment options available. Test changes or collect additional data before concluding that a promotion, loyalty program or geography causes performance differences.

**18. Is gross income the same as profit?**  
No. The project reports the dataset's recorded gross_income field, totaling 15,379.37. Net profit requires operating expenses and other cost information that is not established in the supplied data. Revenue includes the recorded tax; currency is not confirmed.

## Interactive website and deployment

**19. How is the hosted dashboard implemented?**  
The Python pipeline validates CSV and populates a local SQLite database, reconciles row count, sales and units, then exports dist/data.json and dist/cleaned_sales.csv. The browser loads the JSON with fetch, applies dropdown filters using JavaScript and computes all six KPIs from the matching rows. HTML/CSS render the interface; SVG renders the daily line, CSS bars render rankings, and a conic gradient renders the payment donut. No backend server or API key is required. Netlify publishes the dist directory.

**20. What happens when a user imports a CSV?**  
The browser reads a file up to 25 MB with File.text(), parses quoted/comma-delimited fields, normalizes headers and dates and validates the required fields. It deduplicates invoice IDs, replaces the in-memory dataset only when a valid import succeeds, rebuilds dropdown values and recalculates the dashboard. A failed import retains the prior data. The file is not uploaded to Netlify or persisted by the app. Refreshing restores the bundled data. It supports the compatible supermarket-sales schema, not arbitrary CSVs.

**21. What does Export CSV do?**  
It serializes the normalized fields of all transactions matching the five dashboard dropdowns, quotes values, prefixes certain formula-like strings to reduce spreadsheet formula risk, creates a Blob and downloads the file. It does not restrict export to the currently displayed page or table search. For example, selecting Yangon exports the 340 invoices matching that city.

**22. How did you validate that results are correct?**  
Python unit tests check full-data counts, uniqueness, sales, gross income, quantity and rating. JavaScript tests confirm parsing, invalid input rejection, duplicate handling and full-data totals. The build asserts Python and SQLite count/sales/units match. The deployed JSON and page were independently checked; selecting Yangon yielded 340 invoices and reset restored 1,000. MySQL execution and the native .pbix file still require separate verification.

**23. Why Netlify? Is it a live data dashboard?**  
Netlify is suitable for serving static assets publicly without requiring a server or database. The site is interactive, but the bundled data is historical. Importing data changes the local browser session, not the published dataset. Updating the default dataset requires rebuilding the JSON and redeploying.

**24. What would you improve for a real production environment?**  
Use a proper transactional/line-item schema and calendar dimension, store precise money types, connect BI to a tested database using least-privilege credentials, add refresh orchestration, data quality and logging, use access controls for non-public data, and validate performance for larger datasets. Add richer analyses only after obtaining the needed data. Forecasting would need more history and an appropriate holdout evaluation.

**25. Did you use machine learning or AI in the analytics?**  
The analysis is descriptive and uses interpretable aggregation and segmentation; it does not train a prediction model. AI-assisted mentoring and implementation helped with code and deployment. Avoid claiming a model exists when there is none.

## Interview demo checklist

1. Open the [live report](https://commerceintel.netlify.app/) and identify the six KPIs.
2. Explain the top category and city, then apply and reset a city filter.
3. Explain customer type averages and payment method shares.
4. Demonstrate export for a filtered city and, if asked, import a compatible copy of the cleaned dataset.
5. Open the Python notebook, a SQL query and the DAX guide in GitHub.
6. Describe limitations and your actual contribution honestly.
