# CommerceIntel

A retail sales analytics project based on 1,000 supermarket transactions from January to March 2019.

**[Live dashboard](https://commerceintel.netlify.app/)** | [Dataset (Kaggle)](https://www.kaggle.com/datasets/faresashraf1001/supermarket-sales)

## Project workflow

- **Python:** Data cleaning, validation and date-based features.
- **SQL:** Sales analysis using SQLite, with a MySQL script included.
- **Power BI:** Sales KPIs, trends, category performance, customer analysis and city filters.
- **Web dashboard:** An interactive dashboard using the cleaned data, hosted on Netlify.

## Power BI report

![Power BI Desktop report](docs/power-bi-desktop.webp)

## Web dashboard

[![Live CommerceIntel dashboard](docs/dashboard-preview.jpg)](https://commerceintel.netlify.app/)

The web version includes interactive filters, transaction search and CSV import/export. It is a separate dashboard, not a Power BI embed.

## Key findings

- Total sales: **322,966.75** across 1,000 transactions.
- Food and beverages was the highest-selling product category.
- Naypyitaw recorded the highest sales among the three cities.
- Member transactions had a higher average value than non-member transactions.

## Project files

- [Data preparation notebook](notebooks/commerceintel_data_preparation.ipynb)
- [Cleaned dataset](data/cleaned_supermarket_sales.csv)
- [SQL analysis](sql/)
- [Power BI measures and charts](BI_GUIDE.md)
- [Web dashboard](dist/)

## Run locally

```bash
python pipeline.py data/cleaned_supermarket_sales.csv
python -m http.server 8000 --directory dist
```

Open `http://localhost:8000`.
