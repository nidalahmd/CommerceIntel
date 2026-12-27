# Power BI report — CommerceIntel

## Import
1. Open Power BI Desktop and use **Get Data → Text/CSV**.
2. Select `data/cleaned_supermarket_sales.csv`. Rename the table `Sales`.
3. In Power Query, verify invoice_id and categories as Text; date as Date; time as Time; quantity, year, month_number, day as Whole Number; monetary fields and rating as Decimal Number. Close & Apply.

## DAX measures

```dax
// Aggregate recorded sales inclusive of tax
Total Sales = SUM(Sales[sales])

// Count unique invoices, not individual customers
Total Transactions = DISTINCTCOUNT(Sales[invoice_id])

Total Quantity = SUM(Sales[quantity])

// Recorded gross income, not net profit
Total Gross Income = SUM(Sales[gross_income])

Average Transaction Value = DIVIDE([Total Sales], [Total Transactions], 0)

Average Rating = AVERAGE(Sales[rating])
```

Create each measure separately. Add the six measures to the Card visual. Validate the full report against the six metrics in the README.

## Visual mappings

| Visual | Category / axis | Value |
|---|---|---|
| Daily sales line | date (day-level, not year) | Total Sales |
| Product category bar | product_line | Total Sales |
| City column | city | Total Sales |
| Payment donut | payment | Total Transactions |
| Customer type bar | customer_type | Average Transaction Value |

Add slicers for city, product_line, customer_type and month. Sort month by month_number. Confirm the filters change the KPI values; clear filters to restore 1,000 invoices. The hosted web dashboard additionally supports payment filtering, a searchable invoice table and CSV export.

Save the report as `CommerceIntel.pbix`. The workbook is not currently part of this repository.
