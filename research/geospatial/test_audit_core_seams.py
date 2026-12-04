import unittest
from audit_core_seams import audit,seam


class SeamTests(unittest.TestCase):
    def records(self, *items):
        return [("roads",dict(id=str(i),osm=source,points=points))
                for i,(source,points) in enumerate(items)]
    def test_grid(self):
        plan={"bounds_xz":[2000,-2500,5000,500],"sector_size_m":500}
        self.assertEqual(seam(20,21,plan),(0,3000,-1000,-500))
        self.assertEqual(seam(14,20,plan),(1,-1000,2500,3000))
        for a,b in [(0,1),(6,7),(20,22),(20,20),(36,37)]:
            with self.assertRaises(ValueError): seam(a,b,plan)
    def test_same_id_tiled_and_through(self):
        rows,_=audit(self.records((1,[[-2,5],[0,5]]),(1,[[0,5],[2,5]]),
                                  (2,[[-2,7],[2,9]])),(0,0,0,20))
        self.assertEqual([x["join"] for x in rows],[True,True])
        self.assertEqual(rows[1]["along_m"],8)
    def test_nothing_inferred_from_id_or_collinear(self):
        spec=self.records((1,[[-2,5],[0,5]]),(1,[[0,6],[2,6]]),
                          (2,[[0,5],[2,5]]),(3,[[0,2],[0,3]]),
                          (4,[[-1,0],[1,0]]))
        rows,collinear=audit(spec,(0,0,0,20))
        self.assertEqual(len(rows),3)
        self.assertFalse(any(x["join"] for x in rows))
        self.assertEqual(collinear,[("roads","3")])
    def test_height_not_imputed(self):
        spec=[("roads",dict(id="r1",osm=5,points=[[-1,4],[0,4]],deck=[5,6])),
              ("roads",dict(id="r2",osm=5,points=[[0,4],[3,4]],deck=[6.25,8])),
              ("rail",dict(id=5,points=[[-1,4],[1,4]]))]
        rows,_=audit(spec,(0,0,0,10))
        self.assertIsNone(rows[0]["deck_max_delta_m"])
        self.assertEqual(rows[1]["deck_max_delta_m"],.25)


if __name__=="__main__":
    unittest.main()
