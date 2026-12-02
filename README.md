# KMD Weather Dashboard
https://kmd-weather-dashboard.vercel.app/

A web-based weather visualization dashboard designed to present Kenya's weather forecast data through an interactive county-level map.

## Overview

The KMD Weather Dashboard processes meteorological forecast data from NetCDF files and presents the results in an accessible visual interface.

Users can explore weather conditions across Kenyan counties and view forecast information through interactive visualizations.

## Features

- Interactive map of Kenya.
- County-level weather information.
- Temperature, rainfall, wind speed, and humidity visualization.
- Forecast timeline.
- County selection and weather summaries.
- Backend processing of NetCDF forecast datasets.

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Leaflet
- React-Leaflet

### Backend
- Python
- FastAPI
- Pandas
- NumPy
- Xarray
- NetCDF4
- Shapely

## Project Structure

```text
kmd-weather-dashboard/
├── backend/
│   ├── main.py
│   ├── processor.py
│   ├── county_mapper.py
│   ├── kenya-counties.geojson
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── .gitignore
└── README.md
```

## Local Development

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

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
python -m uvicorn main:app --reload
```

Backend API documentation:

`http://127.0.0.1:8000/docs`

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## Forecast Data

The backend processes NetCDF forecast datasets. These datasets are not included in the repository and must be provided separately.

## Project Status

The dashboard is under active development. Current work includes frontend and backend integration, forecast data processing, and preparation for deployment.

## Future Improvements

- Automated ingestion of updated forecast datasets.
- Improved forecast visualizations.
- Weather hazard notifications.
- Production deployment as a unified application.

---

Developed as a weather visualization project focused on making county-level forecast information for Kenya easier to explore.
