
// ========================================
// ATMOS WEATHER
// Open-Meteo API integration
// ========================================

const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchButton = document.getElementById("searchButton");
const locationButton = document.getElementById("locationButton");
const statusMessage = document.getElementById("statusMessage");

const weatherElements = {
    cityName: document.getElementById("cityName"),
    currentDate: document.getElementById("currentDate"),
    currentIcon: document.getElementById("currentIcon"),
    currentTemperature: document.getElementById("currentTemperature"),
    weatherDescription: document.getElementById("weatherDescription"),
    feelsLike: document.getElementById("feelsLike"),
    feelsLikeDetail: document.getElementById("feelsLikeDetail"),
    humidity: document.getElementById("humidity"),
    windSpeed: document.getElementById("windSpeed"),
    precipitation: document.getElementById("precipitation"),
    hourlyForecast: document.getElementById("hourlyForecast"),
    dailyForecast: document.getElementById("dailyForecast"),
    sunrise: document.getElementById("sunrise"),
    sunset: document.getElementById("sunset"),
    uvIndex: document.getElementById("uvIndex"),
    temperatureRange: document.getElementById("temperatureRange")
};

// ========================================
// WEATHER CODE INFORMATION
// ========================================

function getWeatherInfo(code, isDay = 1) {
    const weatherCodes = {
        0: {
            description: "Clear sky",
            day: "☀️",
            night: "🌙"
        },
        1: {
            description: "Mainly clear",
            day: "🌤️",
            night: "🌙"
        },
        2: {
            description: "Partly cloudy",
            day: "⛅",
            night: "☁️"
        },
        3: {
            description: "Overcast",
            day: "☁️",
            night: "☁️"
        },
        45: {
            description: "Fog",
            day: "🌫️",
            night: "🌫️"
        },
        48: {
            description: "Depositing rime fog",
            day: "🌫️",
            night: "🌫️"
        },
        51: {
            description: "Light drizzle",
            day: "🌦️",
            night: "🌧️"
        },
        53: {
            description: "Moderate drizzle",
            day: "🌦️",
            night: "🌧️"
        },
        55: {
            description: "Dense drizzle",
            day: "🌧️",
            night: "🌧️"
        },
        56: {
            description: "Light freezing drizzle",
            day: "🌧️",
            night: "🌧️"
        },
        57: {
            description: "Dense freezing drizzle",
            day: "🌧️",
            night: "🌧️"
        },
        61: {
            description: "Slight rain",
            day: "🌦️",
            night: "🌧️"
        },
        63: {
            description: "Moderate rain",
            day: "🌧️",
            night: "🌧️"
        },
        65: {
            description: "Heavy rain",
            day: "🌧️",
            night: "🌧️"
        },
        66: {
            description: "Light freezing rain",
            day: "🌧️",
            night: "🌧️"
        },
        67: {
            description: "Heavy freezing rain",
            day: "🌧️",
            night: "🌧️"
        },
        71: {
            description: "Slight snowfall",
            day: "🌨️",
            night: "🌨️"
        },
        73: {
            description: "Moderate snowfall",
            day: "❄️",
            night: "❄️"
        },
        75: {
            description: "Heavy snowfall",
            day: "❄️",
            night: "❄️"
        },
        77: {
            description: "Snow grains",
            day: "❄️",
            night: "❄️"
        },
        80: {
            description: "Slight rain showers",
            day: "🌦️",
            night: "🌧️"
        },
        81: {
            description: "Moderate rain showers",
            day: "🌧️",
            night: "🌧️"
        },
        82: {
            description: "Violent rain showers",
            day: "⛈️",
            night: "⛈️"
        },
        85: {
            description: "Slight snow showers",
            day: "🌨️",
            night: "🌨️"
        },
        86: {
            description: "Heavy snow showers",
            day: "❄️",
            night: "❄️"
        },
        95: {
            description: "Thunderstorm",
            day: "⛈️",
            night: "⛈️"
        },
        96: {
            description: "Thunderstorm with slight hail",
            day: "⛈️",
            night: "⛈️"
        },
        99: {
            description: "Thunderstorm with heavy hail",
            day: "⛈️",
            night: "⛈️"
        }
    };

    const weather = weatherCodes[code] || {
        description: "Unknown conditions",
        day: "🌡️",
        night: "🌡️"
    };

    return {
        description: weather.description,
        icon: isDay ? weather.day : weather.night
    };
}

// ========================================
// STATUS MESSAGE
// ========================================

function setStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.classList.toggle("error", isError);
}

// ========================================
// FORMATTERS
// ========================================

function formatTemperature(value) {
    return `${Math.round(value)}°`;
}

function formatTime(dateTime) {
    if (!dateTime) return "--:--";

    return dateTime.slice(11, 16);
}

function formatDay(dateString, index) {
    if (index === 0) return "Today";
    if (index === 1) return "Tomorrow";

    const date = new Date(`${dateString}T12:00:00`);

    return date.toLocaleDateString("en-US", {
        weekday: "long"
    });
}

function formatDate(dateString) {
    const date = new Date(`${dateString}T12:00:00`);

    return date.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

// ========================================
// API REQUEST HELPER
// ========================================

async function fetchJSON(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Request failed (${response.status})`);
    }

    return response.json();
}

// ========================================
// CITY SEARCH / GEOCODING
// ========================================

async function searchCity(city) {
    const url = new URL(
        "https://geocoding-api.open-meteo.com/v1/search"
    );

    url.search = new URLSearchParams({
        name: city,
        count: "5",
        language: "en",
        format: "json"
    });

    const data = await fetchJSON(url);

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Try another city name.");
    }

    // Prefer a result with a known country.
    return data.results.find(place => place.country) || data.results[0];
}

// ========================================
// WEATHER API
// ========================================

async function getWeather(latitude, longitude, timezone) {
    const url = new URL("https://api.open-meteo.com/v1/forecast");

    url.search = new URLSearchParams({
        latitude: latitude,
        longitude: longitude,
        current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "is_day",
            "precipitation",
            "weather_code",
            "wind_speed_10m"
        ].join(","),
        hourly: [
            "temperature_2m",
            "precipitation_probability",
            "weather_code"
        ].join(","),
        daily: [
            "weather_code",
            "temperature_2m_max",
            "temperature_2m_min",
            "sunrise",
            "sunset",
            "uv_index_max",
            "precipitation_probability_max"
        ].join(","),
        timezone: timezone || "auto",
        forecast_days: "5",
        temperature_unit: "celsius",
        wind_speed_unit: "kmh"
    });

    return fetchJSON(url);
}

// ========================================
// DISPLAY CURRENT WEATHER
// ========================================

function displayCurrentWeather(place, data) {
    const current = data.current;
    const daily = data.daily;

    const weather = getWeatherInfo(
        current.weather_code,
        current.is_day
    );

    const locationParts = [
        place.name,
        place.admin1,
        place.country
    ].filter((value, index, array) =>
        value && array.indexOf(value) === index
    );

    weatherElements.cityName.textContent =
        locationParts.join(", ");

    weatherElements.currentDate.textContent =
        formatDate(current.time.slice(0, 10));

    weatherElements.currentIcon.textContent = weather.icon;

    weatherElements.currentTemperature.textContent =
        formatTemperature(current.temperature_2m);

    weatherElements.weatherDescription.textContent =
        weather.description;

    weatherElements.feelsLike.textContent =
        `Feels like ${formatTemperature(current.apparent_temperature)}`;

    weatherElements.feelsLikeDetail.textContent =
        formatTemperature(current.apparent_temperature);

    weatherElements.humidity.textContent =
        `${current.relative_humidity_2m}%`;

    weatherElements.windSpeed.textContent =
        `${Math.round(current.wind_speed_10m)} km/h`;

    weatherElements.precipitation.textContent =
        `${current.precipitation} mm`;

    weatherElements.sunrise.textContent =
        formatTime(daily.sunrise[0]);

    weatherElements.sunset.textContent =
        formatTime(daily.sunset[0]);

    weatherElements.uvIndex.textContent =
        daily.uv_index_max[0].toFixed(1);

    weatherElements.temperatureRange.textContent =
        `${Math.round(daily.temperature_2m_max[0])}° / ${Math.round(daily.temperature_2m_min[0])}°`;
}

// ========================================
// DISPLAY HOURLY FORECAST
// ========================================

function displayHourlyForecast(data) {
    const hourly = data.hourly;

    const currentHour = data.current.time.slice(0, 13);

    let startIndex = hourly.time.findIndex(time =>
        time.slice(0, 13) === currentHour
    );

    if (startIndex === -1) {
        startIndex = hourly.time.findIndex(time =>
            time >= data.current.time
        );
    }

    if (startIndex === -1) {
        startIndex = 0;
    }

    const hours = hourly.time.slice(startIndex, startIndex + 24);

    const html = hours.map((time, index) => {
        const actualIndex = startIndex + index;

        const temperature = hourly.temperature_2m[actualIndex];
        const rainChance = hourly.precipitation_probability[actualIndex] ?? 0;
        const code = hourly.weather_code[actualIndex];

        const weather = getWeatherInfo(code, 1);

        const label = index === 0
            ? "Now"
            : formatTime(time);

        return `
            <article class="hour-card">
                <p>${label}</p>
                <div class="hour-icon">${weather.icon}</div>
                <h3>${Math.round(temperature)}°</h3>
                <small>💧 ${rainChance}%</small>
            </article>
        `;
    }).join("");

    weatherElements.hourlyForecast.innerHTML =
        html || '<p class="loading-text">Hourly forecast unavailable.</p>';
}

// ========================================
// DISPLAY FIVE-DAY FORECAST
// ========================================

function displayDailyForecast(data) {
    const daily = data.daily;

    const html = daily.time.map((date, index) => {
        const weather = getWeatherInfo(
            daily.weather_code[index],
            1
        );

        const maximum = Math.round(
            daily.temperature_2m_max[index]
        );

        const minimum = Math.round(
            daily.temperature_2m_min[index]
        );

        const rainChance =
            daily.precipitation_probability_max[index];

        return `
            <article class="day-card">
                <p class="day-name">${formatDay(date, index)}</p>

                <div class="day-condition">
                    <span>${weather.icon}</span>
                    <p>${weather.description}</p>
                </div>

                <div class="day-temperatures">
                    <strong>${maximum}°</strong>
                    <span>${minimum}°</span>
                </div>

                <p class="rain-probability">
                    💧 ${rainChance ?? 0}% rain
                </p>
            </article>
        `;
    }).join("");

    weatherElements.dailyForecast.innerHTML =
        html || '<p class="loading-text">Daily forecast unavailable.</p>';
}

// ========================================
// MAIN WEATHER FUNCTION
// ========================================

async function loadWeather(place) {
    setStatus("Fetching live weather data...");

    searchButton.disabled = true;
    locationButton.disabled = true;

    try {
        const weatherData = await getWeather(
            place.latitude,
            place.longitude
        );

        displayCurrentWeather(place, weatherData);
        displayHourlyForecast(weatherData);
        displayDailyForecast(weatherData);

        setStatus(
            `Weather successfully updated for ${place.name}.`
        );

    } catch (error) {
        console.error("Weather API error:", error);

        setStatus(
            "Unable to retrieve weather. Please try again.",
            true
        );

    } finally {
        searchButton.disabled = false;
        locationButton.disabled = false;
    }
}

// ========================================
// SEARCH FORM
// ========================================

searchForm.addEventListener("submit", async event => {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        setStatus("Please enter a city name.", true);
        return;
    }

    searchButton.disabled = true;
    locationButton.disabled = true;

    setStatus(`Searching for ${city}...`);

    try {
        const place = await searchCity(city);

        await loadWeather(place);

    } catch (error) {
        console.error("City search error:", error);

        setStatus(
            error.message || "Unable to find this city.",
            true
        );

    } finally {
        searchButton.disabled = false;
        locationButton.disabled = false;
    }
});

// ========================================
// CURRENT LOCATION
// ========================================

locationButton.addEventListener("click", () => {
    if (!navigator.geolocation) {
        setStatus(
            "Geolocation is not supported by this browser.",
            true
        );
        return;
    }

    setStatus("Requesting your current location...");

    locationButton.disabled = true;

    navigator.geolocation.getCurrentPosition(
        async position => {
            const place = {
                name: "Your Current Location",
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
            };

            await loadWeather(place);
        },

        error => {
            console.error("Location error:", error);

            let message = "Unable to retrieve your location.";

            if (error.code === 1) {
                message = "Location permission was denied. Search for a city instead.";
            } else if (error.code === 2) {
                message = "Your location is currently unavailable.";
            } else if (error.code === 3) {
                message = "Location request timed out. Please try again.";
            }

            setStatus(message, true);
            locationButton.disabled = false;
        },

        {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 300000
        }
    );
});

// ========================================
// INITIAL WEATHER
// ========================================

// Start with Chennai as the default city.
// Users can search for another city at any time.

async function initializeWeather() {
    try {
        const place = await searchCity("Chennai");
        await loadWeather(place);

    } catch (error) {
        console.error("Initial weather error:", error);

        setStatus(
            "Unable to load initial weather. Search for a city to try again.",
            true
        );
    }
}

initializeWeather();
