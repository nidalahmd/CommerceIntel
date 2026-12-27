"""CommerceIntel ETL. Python 3 standard library only."""
import csv, datetime as dt, json, sqlite3, argparse, math
from pathlib import Path

ROOT=Path(__file__).resolve().parent
FIELDS=['invoice_id','city','category','customer_type','gender','date','time','payment','quantity','unit_price','sales','rating','gross_income']

def load(path):
    rows=[]; seen=set(); rejected=0; duplicates=0
    with open(path,encoding='utf-8-sig',newline='') as f:
        reader=csv.DictReader(f)
        if not reader.fieldnames: raise ValueError('Missing CSV header')
        for raw in reader:
            r={k.strip().lower().replace(' ', '_'): (v or '').strip() for k,v in raw.items() if k}
            try:
                date=r['date']
                for fmt in ('%m/%d/%Y','%Y-%m-%d'):
                    try: date=dt.datetime.strptime(date,fmt).date().isoformat(); break
                    except ValueError: pass
                else: raise ValueError('Invalid date')
                quantity=float(r['quantity'])
                row=dict(invoice_id=r['invoice_id'],city=r['city'],category=r['product_line'],customer_type=r['customer_type'],gender=r['gender'],date=date,time=r['time'],payment=r['payment'],quantity=int(quantity),unit_price=float(r['unit_price']),sales=float(r.get('sales') or r['total']),rating=float(r['rating']),gross_income=float(r['gross_income']))
                if (not all(row[k] for k in FIELDS[:8]) or not quantity.is_integer() or
                    not all(math.isfinite(row[k]) for k in FIELDS[8:]) or quantity<=0 or row['unit_price']<=0 or row['sales']<=0 or not 0<=row['rating']<=10 or row['gross_income']<0):
                    raise ValueError('Invalid record')
                if row['invoice_id'] in seen: duplicates+=1;continue
                seen.add(row['invoice_id']);rows.append(row)
            except (KeyError, ValueError, OverflowError, TypeError): rejected+=1
    if not rows: raise ValueError('No valid transactions found; check Kaggle CSV columns.')
    return rows, {'valid':len(rows),'rejected':rejected,'duplicates':duplicates}

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('csv',nargs='?',default=str(ROOT/'data/kaggle_preview.csv'))
    parser.add_argument('--preview',action='store_true',help='Label a partial dataset as a preview')
    a=parser.parse_args(); path=Path(a.csv)
    rows, quality=load(path)
    preview=a.preview or path.name=='kaggle_preview.csv'
    if not preview and len(rows)<1000: raise ValueError('Full deployment requires all 1,000 valid records; use --preview for samples.')
    (ROOT/'dist').mkdir(exist_ok=True)
    with sqlite3.connect(ROOT/'data/commerceintel.sqlite') as db:
        db.executescript((ROOT/'sql/schema.sql').read_text())
        db.executemany('INSERT INTO sales VALUES ('+','.join('?'*len(FIELDS))+')', ([r[k] for k in FIELDS] for r in rows))
        db.commit()
        result=db.execute('SELECT COUNT(*), ROUND(SUM(sales), 2), SUM(quantity) FROM sales').fetchone()
        assert result==(len(rows),round(sum(r['sales'] for r in rows),2),sum(r['quantity'] for r in rows))
        print('Validated SQL count, sales and units:', result)
        queries=(ROOT/'sql/analysis.sql').read_text().split(';')
        for q in queries:
            if q.strip():
                try: print('\n',db.execute(q).fetchall())
                except sqlite3.ProgrammingError: pass
    with (ROOT/'dist/data.json').open('w') as f:
        json.dump({'rows':rows,'quality':quality,'preview':preview,'name':path.name},f,separators=(',',':'))
    with (ROOT/'dist/cleaned_sales.csv').open('w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=FIELDS);w.writeheader();w.writerows(rows)
    print('ETL:',quality, 'Preview:',preview)

if __name__=='__main__': main()
