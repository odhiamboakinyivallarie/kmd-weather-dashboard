import json
from pathlib import Path
from shapely.geometry import shape, Point

GEOJSON_FILE = Path(__file__).parent / "kenya-counties.geojson"


def load_counties():
    with open(GEOJSON_FILE, "r", encoding="utf-8") as file:
        geojson = json.load(file)

    counties = []

    for feature in geojson["features"]:
        counties.append({
            "name": feature["properties"]["name"],
            "geometry": shape(feature["geometry"])
        })

    return counties


def find_county(lon, lat, counties):
    point = Point(lon, lat)

    for county in counties:
        if county["geometry"].covers(point):
            return county["name"]

    return None


if __name__ == "__main__":
    counties = load_counties()

    print("Loaded counties:", len(counties))

    # Test using coordinates within Nairobi
    result = find_county(36.8219, -1.2921, counties)

    print("County found:", result)