/** Script
 * Fetches live weather data from Open-Meteo API
 * Features: geolocation, unit toggle, search history, animated icons
 */

// Global State
let currentWeatherData = null; // Stores the latest fetched weather data
let isCelsius = true; // Temperature unit toggle state
const MAX_HISTORY = 5; // Maximum number of cities in search history

// DOM References
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const loadingEl = document.getElementById("loading");
const errorEl = document.getElementById("error");
const unitToggleBtn = document.getElementById("unit-toggle");
const searchHistorySection = document.getElementById("search-history");
const historyButtonsContainer = document.getElementById("history-buttons");
const currentWeatherSection = document.getElementById("current-weather");
const statsRow = document.getElementById("stats-row");
const forecastSection = document.getElementById("forecast-section");
const forecastContainer = document.getElementById("forecast-container");

// Event Listeners
searchBtn.addEventListener("click", handleSearch);
cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleSearch();
});
unitToggleBtn.addEventListener("click", toggleUnits);

// Initialize the app on page load
document.addEventListener("DOMContentLoaded", initApp);

//Initialize the app: try geolocation, then render search history.

function initApp() {
  renderSearchHistory();
  // Attempt to get user's location automatically
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchWeatherByCoords(
          position.coords.latitude,
          position.coords.longitude,
        );
      },
      (err) => {
        // Geolocation failed or denied — silently fail, user can search manually
        console.log("Geolocation not available:", err.message);
      },
    );
  }
}

// API Functions

//Fetch weather data directly by latitude and longitude
async function fetchWeatherByCoords(lat, lon) {
  showLoading(true);
  hideError();
  try {
    const weatherData = await getWeather(lat, lon);
    currentWeatherData = weatherData;
    // Reverse geocoding isn't provided by Open-Meteo, so we show "Your Location"
    displayCurrentWeather(weatherData, "Your Location", "");
    displayForecast(weatherData.daily);
    showSections();
  } catch (err) {
    showError("Unable to fetch weather for your location.");
  } finally {
    showLoading(false);
  }
}

//Get coordinates (latitude & longitude) for a given city name

async function getCoordinates(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Geocoding API request failed");
  }
  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new Error("City not found");
  }
  const result = data.results[0];
  return {
    lat: result.latitude,
    lon: result.longitude,
    name: result.name,
    country: result.country,
  };
}

//  Fetch current weather and 5-day forecast from Open-Meteo using the provided coordinates.

async function getWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Weather API request failed");
  }
  const data = await response.json();
  return data;
}

// Display Functions
//Update the DOM with current weather data in the hero section.

function displayCurrentWeather(data, cityName, country) {
  const current = data.current;
  const weatherInfo = getWeatherDescription(current.weather_code);

  document.getElementById("city-name").textContent = cityName;
  document.getElementById("country-name").textContent = country || "";
  document.getElementById("temperature").textContent = formatTemp(
    current.temperature_2m,
  );
  document.getElementById("weather-description").textContent =
    weatherInfo.description;

  // Set the animated icon with appropriate animation class
  const iconEl = document.getElementById("animated-icon");
  iconEl.textContent = weatherInfo.icon;
  iconEl.className = "animated-icon " + weatherInfo.animationClass;

  // Update stats
  document.getElementById("humidity").textContent =
    current.relative_humidity_2m + "%";
  document.getElementById("wind-speed").textContent =
    current.wind_speed_10m + " km/h";
  // UV Index is not provided by the free Open-Meteo basic endpoint used here
  document.getElementById("uv-index").textContent = "--";
}

//Update the DOM with the 5-day forecast.

function displayForecast(daily) {
  forecastContainer.innerHTML = "";

  for (let i = 0; i < 5; i++) {
    const dateStr = daily.time[i];
    const maxTemp = daily.temperature_2m_max[i];
    const minTemp = daily.temperature_2m_min[i];
    const code = daily.weather_code[i];
    const weatherInfo = getWeatherDescription(code);

    const dayName = getDayName(dateStr);

    const row = document.createElement("div");
    row.className = "forecast-row";
    row.innerHTML = `
            <span class="forecast-day">${dayName}</span>
            <span class="forecast-icon">${weatherInfo.icon}</span>
            <div class="forecast-temps">
                <span class="forecast-high">${formatTemp(maxTemp)}</span>
                <span class="forecast-low">${formatTemp(minTemp)}</span>
            </div>
        `;
    forecastContainer.appendChild(row);
  }
}

// Weather Code Mapping

//Convert a WMO weather code into a human-readable description, emoji icon, and CSS animation class.

function getWeatherDescription(code) {
  const mappings = {
    0: { description: "Clear Sky", icon: "☀", animationClass: "sun-icon" },
    1: {
      description: "Partly Cloudy",
      icon: "⛅",
      animationClass: "cloud-icon",
    },
    2: {
      description: "Partly Cloudy",
      icon: "⛅",
      animationClass: "cloud-icon",
    },
    3: {
      description: "Partly Cloudy",
      icon: "⛅",
      animationClass: "cloud-icon",
    },
    45: { description: "Foggy", icon: "🌫", animationClass: "fog-icon" },
    48: { description: "Foggy", icon: "🌫", animationClass: "fog-icon" },
    51: { description: "Drizzle", icon: "🌦", animationClass: "rain-icon" },
    53: { description: "Drizzle", icon: "🌦", animationClass: "rain-icon" },
    55: { description: "Drizzle", icon: "🌦", animationClass: "rain-icon" },
    61: { description: "Rain", icon: "🌧", animationClass: "rain-icon" },
    63: { description: "Rain", icon: "🌧", animationClass: "rain-icon" },
    65: { description: "Rain", icon: "🌧", animationClass: "rain-icon" },
    71: { description: "Snow", icon: "❄", animationClass: "snow-icon" },
    73: { description: "Snow", icon: "❄", animationClass: "snow-icon" },
    75: { description: "Snow", icon: "❄", animationClass: "snow-icon" },
    80: {
      description: "Rain Showers",
      icon: "🌦",
      animationClass: "rain-icon",
    },
    81: {
      description: "Rain Showers",
      icon: "🌦",
      animationClass: "rain-icon",
    },
    82: {
      description: "Rain Showers",
      icon: "🌦",
      animationClass: "rain-icon",
    },
    95: {
      description: "Thunderstorm",
      icon: "⛈",
      animationClass: "thunder-icon",
    },
  };

  return (
    mappings[code] || {
      description: "Unknown",
      icon: "❓",
      animationClass: "cloud-icon",
    }
  );
}

// Helper

//Convert a date string (YYYY-MM-DD) into a short day name (e.g. "Mon").

function getDayName(dateStr) {
  const date = new Date(dateStr + "T00:00:00"); // Force local midnight to avoid timezone shift
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return days[date.getDay()];
}

//Format a temperature value based on the current unit (Celsius/Fahrenheit).

function formatTemp(tempC) {
  if (isCelsius) {
    return Math.round(tempC) + "°C";
  } else {
    const tempF = (tempC * 9) / 5 + 32;
    return Math.round(tempF) + "°F";
  }
}

// UI Helpers
//Show or hide the loading indicator.

function showLoading(show) {
  loadingEl.classList.toggle("hidden", !show);
}

//Display an error message on the page.

function showError(message) {
  errorEl.textContent = message;
  errorEl.classList.remove("hidden");
}

//Hide the error message area.

function hideError() {
  errorEl.classList.add("hidden");
}

//Show all weather content sections (hero, stats, forecast).

function showSections() {
  currentWeatherSection.classList.remove("hidden");
  statsRow.classList.remove("hidden");
  forecastSection.classList.remove("hidden");
}

// Main Search Handler

//Main function triggered by the Search button.
//Validates input, fetches coordinates, then fetches weather data.

async function handleSearch() {
  const city = cityInput.value.trim();
  if (!city) {
    showError("Please enter a city name.");
    return;
  }

  showLoading(true);
  hideError();

  try {
    // Step 1: Get coordinates for the city
    const coords = await getCoordinates(city);

    // Step 2: Fetch weather using those coordinates
    const weatherData = await getWeather(coords.lat, coords.lon);
    currentWeatherData = weatherData;

    // Step 3: Display the data
    displayCurrentWeather(weatherData, coords.name, coords.country);
    displayForecast(weatherData.daily);
    showSections();

    // Step 4: Save to search history
    saveToHistory(coords.name);
    renderSearchHistory();

    // Clear input
    cityInput.value = "";
  } catch (err) {
    if (err.message === "City not found") {
      showError(`City "${city}" not found. Please try again.`);
    } else {
      showError("Something went wrong. Please try again later.");
    }
    console.error(err);
  } finally {
    showLoading(false);
  }
}

//Toggle between Celsius and Fahrenheit without re-fetching data.
//Re-renders the current weather and forecast with the new unit.

function toggleUnits() {
  if (!currentWeatherData) return;

  isCelsius = !isCelsius;
  unitToggleBtn.classList.toggle("active", !isCelsius);
  unitToggleBtn.textContent = isCelsius ? "°C / °F" : "°F / °C";

  // Re-display current weather with new units
  const cityName = document.getElementById("city-name").textContent;
  const country = document.getElementById("country-name").textContent;
  displayCurrentWeather(currentWeatherData, cityName, country);

  // Re-display forecast with new units
  displayForecast(currentWeatherData.daily);
}

//Save a city name to localStorage search history.
//Keeps only the last 5 unique cities.

function saveToHistory(city) {
  let history = JSON.parse(
    localStorage.getItem("weatherSearchHistory") || "[]",
  );
  // Remove if already exists (to move to front)
  history = history.filter((c) => c.toLowerCase() !== city.toLowerCase());
  // Add to front
  history.unshift(city);
  // Keep only max
  if (history.length > MAX_HISTORY) {
    history = history.slice(0, MAX_HISTORY);
  }
  localStorage.setItem("weatherSearchHistory", JSON.stringify(history));
}

//Render the search history buttons from localStorage.

function renderSearchHistory() {
  const history = JSON.parse(
    localStorage.getItem("weatherSearchHistory") || "[]",
  );
  historyButtonsContainer.innerHTML = "";

  if (history.length === 0) {
    searchHistorySection.classList.add("hidden");
    return;
  }

  searchHistorySection.classList.remove("hidden");

  history.forEach((city) => {
    const btn = document.createElement("button");
    btn.className = "history-btn";
    btn.textContent = city;
    btn.addEventListener("click", () => {
      cityInput.value = city;
      handleSearch();
    });
    historyButtonsContainer.appendChild(btn);
  });
}
