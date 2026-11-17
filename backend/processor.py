
from pathlib import Path

import pandas as pd
from shapely.geometry import Point
from shapely.strtree import STRtree

from county_mapper import load_counties
import xarray as xr

# Location of the KMD forecast files
FORECAST_FOLDER = Path(
    r"C:\Users\Kodero\OneDrive\Desktop\kmd weather forecast"
)

NETCDF_FOLDER = Path(
    r"C:\Users\Kodero\Downloads\forecast"
)
# --------------------------------------------------
# 1. LOAD THE LATEST FORECAST DATA
# --------------------------------------------------
def load_latest_forecast():

    file_path = get_latest_forecast_file()

    print("Opening NetCDF forecast...")

    ds = xr.open_dataset(file_path)

    required_variables = [
        "t2_mean",
        "t2_min",
        "t2_max",
        "d2m_mean",
        "u10_mean",
        "v10_mean",
        "tp_sum"
    ]

    missing = [
        variable for variable in required_variables
        if variable not in ds.data_vars
    ]

    if missing:
        ds.close()
        raise ValueError(
            f"Missing NetCDF variables: {missing}"
        )

    print("Extracting weather variables...")

    temperature = ds["t2_mean"] - 273.15
    dewpoint = ds["d2m_mean"] - 273.15

    wind_speed = (
        (ds["u10_mean"] ** 2 + ds["v10_mean"] ** 2) ** 0.5
    )

    humidity = 100 * __import__("numpy").exp(
        (17.625 * dewpoint) / (243.04 + dewpoint)
        -
        (17.625 * temperature) / (243.04 + temperature)
    )

    humidity = humidity.clip(min=0, max=100)

    weather = xr.Dataset({
        "rain": ds["tp_sum"],
        "min_temp": ds["t2_min"] - 273.15,
        "max_temp": ds["t2_max"] - 273.15,
        "wind_speed": wind_speed,
        "humidity": humidity
    })

    weather = weather.to_dataframe().reset_index()

    ds.close()

    print("NetCDF processing complete.")
    print("Weather records:", len(weather))
    print("Forecast dates:", weather["time"].nunique())

    return weather
def get_latest_forecast_file():

    files = list(
        NETCDF_FOLDER.glob("wrf_daily_*.nc")
    )

    if not files:
        raise FileNotFoundError(
            "No daily NetCDF forecast files found."
        )

    latest_file = max(
        files,
        key=lambda file: file.name
    )

    print("Selected forecast:", latest_file.name)

    return latest_file


# --------------------------------------------------
# 2. ASSIGN WEATHER GRID POINTS TO COUNTIES
# --------------------------------------------------

def assign_counties(weather):
    counties = load_counties()

    geometries = [
        county["geometry"] for county in counties
    ]

    names = [
        county["name"] for county in counties
    ]

    tree = STRtree(geometries)

    # Each grid coordinate only needs to be assigned once
    unique_points = weather[
        ["lon", "lat"]
    ].drop_duplicates().copy()

    def find_county(row):

        point = Point(row["lon"], row["lat"])

        possible_matches = tree.query(point)

        for index in possible_matches:

            index = int(index)

            if geometries[index].covers(point):
                return names[index]

        return None

    unique_points["county"] = unique_points.apply(
        find_county,
        axis=1
    )

    # Attach the county assignment to every forecast date
    weather = weather.merge(
        unique_points,
        on=["lon", "lat"],
        how="left"
    )

    return weather


# --------------------------------------------------
# 3. CREATE A WEATHER SUMMARY FOR EACH COUNTY
# --------------------------------------------------

def create_county_summary(weather):

    matched = weather.dropna(
        subset=["county"]
    )

    # Calculate weather averages for each county and forecast date
    summary = (
        matched.groupby(["time", "county"])
        .agg(
            rainfall=("rain", "mean"),
            min_temp=("min_temp", "mean"),
            max_temp=("max_temp", "mean"),
            wind_speed=("wind_speed", "mean"),
            humidity=("humidity", "mean"),
            grid_points=("county", "count")
        )
        .reset_index()
    )

    # Format forecast dates
    summary["time"] = pd.to_datetime(
        summary["time"]
    ).dt.strftime("%Y-%m-%d")

    # Load all 47 counties
    all_counties = load_counties()

    county_list = pd.DataFrame({
        "county": [
            county["name"] for county in all_counties
        ]
    })

    # Generate every county/date combination
    dates = summary["time"].drop_duplicates()

    county_list["_key"] = 1

    date_list = pd.DataFrame({
        "time": dates
    })

    date_list["_key"] = 1

    all_combinations = county_list.merge(
        date_list,
        on="_key"
    ).drop(columns="_key")

    # Include counties without forecast data
    summary = all_combinations.merge(
        summary,
        on=["time", "county"],
        how="left"
    )

    return summary
# --------------------------------------------------
# 4. RUN AND TEST THE PROCESSING
# --------------------------------------------------

if __name__ == "__main__":

    print("Loading KMD NetCDF forecast data...")

    forecast = load_latest_forecast()

    print("Assigning grid points to counties...")

    forecast = assign_counties(forecast)

    print("Creating county-level summaries...")

    county_summary = create_county_summary(forecast)

    print("\nFORECAST PROCESSING COMPLETE")
    print("------------------------------")

    print("Total weather records:", len(forecast))
    print("Forecast dates:", forecast["time"].nunique())

    print(
        "Records assigned to counties:",
        forecast["county"].notna().sum()
    )

    print(
        "Unmatched records:",
        forecast["county"].isna().sum()
    )

    print("\nCOUNTY SUMMARY")
    print("------------------------------")

    print("Total summary records:", len(county_summary))

    print("\nSAMPLE COUNTY FORECASTS")

    print(
        county_summary.head(15).to_string(index=False)
    )

    print("\nMISSING WEATHER VALUES")

    print(
        county_summary[
            county_summary["grid_points"].isna()
        ][["time", "county"]].to_string(index=False)
    )