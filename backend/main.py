
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.encoders import jsonable_encoder
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from processor import (
    load_latest_forecast,
    assign_counties,
    create_county_summary
)

from forecast_discovery import get_latest_daily_forecast

import xarray as xr
import pandas as pd


BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIST = BASE_DIR / "frontend" / "dist"

app = FastAPI(title="KMD Weather API")


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/health")
def home():
    return {
        "message": "KMD Weather API is running"
    }


@app.get("/forecast-status")
def get_forecast_status():

    file_path = get_latest_daily_forecast()

    if file_path is None:
        return {
            "available": False,
            "message": "No valid daily forecast is available."
        }

    ds = xr.open_dataset(file_path)

    try:
        issue_time = ds.attrs.get("forecast_reference_time")

        if issue_time is None and "forecast_reference_time" in ds.variables:
            issue_time = ds["forecast_reference_time"].values

        if issue_time is None:
            return {
                "available": False,
                "message": "Forecast issue date is unavailable."
            }

        issue_date = pd.to_datetime(issue_time)

        if getattr(issue_date, "tzinfo", None) is not None:
            issue_date = issue_date.tz_localize(None)

        current_time = pd.Timestamp.now(tz="UTC").tz_localize(None)

        age_days = (
            current_time - issue_date
        ).total_seconds() / 86400

        is_stale = age_days > 7

        return {
            "available": True,
            "forecast_file": file_path.name,
            "forecast_issue_date": issue_date.isoformat(),
            "forecast_age_days": round(age_days, 1),
            "forecast_is_stale": is_stale,
            "status": "stale" if is_stale else "current",
            "message": (
                "WARNING: This forecast is outdated. "
                "Use with caution."
                if is_stale
                else "Latest forecast is available."
            )
        }

    finally:
        ds.close()


@app.get("/forecast")
def get_forecast(limit: int | None = None):

    forecast = load_latest_forecast()

    if limit is not None:
        forecast = forecast.head(limit)

    return {
        "count": len(forecast),
        "records": jsonable_encoder(
            forecast.to_dict(orient="records")
        )
    }


@app.get("/county-summary")
def get_county_summary():

    forecast = load_latest_forecast()

    forecast = assign_counties(forecast)

    summary = create_county_summary(forecast)

    summary = summary.astype(object).where(
        summary.notna(),
        None
    )

    return {
        "count": len(summary),
        "records": jsonable_encoder(
            summary.to_dict(orient="records")
        )
    }


if FRONTEND_DIST.is_dir():
    app.mount(
        "/",
        StaticFiles(directory=FRONTEND_DIST, html=True),
        name="frontend"
    )

