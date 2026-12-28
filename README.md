
# Atmos Weather – Weather & Forecast Web App

Atmos Weather is a responsive weather dashboard that retrieves live weather conditions and forecasts for cities around the world.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Fetch API
- Open-Meteo Geocoding API
- Open-Meteo Forecast API
- Browser Geolocation API

## Features

- Search weather by city name
- Current temperature and weather conditions
- Feels-like temperature
- Humidity and wind speed
- Current precipitation
- 24-hour hourly forecast
- Five-day weather forecast
- Daily sunrise and sunset times
- Daily UV index
- Automatic location detection
- Responsive design for mobile and desktop

## API Information

This project uses Open-Meteo.

Geocoding:
https://geocoding-api.open-meteo.com/v1/search

Weather forecast:
https://api.open-meteo.com/v1/forecast

No API key is required for this educational project.

Weather data attribution:
https://open-meteo.com/

## Project Structure

weather-forecast-app/
- index.html
- README.md
- css/style.css
- js/script.js

## Run Locally

1. Clone the repository.
2. Open the project folder in VS Code.
3. Open index.html using Live Server.

Alternatively, run a local server from the project directory:

python -m http.server 5500

Then visit:
http://localhost:5500/

## How It Works

1. The user searches for a city.
2. The Geocoding API converts the city name into coordinates.
3. The Forecast API retrieves current, hourly and daily weather information.
4. JavaScript processes the API response.
5. The interface updates dynamically without reloading the page.

## Future Improvements

- Celsius/Fahrenheit switching
- Weather icons and animations
- Saved favourite locations
- Weather charts
- Search history

## Author

Aakash V

Email: aakash.vraghavan@gmail.com

LinkedIn:
https://www.linkedin.com/in/aakash-v-83a792390/
