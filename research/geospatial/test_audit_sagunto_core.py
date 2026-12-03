import unittest
from pathlib import Path

from audit_sagunto_core import audit, candidates, document, inside, segment_intersection

HERE = Path(__file__).parent


class CoreAuditTest(unittest.TestCase):
    def test_bounds_are_half_open(self):
        self.assertTrue(inside((0, -2), (0, -2, 1, 0)))
        self.assertFalse(inside((1, -2), (0, -2, 1, 0)))

    def test_segments_cross_at_known_point(self):
        self.assertEqual(segment_intersection((0, 0), (4, 4), (0, 4), (4, 0)), (2, 2))
        self.assertIsNone(segment_intersection((0, 0), (4, 4), (10, 4), (10, 0)))
        self.assertIsNone(segment_intersection((0, 0), (4, 4), (0, 0), (2, 2)))

    def test_only_tagged_crossings_of_palancia_are_grouped_by_source(self):
        river = {"id": "palancia-0", "points": [(0, 2), (4, 2)]}
        row = {"id": "8:0", "osm": 8, "kind": "footway", "bridge": True, "points": [(2, 0), (2, 4)]}
        tile = {"waterways": [river], "roads": [row, {**row, "id": "8:1"},
                 {**row, "id": "9:0", "osm": 9, "bridge": False}], "rail": []}
        self.assertEqual(candidates([tile], (0, 0, 4, 4)), [{
            "network": "roads", "source_id": "8", "name": None, "kind": "footway", "crossings_xz": [(2, 2)],
        }])

    def test_release_data_links_aerial_to_detail_and_covers_all_zones(self):
        plan = document(HERE / "sagunto-core-zones.json")
        payload = audit(HERE.parents[1] / "dist", plan)
        self.assertEqual(payload["totals"]["tiles"], 36)
        self.assertGreater(payload["totals"]["building_parts"], 10000)
        self.assertGreater(payload["totals"]["roof_profiles"], 0)
        self.assertTrue(payload["zones"]["palancia-norte"]["counts"]["building_parts"])
        self.assertTrue(payload["palancia_bridge_candidates"])


if __name__ == "__main__":
    unittest.main()
