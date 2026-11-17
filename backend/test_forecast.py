
from pathlib import Path
import pandas as pd

# Folder containing the KMD forecast files
FORECAST_FOLDER = Path(
    r"C:\Users\Kodero\OneDrive\Desktop\kmd weather forecast"
)

if not FORECAST_FOLDER.exists():
    print("Forecast folder not found!")

else:
    files = sorted(FORECAST_FOLDER.glob("*.txt"))

    print(f"Found {len(files)} forecast files.\n")

    for file in files:
        print("=" * 50)
        print("FILE:", file.name)

        # Check the first line to determine whether it has headers
        with open(file, "r") as f:
            first_line = f.readline().strip().lower()

        has_header = "lon" in first_line and "lat" in first_line

        # Read the file without losing its first data row
        if has_header:
            weather = pd.read_csv(file, sep=r"\s+")
        else:
            weather = pd.read_csv(file, sep=r"\s+", header=None)

        print("Rows:", len(weather))
        print("Columns:", len(weather.columns))
        print("Has header:", has_header)
        print("\nFirst two records:")
        print(weather.head(2))
        print()
