import json,sys,tempfile,unittest
from pathlib import Path
from PIL import Image
sys.path.insert(0,str(Path(__file__).resolve().parent))
from facade_evidence import SCHEMA,build,checked_image,sha

class FacadeEvidenceTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.root=Path(self.tmp.name);self.images=self.root/'images';self.images.mkdir();self.img=self.images/'photo.png';Image.new('RGB',(100,80),(175,90,35)).save(self.img)
        self.inventory=self.root/'inventory.json';self.inventory.write_text(json.dumps({'buildings':[{'id':'cat-a'}]}));self.manifest=self.root/'source.json'
        self.row={'id':'photo-a','building_id':'cat-a','facade_key':'south','provider':'own','license':'CC-BY-4.0','rights_confirmed':True,'privacy_reviewed':True,'attribution':'Photographer A','capture_date':'2026-01-01','image':'photo.png','sha256':sha(self.img),'quad_px':[[10,10],[90,12],[88,70],[12,68]],'facade_width_m':2,'facade_height_m':1.5}
    def tearDown(self):self.tmp.cleanup()
    def test_build_rectifies_and_preserves_credit(self):
        self.manifest.write_text(json.dumps({'schema':SCHEMA,'photos':[self.row]}));out=self.root/'pack';r=build(self.inventory,self.manifest,self.images,out);self.assertEqual(r['building_parts'],1);row=r['photos'][0];self.assertEqual(row['texture_sha256'],sha(out/row['texture']));self.assertEqual(row['attribution'],'Photographer A');self.assertEqual(Image.open(out/row['texture']).size,(256,192));self.assertEqual(row['binding'],'manual review required; not yet rendered')
    def test_google_rejected(self):
        with self.assertRaisesRegex(ValueError,'Google imagery'):checked_image(self.images,{**self.row,'source_url':'https://maps.google.com/'},{'cat-a'})
    def test_invalid_hash_or_part(self):
        with self.assertRaisesRegex(ValueError,'SHA256'):checked_image(self.images,{**self.row,'sha256':'0'*64},{'cat-a'})
        with self.assertRaisesRegex(ValueError,'Unknown building'):checked_image(self.images,self.row,{'cat-b'})
    def test_rights_and_share_alike(self):
        with self.assertRaisesRegex(ValueError,'Rights/privacy'):checked_image(self.images,{**self.row,'privacy_reviewed':False},{'cat-a'})
        with self.assertRaisesRegex(ValueError,'Mapillary license'):checked_image(self.images,{**self.row,'provider':'mapillary','source_url':'https://www.mapillary.com/app/?pKey=1'},{'cat-a'})

if __name__=='__main__':unittest.main()
