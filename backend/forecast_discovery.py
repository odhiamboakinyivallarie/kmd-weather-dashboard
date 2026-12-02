
import os
from pathlib import Path


def discover_netcdf_files():
    """
    Find all NetCDF files in the configured KMD forecast folder.
    Filenames do not need to follow a specific naming convention.
    """

    folder = Path(
        os.getenv("KMD_FORECAST_FOLDER", "")
    ).expanduser()

    if not folder.exists():
        raise FileNotFoundError(
            f"Forecast folder not found: {folder}"
        )

    files = sorted(
        file for file in folder.glob("*.nc")
        if file.is_file()
    )

    print(f"Found {len(files)} NetCDF files.")

    return files



import xarray as xr


def inspect_netcdf_file(file_path):
    """Inspect NetCDF metadata without loading all forecast data."""

    print("\n" + "=" * 60)
    print(f"FILE: {file_path.name}")
    print("=" * 60)

    try:
        with xr.open_dataset(file_path) as ds:
            print("\nDIMENSIONS:")
            print(dict(ds.sizes))

            print("\nVARIABLES:")
            for name in ds.data_vars:
                print(f"- {name}: {ds[name].dims}")

            print("\nTIME COORDINATES:")
            for name in ds.coords:
                if "time" in name.lower():
                    print(name, ds[name].values[:3])
                    print("..." if ds[name].size > 3 else "")

            print("\nGEOGRAPHIC COORDINATES:")
            for name in ds.coords:
                if name.lower() in ["lat", "latitude", "lon", "longitude"]:
                    print(name, ds[name].shape)

            print("\nGLOBAL ATTRIBUTES:")
            print(dict(ds.attrs))

    except Exception as error:
        print(f"Could not inspect file: {error}")


def classify_netcdf_file(file_path):
    """Identify a NetCDF forecast product using its metadata."""

    with xr.open_dataset(file_path) as ds:
        variables = set(ds.data_vars)
        product = ds.attrs.get("wrfout_tidy_product")

        if product == "daily":
            return "daily"

        if product == "weekly":
            return "weekly"

        if (
            {"t2", "d2m", "u10", "v10", "tp"}.issubset(variables)
            and "forecast_reference_time" in variables
        ):
            return "hourly"

        if (
            "lev_2" in ds.sizes
            and {"cldfra", "qvapor", "rainc", "rainnc"}.issubset(variables)
        ):
            return "merged_raw_wrf"

        return "unknown"

def validate_netcdf_file(file_path):
    """Check whether a NetCDF file is suitable for processing."""

    required_variables = {
        "daily": {
            "t2_mean", "t2_min", "t2_max",
            "d2m_mean", "u10_mean", "v10_mean", "tp_sum"
        },
        "weekly": {
            "t2_mean", "t2_min", "t2_max",
            "d2m_mean", "tp_sum"
        },
        "hourly": {
            "t2", "d2m", "u10", "v10", "tp"
        },
        "merged_raw_wrf": {
            "t2", "rainc", "rainnc", "u10", "v10", "qvapor"
        }
    }

    try:
        product = classify_netcdf_file(file_path)

        if product == "unknown":
            return False, "Unsupported forecast product"

        with xr.open_dataset(file_path) as ds:
            missing = required_variables[product] - set(ds.data_vars)

            if missing:
                return False, f"Missing variables: {sorted(missing)}"

            if "time" not in ds.coords:
                return False, "Missing time coordinate"

            if ds.time.size == 0:
                return False, "No forecast timestamps"

            if not ds.time.to_index().is_monotonic_increasing:
                return False, "Forecast timestamps are not ordered"

            if ds.time.to_index().has_duplicates:
                return False, "Duplicate forecast timestamps"

            if not {"lat", "lon"}.issubset(ds.coords):
                return False, "Missing latitude or longitude coordinates"

            if ds.lat.size == 0 or ds.lon.size == 0:
                return False, "Empty geographic coordinates"

            if not ds.lat.to_index().is_monotonic_increasing:
                return False, "Latitude coordinates are not ordered"

            if not ds.lon.to_index().is_monotonic_increasing:
                return False, "Longitude coordinates are not ordered"

            if product != "merged_raw_wrf":
                if "forecast_reference_time" not in ds:
                    return False, "Missing forecast reference time"

            return True, f"Valid {product} forecast"

    except Exception as error:
        return False, f"Inspection failed: {error}"


def get_latest_daily_forecast():
    """Select the newest valid daily forecast using its reference time."""

    files = discover_netcdf_files()
    daily_forecasts = []

    for file in files:
        product = classify_netcdf_file(file)

        if product != "daily":
            continue

        valid, message = validate_netcdf_file(file)

        if not valid:
            print(f"Skipping {file.name}: {message}")
            continue

        try:
            with xr.open_dataset(file) as ds:
                reference_time = ds["forecast_reference_time"].values

                daily_forecasts.append({
                    "file": file,
                    "reference_time": reference_time
                })

        except Exception as error:
            print(f"Could not read {file.name}: {error}")

    if not daily_forecasts:
        print("No valid daily forecasts found.")
        return None

    latest = max(
        daily_forecasts,
        key=lambda item: item["reference_time"]
    )

    print("\nLATEST DAILY FORECAST")
    print(f"File: {latest['file'].name}")
    print(f"Generated: {latest['reference_time']}")

    return latest["file"]


if __name__ == "__main__":
    latest_file = get_latest_daily_forecast()

    if latest_file:
        print(f"\nSelected file: {latest_file}")