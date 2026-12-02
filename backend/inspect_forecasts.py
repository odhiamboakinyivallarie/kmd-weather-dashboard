
from pathlib import Path
import xarray as xr

folder = Path(r"C:\Users\Kodero\Downloads\forecast")

for file in sorted(folder.glob("*.nc")):
    print("\n" + "=" * 50)
    print("FILE:", file.name)

    try:
        with xr.open_dataset(file) as ds:
            print("VARIABLES:", list(ds.data_vars))
            print("DIMENSIONS:", dict(ds.sizes))
            print("COORDINATES:", list(ds.coords))

    except Exception as error:
        print("Could not read file:", error)
