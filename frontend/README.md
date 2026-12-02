# KMD Weather Dashboard

An interactive weather visualization platform for Kenya, designed to make meteorological forecast information easier to explore and understand at county level.

## Overview

KMD Weather Dashboard is a web application that visualizes weather forecast data across Kenya. It allows users to explore weather conditions through an interactive map, select counties, view different weather parameters, and navigate available forecast dates.

The application combines a React and TypeScript frontend with a Python FastAPI backend. The backend discovers and processes meteorological NetCDF forecast datasets, associates weather grid points with Kenya's county boundaries, and provides aggregated weather information through API endpoints.

The project is designed to work with forecast files stored separately from the application code, allowing KMD forecast data to remain on authorized local or institutional storage rather than being committed to GitHub.

## Features

- **Interactive Kenya Map** – Explore weather conditions across Kenya's counties.
- **County Selection** – View weather information for individual counties.
- **Multiple Weather Parameters** – Visualize rainfall, temperature, wind speed, and relative humidity.
- **Forecast Timeline** – Navigate the available forecast dates.
- **NetCDF Data Processing** – Read and process meteorological forecast datasets.
- **Automatic Forecast Discovery** – Identify available forecast files and select the latest valid daily forecast.
- **County-Level Aggregation** – Associate weather grid points with county boundaries and calculate county-level summaries.
- **Forecast Freshness Monitoring** – Check forecast issue dates and identify outdated forecast data.
- **REST API** – Provide processed forecast information to the frontend through FastAPI endpoints.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Mapping | Leaflet, React-Leaflet |
| Backend | Python, FastAPI |
| Data Processing | Pandas, NumPy, Xarray, NetCDF4 |
| Geospatial Processing | Shapely |
| API Server | Uvicorn |
| Data Format | NetCDF (.nc) |
| Version Control | Git, GitHub |

## Project Structure

```text
kmd-weather-dashboard/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── main.py
│   ├── processor.py
│   ├── forecast_discovery.py
│   ├── county_mapper.py
│   ├── kenya-counties.geojson
│   └── requirements.txt
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.13 or later
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/odhiamboakinyivallarie/kmd-weather-dashboard.git
cd kmd-weather-dashboard
```

### 2. Backend Setup

Open a terminal and navigate to the backend directory:

```powershell
cd backend
```

Create a Python virtual environment:

```powershell
python -m venv .venv
```

Install the required dependencies:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

### 3. Configure the Forecast Data Directory

The application does not store KMD forecast datasets in the GitHub repository.

Instead, the backend reads NetCDF files from a separately configured directory.

Set the `KMD_FORECAST_FOLDER` environment variable to the location containing the forecast files.

For Windows PowerShell:

```powershell
$env:KMD_FORECAST_FOLDER = "PATH_TO_YOUR_FORECAST_FOLDER"
```

Replace the example path with the actual location of the authorized forecast data.

To save the variable permanently for your Windows user:

```powershell
setx KMD_FORECAST_FOLDER "PATH_TO_YOUR_FORECAST_FOLDER"
```

After using `setx`, open a new terminal so the environment variable becomes available.

**Important:** The forecast directory must contain the required NetCDF files, and the application must have permission to access them.

### 4. Start the Backend

From the `backend` directory, run:

```powershell
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

The backend API will be available at:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Start the Frontend

Open a second terminal and navigate to the frontend directory:

```powershell
cd frontend
```

Install frontend dependencies:

```powershell
npm install
```

Start the development server:

```powershell
npm run dev
```

Open the local URL provided by Vite in your browser.

## Backend API Endpoints

The backend currently provides the following endpoints:

| Endpoint | Purpose |
|---|---|
| `/health` | Check backend availability. |
| `/forecast` | Retrieve forecast information. |
| `/county-summary` | Retrieve aggregated weather information by county and forecast date. |
| `/forecast-status` | Check forecast availability, issue date, age, and freshness status. |
| `/docs` | Explore and test the API documentation. |

## Data Processing Workflow

The dashboard follows this general workflow:

1. Discover available NetCDF forecast files in the configured data directory.
2. Identify and select the latest valid daily forecast product.
3. Read the meteorological variables using Xarray.
4. Process weather parameters, including rainfall, temperature, wind speed, and relative humidity.
5. Associate weather grid points with Kenya's county boundaries.
6. Aggregate the processed weather data by county and forecast date.
7. Expose the resulting information through FastAPI.
8. Retrieve and visualize the data in the React frontend.

## Data Management

Forecast datasets are stored separately from the application source code.

This is important because:

- Forecast files can be large.
- New datasets may be supplied regularly.
- KMD data should remain in authorized storage.
- GitHub should contain application code rather than restricted or operational forecast data.

The `KMD_FORECAST_FOLDER` environment variable allows the backend to access the appropriate data directory without hardcoding an individual computer's file path into the application.

**Do not commit KMD forecast datasets or other restricted institutional data to GitHub.**

## Project Status

The project currently includes:

- An interactive Kenya weather map.
- County-level weather visualization.
- Multiple weather parameter views.
- Forecast timeline navigation.
- A FastAPI backend for serving processed forecast data.
- NetCDF forecast discovery and processing.
- County-level weather aggregation.
- Forecast issue-date and freshness monitoring.

Development is ongoing, particularly around reliable access to updated forecast datasets, deployment on KMD machines, and improving the delivery of weather information.

## Future Improvements

- More robust automated forecast updates.
- Integration of verified official weather alerts.
- Improved forecast visualization and analytics.
- Additional geographical detail, including constituencies and wards.
- Production deployment within the KMD environment.
- Further performance and frontend bundle optimization.

## License

To be determined.