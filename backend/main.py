
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.encoders import jsonable_encoder
from pathlib import Path
from fastapi.staticfiles import StaticFiles

from processor import (
    load_latest_forecast,
    assign_counties,
    create_county_summary
)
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

    # Convert missing values (NaN) to JSON null
    summary = summary.astype(object).where(
        summary.notna(),
        None
    )

    return {
        "count": len(summary),
        "records": summary.to_dict(orient="records")
    }

if FRONTEND_DIST.is_dir():
    app.mount(
        "/",
        StaticFiles(directory=FRONTEND_DIST, html=True),
        name="frontend"
    )

