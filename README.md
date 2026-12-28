# CommerceIntel | Supermarket Sales Analytics

**End-to-end retail analytics portfolio project · Python · SQL · Power BI · Netlify**

[![Live dashboard](https://img.shields.io/badge/Live%20Dashboard-Open%20on%20Netlify-00AD9F?style=for-the-badge)](https://commerceintel.netlify.app/)
[![Python](https://img.shields.io/badge/Python-Data%20Cleaning-3776AB?style=flat-square&logo=python&logoColor=white)](pipeline.py)
[![SQL](https://img.shields.io/badge/SQL-MySQL%20%7C%20SQLite-4479A1?style=flat-square&logo=mysql&logoColor=white)](sql/)
[![Power BI](https://img.shields.io/badge/Power%20BI-DAX%20%26%20Reporting-F2C811?style=flat-square&logo=powerbi&logoColor=black)](BI_GUIDE.md)

CommerceIntel turns 1,000 historical supermarket transactions into practical insights about sales performance, product categories, geography, customer segments and payment preferences. The project documents the analytics workflow from data preparation to interactive business reporting and a public dashboard.

**[Explore the live dashboard →](https://commerceintel.netlify.app/) · [Step-by-step implementation](#step-by-step-implementation) · [Interview preparation guide](docs/INTERVIEW_GUIDE.md)**

[![Screenshot of the live CommerceIntel dashboard showing KPI cards, filters and sales trends](docs/dashboard-preview.jpg)](https://commerceintel.netlify.app/)

## Power BI Desktop report

![CommerceIntel report created in Power BI Desktop, showing DAX KPI cards, daily sales trend, product and city sales, customer segments, payment breakdown and the city slicer](docs/power-bi-desktop.webp)

*Actual screenshot of the report built in Power BI Desktop during the guided analytics workflow. The all-cities view shows 1,000 transactions and total sales of 322.97K. The custom teal theme was applied in Power BI Desktop. This is the native BI report, separate from the interactive Netlify web recreation above.*

## Business questions

- Which product categories and cities contribute the most to sales?
- How do sales change over days and months?
- Do member transactions have a higher average value than non-member transactions?
- Which payment methods are preferred?
- How do revenue, gross income, volume and customer ratings vary under different filters?

## Executive KPIs

| Metric | Validated result |
|---|---:|
| Total sales (including tax) | 322,966.75 |
| Unique invoices | 1,000 |
| Units sold | 5,510 |
| Recorded gross income | 15,379.37 |
| Average transaction value | 322.97 |
| Average rating (out of 10) | 6.97 |

Source amounts are reported without a currency symbol because the dataset's currency is not confirmed. Gross income is the recorded data field, not net profit.

## Key insights

| Evidence | Business implication |
|---|---|
| Food and beverages leads categories with 56,144.84 in sales (17.4% of total). | Monitor inventory availability and category-level demand. |
| Naypyitaw leads cities with 110,568.71 in sales; Yangon and Mandalay are closely matched. | Compare assortment and operations across branches rather than assume one city dominates. |
| Member transactions average 335.74 versus 306.37 for normal transactions. | Investigate whether loyalty benefits encourage higher transaction value; this is an association, not proof of causality. |
| E-wallet is the most common payment method (345 invoices), narrowly ahead of cash (344). | Maintain multiple payment options to support varied customer preferences. |
| February sales declined 16.4% versus January; March recovered 12.6% versus February. | Investigate calendar effects, stock and promotions before attributing the changes to a cause. |

## Analytics workflow

```mermaid
flowchart LR
    A["Kaggle CSV"] --> B["Python / pandas<br/>Clean & validate"]
    B --> C["Cleaned CSV<br/>1,000 invoices"]
    C --> D["SQL analytics<br/>MySQL script + SQLite checks"]
    C --> E["Power BI Desktop<br/>DAX, visuals & slicers"]
    C --> F["Python ETL<br/>JSON export"]
    F --> G["Interactive web report<br/>Netlify"]
```

1. **Data preparation** — normalize headers, parse dates, create calendar features, check missing values, duplicates and data ranges.
2. **SQL analysis** — aggregation, segmentation, CTEs, window functions and a reporting view. MySQL import is self-contained; the published dashboard data is independently reconciled using SQLite.
3. **Business intelligence** — create six DAX measures and build the Power BI report with filters and visualizations.
4. **Deployment** — recreate the analytical experience in a responsive web dashboard hosted on Netlify, with filters, dynamic observations, invoice search and CSV export.

## Dataset

- **Source:** [Supermarket Sales Dataset — Fares Ashraf, Kaggle](https://www.kaggle.com/datasets/faresashraf1001/supermarket-sales)
- **Coverage:** January 1 – March 30, 2019
- **Grain:** one transaction per invoice; 1,000 unique invoices
- **Geography:** three cities in Myanmar (Yangon, Mandalay, Naypyitaw)
- **Fields:** invoice, branch, city, customer type, gender, product line, price, quantity, tax, sales, date/time, payment, cost, gross income and rating; calendar features derived in Python
- The dataset is historical, not a real-time sales feed.

See [data notice](DATA_NOTICE.md) and [dataset license](DATA-LICENSE.txt) for source attribution.

## Step-by-step implementation

### 1. Extract the data from Kaggle

Download the [original dataset](https://www.kaggle.com/datasets/faresashraf1001/supermarket-sales) and load its CSV into a pandas DataFrame. The source has 17 transaction fields; the cleaned file adds five calendar features (22 fields).

```python
import pandas as pd

df = pd.read_csv("SuperMarket Analysis.csv")
df_clean = df.copy()
```

The source represents one invoice per row. Invoice ID identifies a transaction, not an individual customer. The cleaned dataset contains 1,000 unique invoices. The full cleaned CSV is included so another person can reproduce the project without a Kaggle login.

### 2. Clean and validate with Python

Normalize column names so they are consistent and easier to reference in SQL and DAX.

```python
# Standardize the column names and remove exact duplicate rows
df_clean.columns = (
    df_clean.columns.str.strip().str.lower().str.replace(" ", "_")
)
df_clean = df_clean.drop_duplicates()

# Remove whitespace from text fields
for col in df_clean.select_dtypes(include="object").columns:
    df_clean[col] = df_clean[col].str.strip()

# Check missing values and invoice uniqueness
print(df_clean.isna().sum())
assert df_clean["invoice_id"].is_unique
```

The pipeline checks required fields, valid dates, positive integer quantities, positive sales and unit prices, finite numeric values, nonnegative gross income and ratings from 0 to 10. Duplicate invoice IDs keep the first valid row; this avoids double counting when an invoice is duplicated at the dataset's stated transaction grain. The final web build accepted 1,000 rows, rejected zero and removed zero duplicate invoice IDs.

### 3. Engineer time features

Dates were converted into a date type, then used to derive calendar features for trend analysis and filtering.

```python
df_clean["date"] = pd.to_datetime(df_clean["date"], errors="raise")
df_clean["year"] = df_clean["date"].dt.year
df_clean["month"] = df_clean["date"].dt.month_name()
df_clean["month_number"] = df_clean["date"].dt.month
df_clean["day"] = df_clean["date"].dt.day
df_clean["day_of_week"] = df_clean["date"].dt.day_name()
df_clean.to_csv("cleaned_supermarket_sales.csv", index=False)
```

Month number allows chronological sorting in the Power BI report. The reproducible [companion notebook](notebooks/commerceintel_data_preparation.ipynb) shows data preparation and validation; it is not the original Colab notebook.

### 4. Create the SQL layer and analyze business metrics

The project's original local MySQL CSV import encountered a file-access error. The included [MySQL script](sql/CommerceIntel_MySQL.sql) solves the file-path dependency by embedding all 1,000 transactions. It creates the `commerceintel` database and `sales` table, upserts records by the primary key, runs business queries and creates the reporting view `vw_sales_dashboard`.

- **Primary key:** `invoice_id` prevents duplicate transaction IDs.
- **Data types:** VARCHAR for identifiers and categories, DATE for transaction date, INT for quantities, DECIMAL for monetary values in MySQL.
- **Aggregations:** SUM, AVG, COUNT, and GROUP BY calculate KPIs and compare categories, cities, customer types and payment methods.
- **CTE and window function:** `LAG` compares sales with the preceding month; `NULLIF` prevents a divide-by-zero error. The first observed month has no previous value.
- **Reporting view:** exposes reusable transaction-level fields without duplicating the source records.
- The separate SQLite build uses an equivalent normalized table, constraints and indexes on date and city/category. It executes the analytical SQL and reconciles row count, sales and units with Python.

Example business SQL (works in MySQL and SQLite):

```sql
-- Which city has the highest total sales?
SELECT city, COUNT(*) AS transactions,
       ROUND(SUM(sales), 2) AS total_sales
FROM sales
GROUP BY city
ORDER BY total_sales DESC;
```

A single transaction fact table is sufficient here; the project does not require JOINs. The MySQL script is prepared but has not been verified on a running MySQL instance. The SQLite analysis was successfully executed. Power BI uses the cleaned CSV directly, rather than a live database connection.

### 5. Import into Power BI and build the DAX measures

Open Power BI Desktop, select **Get Data → Text/CSV**, import the cleaned dataset, rename the table to `Sales`, and verify date, numeric and categorical data types in Power Query. Then add six explicit DAX measures. Each one responds to the active filter context.

```dax
Total Sales = SUM(Sales[sales])
Total Transactions = DISTINCTCOUNT(Sales[invoice_id])
Total Quantity = SUM(Sales[quantity])
Total Gross Income = SUM(Sales[gross_income])
Average Transaction Value = DIVIDE([Total Sales], [Total Transactions], 0)
Average Rating = AVERAGE(Sales[rating])
```

`DISTINCTCOUNT` measures unique invoices rather than arbitrary row count; `DIVIDE` safely handles a zero denominator. The average rating is the mean of transaction-level ratings, not an average of city averages.

| Visual | Power BI field(s) | Business question |
|---|---|---|
| KPI cards | All six measures | What is overall performance? |
| Daily trend line | Date, Total Sales | When do sales peak or decline? |
| Product bar chart | Product line, Total Sales | What category leads in sales? |
| City column chart | City, Total Sales | How do locations compare? |
| Payment donut chart | Payment, Total Transactions | Which payment option is most used? |
| Customer segmentation bar | Customer type, Average Transaction Value | Do member transactions have higher value? |

The native Power BI report includes a city slicer; the companion web dashboard adds month, product category, customer type and payment method filters. The [Power BI guide](BI_GUIDE.md) includes the complete report-building steps. The Power BI Desktop report was created separately and is not embedded in the web application; the actual Desktop report screenshot is included above, while the native workbook has not yet been uploaded.

### 6. Build the interactive web dashboard

The web application reproduces the Power BI metrics, with extra functionality.

- **Python ETL:** [pipeline.py](pipeline.py) accepts the cleaned or original-schema CSV, validates and normalizes the required fields, loads SQLite, executes SQL, checks totals, then writes dashboard JSON and a normalized CSV. Its deploy build requires at least 1,000 valid records unless preview mode is explicitly selected.
- **HTML and CSS:** [dist/index.html](dist/index.html) and [dist/style.css](dist/style.css) define the dashboard layout, responsive panels and styling.
- **JavaScript:** [dist/app.js](dist/app.js) loads `dist/data.json`, derives filter choices and maintains the active dataset. When a filter changes, `update()` selects matching rows and recomputes the six KPIs, charts and observations. The daily trend is drawn with SVG, ranked bars with CSS and the donut with a conic gradient.
- **Slicers:** month, city, product category, customer type and payment method. For example, selecting Yangon reduces the dataset to 340 transactions and 106,200.37 in sales; reset restores the 1,000 invoices.
- **Transaction explorer:** searchable, newest-first transaction rows with pagination. Search affects the table, not the KPI calculations.

This architecture does not require database credentials or a running backend for the public demo. A live production system would need a different data access and refresh strategy.

### 7. Understand CSV import and export

| Feature | How it works | Why it is useful |
|---|---|---|
| Import Kaggle CSV | Reads an uploaded file locally using the browser File API (25 MB limit), handles quoted CSV fields, normalizes headers, validates required data and deduplicates invoice IDs. A valid import rebuilds the dashboard; an invalid import keeps the previous dataset. | Reuse the analysis with another compatible supermarket-sales file. |
| Export CSV | Serializes the normalized transaction rows selected by the five dropdown filters. Downloads a CSV using a browser Blob; quotes fields and guards common formula-like text prefixes. | Continue detailed analysis in Excel, Python or another BI tool. |

Compatible import fields include invoice ID, city, product line/category, customer type, gender, date, time, payment, quantity, unit price, sales/total, rating and gross income. The app accepts the original Kaggle schema and the supplied cleaned file, not arbitrary CSV schemas. Imports stay in browser memory and are not uploaded to Netlify; refreshing restores the bundled dataset. Export includes all rows matching the dropdowns, not only the current table page or search query.

### 8. Deploy and verify

The application is served as static files by Netlify. The configuration [netlify.toml](netlify.toml) publishes the `dist` directory. The production deployment was checked at [commerceintel.netlify.app](https://commerceintel.netlify.app/); its page and JSON were accessible and the city filter worked.

- Python tests validate both the public sample and the full dataset.
- JavaScript tests verify CSV parsing, invalid input handling, duplicate IDs, city and member counts, and aggregated totals.
- The Python builder asserts that SQLite agrees with Python on count, rounded total sales and unit quantity.
- The hosted full-data KPIs were checked against the Power BI report's displayed metrics. Amounts are rounded for presentation; SQLite and JavaScript use floating point, so a financial-grade system should enforce consistent decimal or minor-unit precision.

The public site is interactive, not a live sales feed: when the default dataset changes, rebuild the JSON and redeploy. Browser imports do not overwrite the published data.

## Interview preparation

**[Read the full 25-question interview guide](docs/INTERVIEW_GUIDE.md)** — includes a 60-second pitch, technical questions on Python, SQL, DAX, ETL, import/export, security and hosting, business findings, limitations, and a live demo checklist.

Be accurate about contributions: the Python cleaning and Power BI report were built as guided learning exercises; AI assistance prepared the SQL script, created the public web application and helped document and deploy it. This is descriptive analytics, not a trained machine learning model.

## Repository structure

| Path | Purpose |
|---|---|
| [notebooks/](notebooks/) | Reproducible pandas data-cleaning and verification companion |
| [data/cleaned_supermarket_sales.csv](data/cleaned_supermarket_sales.csv) | Full 1,000-row cleaned dataset |
| [sql/CommerceIntel_MySQL.sql](sql/CommerceIntel_MySQL.sql) | MySQL schema, embedded records, queries and reporting view |
| [sql/schema.sql](sql/schema.sql) + [analysis.sql](sql/analysis.sql) | SQLite schema and independently executable analytics |
| [BI_GUIDE.md](BI_GUIDE.md) | Power BI field setup, exact DAX measures and visual mapping |
| [docs/power-bi-desktop.webp](docs/power-bi-desktop.webp) | Actual Power BI Desktop report screenshot |
| [docs/INTERVIEW_GUIDE.md](docs/INTERVIEW_GUIDE.md) | 25 technical and business interview questions with answers |
| [pipeline.py](pipeline.py) | Validated ETL, reconciliation and dashboard JSON generation |
| [dist/](dist/) | Static web application and dashboard exports |
| [tests/](tests/) | Python and JavaScript validation tests |
| [netlify.toml](netlify.toml) | Netlify deployment configuration |

## Reproduce the project

### 1. Python data preparation and web build

Python 3.9+ is sufficient for the web pipeline; pandas is needed only for the optional notebook.

```bash
python pipeline.py data/cleaned_supermarket_sales.csv
python package_source.py
python -m http.server 8000 --directory dist
```

Open [http://localhost:8000](http://localhost:8000) to explore the dashboard locally. No API keys, database passwords or web framework are required.

### 2. MySQL (optional local database)

Open [the MySQL script](sql/CommerceIntel_MySQL.sql) in MySQL Workbench 8.0+ and run it in a local development database. The script embeds all 1,000 records, so a CSV file import path is not required. It creates the `commerceintel` database, upserts invoices, runs business queries, and creates `vw_sales_dashboard`.

The MySQL script was generated from the validated CSV; execution on MySQL has not yet been independently verified. The SQLite build and KPI reconciliation were successfully tested.

### 3. Power BI report

Import the supplied cleaned CSV, rename the table to `Sales` and follow the [Power BI build guide](BI_GUIDE.md) for the six measures, charts and slicers. The native Power BI Desktop report was built separately; the .pbix file has not been added to this repository.

### 4. Test

```bash
python -m unittest discover -s tests
node tests/dashboard.test.js
```

Checks cover invoice uniqueness, counts, validated sales and volume, CSV parsing, and dataset aggregation. The live deployment was also checked for matching totals and working city filtering.

## Limitations and next steps

- The live site is a web recreation of the Power BI report, not a Power BI embed.
- This is descriptive analysis of a three-month historical dataset, not a forecast or causal study.
- No unique customer ID is provided, so transaction counts cannot be reported as distinct customer counts.
- Verify the MySQL import locally and add the native Power BI workbook for a fully documented BI handoff.

---

**Portfolio project by Nidal Ahammed T** · [GitHub profile](https://github.com/nidalahmd) · [Live dashboard](https://commerceintel.netlify.app/)
