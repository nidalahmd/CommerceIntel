"""Recreate the downloadable, portable project archive."""
from pathlib import Path
import zipfile
root=Path(__file__).resolve().parent
files=['README.md','docs/dashboard-preview.jpg','notebooks/commerceintel_data_preparation.ipynb','BI_GUIDE.md','DATA_NOTICE.md','DATA-LICENSE.txt','pipeline.py','package_source.py','data/kaggle_preview.csv','data/cleaned_supermarket_sales.csv','netlify.toml','sql/CommerceIntel_MySQL.sql','sql/schema.sql','sql/analysis.sql','tests/test_pipeline.py','tests/dashboard.test.js','dist/index.html','dist/style.css','dist/app.js','dist/data.json','dist/cleaned_sales.csv']
with zipfile.ZipFile(root/'dist/commerceintel-source.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f in files:z.write(root/f,f)
