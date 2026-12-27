import sys, unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from pipeline import load

class PipelineTests(unittest.TestCase):
    def test_public_preview(self):
        rows,quality=load(ROOT/'data/kaggle_preview.csv')
        self.assertEqual(quality,{'valid':50,'rejected':0,'duplicates':0})
        self.assertEqual(round(sum(r['sales'] for r in rows),2),18081.89)
        self.assertEqual(sum(r['quantity'] for r in rows),278)
        self.assertEqual(len(set(r['invoice_id'] for r in rows)),50)
        self.assertEqual({r['city'] for r in rows},{'Mandalay','Yangon','Naypyitaw'})

    def test_full_dataset(self):
        rows,quality=load(ROOT/'data/cleaned_supermarket_sales.csv')
        self.assertEqual(quality,{'valid':1000,'rejected':0,'duplicates':0})
        self.assertEqual(len({r['invoice_id'] for r in rows}),1000)
        self.assertEqual(round(sum(r['sales'] for r in rows),2),322966.75)
        self.assertEqual(round(sum(r['gross_income'] for r in rows),2),15379.37)
        self.assertEqual(sum(r['quantity'] for r in rows),5510)
        self.assertEqual(round(sum(r['rating'] for r in rows)/1000,2),6.97)

if __name__=='__main__':unittest.main()
