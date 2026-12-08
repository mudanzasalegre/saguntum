import unittest
from urllib.parse import parse_qs, urlparse

from osgeo import ogr
from prepare_sector21_batches import osm_overlaps, priority, wms_urls, zone


class Sector21Batches(unittest.TestCase):
    def test_cells_match_their_review_groups(self):
        self.assertEqual([zone(c) for c in ("D1", "C4", "E3", "D5")],
                         ["norte", "oeste", "centro-este", "sur"])
        for c in ("A0", "E6", "C03", "AA"):
            with self.assertRaises(ValueError):
                zone(c)

    def test_wms_batch_keeps_axis_order_and_bounds(self):
        urls = wms_urls([733014, 4395580, 733450, 4395900])
        q = parse_qs(urlparse(urls["icv_2025"]).query)
        self.assertEqual(q["BBOX"], ["733014,4395580,733450,4395900"])
        self.assertEqual(q["SRS"], ["EPSG:25830"])
        self.assertLessEqual(max(int(q[key][0]) for key in ("WIDTH", "HEIGHT")), 1600)
        self.assertTrue(all(f"LAYERS=PNOA{year}" in urls[f"pnoa_{year}"] for year in (2021, 2024)))

    def test_partial_duplicate_is_not_equivalent_footprints(self):
        candidate = ogr.CreateGeometryFromWkt("POLYGON ((0 0, 4 0, 4 4, 0 4, 0 0))")
        big = ogr.CreateGeometryFromWkt("POLYGON ((-2 -2, 6 -2, 6 6, -2 6, -2 -2))")
        far = ogr.CreateGeometryFromWkt("POLYGON ((9 9, 10 9, 10 10, 9 10, 9 9))")
        found = osm_overlaps(candidate, {"1": (big.GetEnvelope(), big), "2": (far.GetEnvelope(), far)})
        self.assertEqual(found, [{"osm":"1", "pct_of_candidate":100, "pct_of_osm":25}])
        self.assertEqual(priority(found, 8, 8, None, 0)[0], "trace_render_identity")

    def test_historical_relief_is_triage_not_authorization(self):
        h = {"valid_cells":"12", "zero_cells":"0", "median_m":"8.1"}
        self.assertEqual(priority([], 8, 8, h, .04), ("compare_first", []))
        for args in [(None, 8, h, .04), (8, 6, h, .04), (8, 8, h, .8), (8, 8, None, .04)]:
            self.assertEqual(priority([], *args)[0], "needs_extra_evidence")
        self.assertEqual(priority([], 8, 8, {**h, "zero_cells":"1"}, .04)[0],
                         "needs_extra_evidence")


if __name__ == "__main__":
    unittest.main()
