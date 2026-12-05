"""Small integration fixture for the audited height and cell-count semantics."""
import csv
import io
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
import numpy as np
from osgeo import gdal, osr

class AuditRoofHeights(unittest.TestCase):
    def test_excludes_holes_and_nodata_but_retains_zero(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp)
            raster = path/"roof.tif"
            ds = gdal.GetDriverByName("GTiff").Create(str(raster), 7, 7, 1, gdal.GDT_Float32)
            ds.SetGeoTransform([730000, 1, 0, 4395000, 0, -1])
            srs = osr.SpatialReference()
            srs.ImportFromEPSG(25830)
            ds.SetSpatialRef(srs)
            band = ds.GetRasterBand(1)
            data = np.full((7, 7), 12, dtype=np.float32)
            data[1,1] = -9999
            data[1,2] = 0
            data[3,3] = 42
            band.SetNoDataValue(-9999)
            band.WriteArray(data)
            band = ds = None
            b = {"id":"house", "height":12, "rings":[[[0,0],[7,0],[7,7],[0,7]],[[3,3],[4,3],[4,4],[3,4]]]}
            tile = path/"tile.json"
            tile.write_text(json.dumps({"buildings":[b]}))
            run = subprocess.check_output([sys.executable, str(Path(__file__).with_name("audit_roof_heights.py")), str(raster), str(tile)], text=True)
            row, = csv.DictReader(io.StringIO(run),delimiter="\t")
            self.assertEqual(row["fully_inside_cells"], "20")
            self.assertEqual(row["valid_cells"], "19")
            self.assertEqual(row["zero_cells"], "1")
            self.assertEqual(row["median_m"], "12.00")
            self.assertEqual(row["max_m"], "12.00")

if __name__ == "__main__":
    unittest.main()
