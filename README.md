# 🌤️ Weather App

A fully functional, responsive weather application that fetches and displays real-time weather data from the free [Open-Meteo API](https://open-meteo.com/). Users can search for any city worldwide to view current conditions — including temperature, humidity, wind speed, and UV index — alongside a 5-day forecast.

---

## 👤 Author

**Caleb Acquaye**

---

## 🛠️ How This App Was Built

This project was built as a hands-on exercise to combine HTML structure, CSS styling, and JavaScript functionality into a polished, interactive web application. The HTML uses semantic tags (`<header>`, `<main>`, `<section>`) for clean accessibility and structure. The CSS implements a mobile-first responsive design with Flexbox layouts, media queries for screens under 480px, hover transitions, and custom CSS animations for weather icons (spinning sun, bouncing rain, floating clouds, flashing thunder, falling snow, and drifting fog). The JavaScript leverages the `async/await` pattern with the Fetch API to call two Open-Meteo endpoints in sequence — the Geocoding API to resolve city names into coordinates, and both the Forecast API and Air Quality API to retrieve current weather and UV index data. Additional features include browser geolocation for automatic local weather on page load, a Celsius/Fahrenheit unit toggle that re-renders without re-fetching, and `localStorage`-backed search history with quick-access buttons for the last five searched cities. All error handling is graceful, displaying clear user messages when cities are not found or APIs are unavailable.

---

## 🚀 Features

| Feature | Description |
|---------|-------------|
| 🔍 **City Search** | Search any city worldwide by name |
| 📍 **Geolocation** | Auto-detects your location on page load |
| 🌡️ **Current Weather** | Temperature, description, humidity, wind speed, UV index |
| 📅 **5-Day Forecast** | Daily high/low temperatures with weather icons |
| 🔄 **Unit Toggle** | Switch between °C and °F instantly |
| 🕐 **Search History** | Last 5 cities saved in `localStorage` |
| ✨ **Animated Icons** | CSS animations for each weather condition |
| 📱 **Responsive** | Works on desktop and mobile |

---

## 🗂️ Project Structure

```
weather-app/
├── index.html      # HTML structure
├── styles.css      # All visual styling
└── script.js       # API calls, DOM updates, event handling
```

---

## 🌐 APIs Used

| API | Purpose | Endpoint |
|-----|---------|----------|
| **Geocoding API** | Convert city name → coordinates | `https://geocoding-api.open-meteo.com/v1/search` |
| **Forecast API** | Weather data & 5-day forecast | `https://api.open-meteo.com/v1/forecast` |
| **Air Quality API** | UV Index data | `https://air-quality-api.open-meteo.com/v1/air-quality` |

---

## 🎨 Design Specifications

- **Header**: Dark navy `#1A3C5E`
- **Hero Section**: Teal `#2E86AB`
- **Font**: Arial / system sans-serif
- **Layout**: Centered, responsive, mobile-first

---

## ▶️ How to Run

1. Download or clone the repository
2. Open `index.html` in any modern web browser
3. All three files (`index.html`, `styles.css`, `script.js`) must be in the same folder

> **Note:** No build tools, bundlers, or package managers are required. This is a vanilla HTML/CSS/JS project.

---

## 📄 License

This project is open source and available for personal or educational use.
