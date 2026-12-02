
import numpy as np
import pandas as pd
import xarray as xr

from datetime import datetime, timezone

from shapely.geometry import Point
from shapely.strtree import STRtree
from shapely.ops import unary_union

from county_mapper import load_counties
from forecast_discovery import get_latest_daily_forecast


def get_latest_forecast_file():
    latest_file = get_latest_daily_forecast()

    if latest_file is None:
        raise FileNotFoundError("No valid daily forecast files found.")

    print("Selected forecast:", latest_file.name)
    return latest_file


def load_latest_forecast():
    print("Opening NetCDF forecast...")

    file_path = get_latest_forecast_file()
    ds = xr.open_dataset(file_path)

    try:
        print("Extracting weather variables...")

        required_variables = [
            "t2_mean",
            "t2_min",
            "t2_max",
            "d2m_mean",
            "u10_mean",
            "v10_mean",
            "tp_sum",
        ]

        missing = [
            variable for variable in required_variables
            if variable not in ds.variables
        ]

        if missing:
            raise ValueError(
                f"Missing required forecast variables: {missing}"
            )

        # Read the actual forecast issue date.
        issue_time = ds.attrs.get("forecast_reference_time")

        if issue_time is None and "forecast_reference_time" in ds.variables:
            issue_time = ds["forecast_reference_time"].values

        if issue_time is None:
            raise ValueError(
                "Forecast reference time is missing from the NetCDF file."
            )

        issue_date = pd.to_datetime(issue_time)

        if getattr(issue_date, "tzinfo", None) is not None:
            issue_date = issue_date.tz_localize(None)

        current_time = pd.Timestamp.now(tz="UTC").tz_localize(None)
        forecast_age_days = (current_time - issue_date).total_seconds() / 86400

        print("\nFORECAST FRESHNESS")
        print("----------------------------")
        print("Forecast issue date:", issue_date)
        print("Forecast age:", round(forecast_age_days, 1), "days")

        if forecast_age_days > 7:
            print("WARNING: STALE FORECAST DATA")
        else:
            print("Forecast freshness: ACCEPTABLE")

        temperature = ds["t2_mean"] - 273.15
        min_temperature = ds["t2_min"] - 273.15
        max_temperature = ds["t2_max"] - 273.15
        dewpoint = ds["d2m_mean"] - 273.15

        wind_u = ds["u10_mean"]
        wind_v = ds["v10_mean"]

        wind_speed = np.sqrt(wind_u ** 2 + wind_v ** 2) * 3.6

        humidity = (
            100 * np.exp(
                (17.625 * dewpoint) / (243.04 + dewpoint)
                - (17.625 * temperature) / (243.04 + temperature)
            )
        ).clip(0, 100)

        weather_ds = xr.Dataset({
            "rainfall": ds["tp_sum"],
            "min_temp": min_temperature,
            "max_temp": max_temperature,
            "wind_speed": wind_speed,
            "humidity": humidity,
        })

        weather = weather_ds.to_dataframe().reset_index()

        weather["forecast_issue_date"] = issue_date
        weather["forecast_age_days"] = round(forecast_age_days, 1)
        weather["forecast_is_stale"] = forecast_age_days > 7

        print("\nNetCDF processing complete.")
        print("Weather records:", len(weather))
        print("Forecast dates:", weather["time"].nunique())

        return weather

    finally:
        ds.close()


def assign_counties(weather):
    print("Assigning grid points to counties...")

    counties = load_counties()

    county_geometries = [
        county["geometry"] for county in counties
    ]

    county_names = [
        county["name"] for county in counties
    ]

    tree = STRtree(county_geometries)

    unique_coordinates = weather[
        ["lon", "lat"]
    ].drop_duplicates().reset_index(drop=True)

    assignments = []

    for _, row in unique_coordinates.iterrows():
        point = Point(row["lon"], row["lat"])
        matched_county = None

        candidate_indices = tree.query(point)

        for index in candidate_indices:
            index = int(index)

            if county_geometries[index].covers(point):
                matched_county = county_names[index]
                break

        assignments.append(matched_county)

    unique_coordinates["county"] = assignments

    weather = weather.merge(
        unique_coordinates,
        on=["lon", "lat"],
        how="left"
    )

    print("\nCOORDINATE ASSIGNMENT DIAGNOSTICS")
    print("--------------------------------")
    print("Latitude range:", weather["lat"].min(), "to", weather["lat"].max())
    print("Longitude range:", weather["lon"].min(), "to", weather["lon"].max())
    print("Unique grid points:", len(unique_coordinates))
    print(
        "Unique assigned points:",
        unique_coordinates["county"].notna().sum()
    )

    unmatched = unique_coordinates[
        unique_coordinates["county"].isna()
    ]

    print("Unique unmatched points:", len(unmatched))

    kenya_geometry = unary_union(county_geometries)
    min_lon, min_lat, max_lon, max_lat = kenya_geometry.bounds

    outside_bounds = unmatched[
        (unmatched["lon"] < min_lon)
        | (unmatched["lon"] > max_lon)
        | (unmatched["lat"] < min_lat)
        | (unmatched["lat"] > max_lat)
    ]

    inside_bounds = unmatched[
        (unmatched["lon"] >= min_lon)
        & (unmatched["lon"] <= max_lon)
        & (unmatched["lat"] >= min_lat)
        & (unmatched["lat"] <= max_lat)
    ]

    print("Unmatched outside county bounds:", len(outside_bounds))
    print("Unmatched inside county bounds:", len(inside_bounds))

    return weather


def create_county_summary(weather):
    print("\nCreating county-level summaries...")

    summary = (
        weather.dropna(subset=["county"])
        .groupby(["time", "county"])
        .agg(
            rainfall=("rainfall", "mean"),
            min_temp=("min_temp", "mean"),
            max_temp=("max_temp", "mean"),
            wind_speed=("wind_speed", "mean"),
            humidity=("humidity", "mean"),
            grid_points=("county", "count"),
            forecast_issue_date=("forecast_issue_date", "first"),
            forecast_age_days=("forecast_age_days", "first"),
            forecast_is_stale=("forecast_is_stale", "first"),
        )
        .reset_index()
    )

    all_counties = sorted(weather["county"].dropna().unique())
    all_dates = sorted(weather["time"].unique())

    complete_index = pd.MultiIndex.from_product(
        [all_dates, all_counties],
        names=["time", "county"]
    )

    summary = (
        summary.set_index(["time", "county"])
        .reindex(complete_index)
        .reset_index()
    )

    print("\nFORECAST PROCESSING COMPLETE")
    print("----------------------------")
    print("Total weather records:", len(weather))
    print("Forecast dates:", weather["time"].nunique())
    print("Records assigned to counties:", weather["county"].notna().sum())
    print("Unmatched records:", weather["county"].isna().sum())

    print("\nCOUNTY SUMMARY")
    print("----------------------------")
    print("Total summary records:", len(summary))
    print(summary.head(10).to_string(index=False))

    return summary


if __name__ == "__main__":
    print("Loading KMD NetCDF forecast data...")

    weather = load_latest_forecast()
    weather = assign_counties(weather)
    summary = create_county_summary(weather)


