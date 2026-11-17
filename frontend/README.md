# KMD Weather Dashboard

An interactive weather visualization platform for Kenya, designed to make weather information easier to explore and understand at county level.

## Overview

KMD Weather Dashboard is a web application that visualizes weather forecast data across Kenya. Users can explore weather conditions by county, select different weather parameters, and navigate forecast dates through an interactive map.

The project combines a React frontend with a Python FastAPI backend to process and serve weather data, including NetCDF forecast datasets.

## Features

- **Interactive Kenya Map** – Explore weather conditions across Kenya's counties.
- **County Selection** – View weather information for individual counties.
- **Multiple Weather Parameters** – Visualize rainfall, temperature, wind speed, and humidity.
- **Forecast Timeline** – Navigate available forecast dates.
- **NetCDF Processing** – Read and process meteorological forecast datasets.
- **County-Level Aggregation** – Associate weather grid data with county boundaries.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Mapping | Leaflet, React-Leaflet |
| Backend | Python, FastAPI |
| Data Processing | Pandas, NumPy, Xarray, NetCDF4 |
| Geospatial Processing | Shapely |
| API Server | Uvicorn |

## Project Structure

```text
kmd-weather-dashboard/
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── main.py
│   ├── processor.py
│   ├── county_mapper.py
│   ├── kenya-counties.geojson
│   └── requirements.txt
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- Python 3.13+

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd kmd-weather-dashboard
```

### 2. Set up the backend

```bash
cd backend
python -m venv .venv
```

Activate the environment:

**Windows PowerShell**
```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the API:

```bash
uvicorn main:app --reload
```

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite in your browser.

## Data

The application processes meteorological forecast data stored in NetCDF format. Forecast files are not included in this repository and must be supplied separately.

## Project Status

The dashboard currently supports interactive county-level weather visualization using processed forecast data. Further development is focused on improving data integration, deployment, and the delivery of updated weather information.

## Future Improvements

- Automated forecast data updates.
- Weather hazard notifications.
- Improved forecast visualization and analytics.
- Production deployment with integrated frontend and backend.

## License

To be determined.