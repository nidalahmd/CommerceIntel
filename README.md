# CommerceIntel | Supermarket Sales Analytics

**End-to-end retail analytics portfolio project · Python · SQL · Power BI · Netlify**

[![Live dashboard](https://img.shields.io/badge/Live%20Dashboard-Open%20on%20Netlify-00AD9F?style=for-the-badge)](https://commerceintel.netlify.app/)
[![Python](https://img.shields.io/badge/Python-Data%20Cleaning-3776AB?style=flat-square&logo=python&logoColor=white)](pipeline.py)
[![SQL](https://img.shields.io/badge/SQL-MySQL%20%7C%20SQLite-4479A1?style=flat-square&logo=mysql&logoColor=white)](sql/)
[![Power BI](https://img.shields.io/badge/Power%20BI-DAX%20%26%20Reporting-F2C811?style=flat-square&logo=powerbi&logoColor=black)](BI_GUIDE.md)

CommerceIntel turns 1,000 historical supermarket transactions into practical insights about sales performance, product categories, geography, customer segments and payment preferences. The project documents the analytics workflow from data preparation to interactive business reporting and a public dashboard.

**[Explore the live dashboard →](https://commerceintel.netlify.app/)**

[![Screenshot of the live CommerceIntel dashboard showing KPI cards, filters and sales trends](docs/dashboard-preview.jpg)](https://commerceintel.netlify.app/)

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

## Repository structure

| Path | Purpose |
|---|---|
| [notebooks/](notebooks/) | Reproducible pandas data-cleaning and verification companion |
| [data/cleaned_supermarket_sales.csv](data/cleaned_supermarket_sales.csv) | Full 1,000-row cleaned dataset |
| [sql/CommerceIntel_MySQL.sql](sql/CommerceIntel_MySQL.sql) | MySQL schema, embedded records, queries and reporting view |
| [sql/schema.sql](sql/schema.sql) + [analysis.sql](sql/analysis.sql) | SQLite schema and independently executable analytics |
| [BI_GUIDE.md](BI_GUIDE.md) | Power BI field setup, exact DAX measures and visual mapping |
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
