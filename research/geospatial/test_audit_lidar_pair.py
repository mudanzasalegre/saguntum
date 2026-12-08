import unittest

import numpy as np
from osgeo import gdal, ogr, osr

from audit_lidar_pair import grid, enclosed, sample, values


def shape(wkt):
    return ogr.CreateGeometryFromWkt(wkt)


def dataset(array, *, x=733000, pixel=.5, epsg=25830, nodata=-9999):
    ds = gdal.GetDriverByName("MEM").Create("", array.shape[1], array.shape[0], 1, gdal.GDT_Float32)
    ds.SetGeoTransform((x, pixel, 0, 4396000, 0, -pixel))
    crs = osr.SpatialReference()
    crs.ImportFromEPSG(epsg)
    ds.SetSpatialRef(crs)
    b = ds.GetRasterBand(1)
    b.SetNoDataValue(nodata)
    b.WriteArray(array)
    return ds


class AuditLidarPairTest(unittest.TestCase):
    def setUp(self):
        self.data = np.full((4, 4), 60., dtype=np.float32)
        self.ds = dataset(self.data)
        self.ref = grid(self.ds, "MDT")
        self.square = shape("POLYGON ((733000 4396000,733002 4396000,733002 4395998,"
                            "733000 4395998,733000 4396000))")

    def test_exact_pixel_inside_respects_holes_not_centers(self):
        with_hole = shape("POLYGON ((733000 4396000,733002 4396000,733002 4395998,"
                          "733000 4395998,733000 4396000),"
                          "(733000.55 4395999.45,733000.65 4395999.45,733000.65 4395999.35,"
                          "733000.55 4395999.35,733000.55 4395999.45))")
        selected = [(r, c) for r, c, _, _ in enclosed(with_hole, *self.ref)]
        self.assertEqual(len(selected), 15)
        self.assertNotIn((1, 1), selected)

    def test_valid_pairs_zeros_and_negatives_remain_separate(self):
        t = self.data.copy()
        s = t + 9
        s[0, 0], t[1, 0], s[1, 1], s[1, 2] = -9999, -9999, 60, 59
        result = sample(self.square, self.ref, values(dataset(s)), values(dataset(t)))
        self.assertEqual(result["counts"], dict(full_cells=16, valid_surface=15, valid_ground=15,
                                               valid_pair=14, negative_pair=1, near_zero_pair=1))
        self.assertEqual(result["statistics"]["mds_minus_mdt_m"]["p50"], 9)
        self.assertEqual(len(result["supported_cells"]), 14)

    def test_grid_refuses_coarse_or_wrong_crs_and_crop_refuses_partial_shape(self):
        for params in ({"pixel": 2.5}, {"epsg": 32630}):
            with self.assertRaises(ValueError):
                grid(dataset(self.data, **params), "MDT")
        self.assertNotEqual(self.ref, grid(dataset(self.data, x=733000.25), "MDS"))
        wrong = shape("POLYGON ((732999.9 4396000,733002 4396000,733002 4395998,"
                      "733000 4395998,732999.9 4396000))")
        with self.assertRaisesRegex(ValueError, "whole exact footprint"):
            list(enclosed(wrong, *self.ref))


if __name__ == "__main__":
    unittest.main()
