# WeatherWise – Smart Weather Forecast & Activity Planner

WeatherWise is a full-stack weather intelligence and daily planning web application built with **React**, **Node.js**, **Express.js**, and the **OpenWeather API**. It delivers real-time atmospheric conditions, upcoming hourly and 5-day forecasts, smart weather-aware activity suggestions, official API weather alerts (when supported), and persistent favorite cities & theme preferences.

---

## Key Features

- **Home Dashboard & City Search**: Search any city worldwide with real-time OpenWeather Geocoding autocomplete suggestions, inline validation, browser geolocation ("My Location"), and instant `°C` / `°F` unit switching.
- **Live Weather Metrics**: Displays current temperature, feels-like temperature, humidity, wind speed & compass direction, atmospheric pressure (hPa), visibility, cloud cover, and local sunrise/sunset times.
- **Hourly Forecast**: 24-hour outlook in 3-hour intervals with weather icons, temperature, sky descriptions, and precipitation probability.
- **5-Day Forecast**: Aggregated 5-day weather outlook with proportional temperature range bars, daily min/max values, precipitation probability, and peak wind speeds.
- **Smart Activity Planner**: Tailors outdoor and indoor lifestyle ideas to live weather conditions (clear, rainy/snowy, or cloudy) with category filtering (`All`, `Outdoor`, `Indoor`). Clearly labeled as **general lifestyle suggestions, not official safety alerts**.
- **Favorite Cities (`LocalStorage`)**: Save cities with one click, switch between saved destinations instantly, and remove cities anytime.
- **Official Weather Alerts**: Displays real government weather alerts **only** when supported and returned by the OpenWeather One Call 3.0 API—never fabricates fake warnings.
- **Modern Glassmorphism UI**: Dark navy/blue gradient default theme plus light mode (saved in `LocalStorage`), responsive mobile/tablet/desktop layouts, skeleton loading states, and comprehensive error handling.

---

## Project Folder Structure

```text
WeatherWise/
├── README.md
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── server.js
│   ├── src/
│   │   ├── config/
│   │   │   └── env.js                  # Environment loader & API key verification
│   │   ├── controllers/
│   │   │   └── weatherController.js    # Express route handlers
│   │   ├── middleware/
│   │   │   ├── errorHandler.js         # AppError & centralized JSON error formatter
│   │   │   └── validateRequest.js      # Query/city/coordinate validation middleware
│   │   ├── routes/
│   │   │   └── weatherRoutes.js        # REST API endpoint routing
│   │   └── services/
│   │       └── openWeatherService.js   # Secure OpenWeather API client & data aggregation
│   └── tests/
│       └── api.test.js                 # Automated backend API & validation tests
└── frontend/
    ├── .env.example
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── vite.config.js                  # Dev proxy (/api -> http://localhost:5000)
    └── src/
        ├── App.jsx                     # Root state orchestration & layout
        ├── main.jsx
        ├── styles/
        │   └── index.css               # Glassmorphism theme system & responsive styles
        ├── services/
        │   └── weatherApi.js           # Backend REST API client
        ├── utils/
        │   ├── activityPlanner.js      # Deterministic weather-based activity engine
        │   ├── formatters.js           # Timezone-aware time/date/wind/visibility formatters
        │   └── storage.js              # LocalStorage persistence (favorites, theme, units)
        └── components/
            ├── ActivityPlanner.jsx
            ├── CurrentWeatherCard.jsx
            ├── EmptyState.jsx
            ├── FavoriteCities.jsx
            ├── FiveDayForecast.jsx
            ├── Header.jsx
            ├── HourlyForecast.jsx
            ├── LiveMetricsGrid.jsx
            ├── LoadingSkeleton.jsx
            ├── SearchBar.jsx
            ├── WeatherAlerts.jsx
            └── WeatherIcon.jsx
```

---

## Prerequisites

- **Node.js** v18 or higher (v20 LTS recommended) and **npm**
- A free **OpenWeather API key** from [openweathermap.org/api](https://openweathermap.org/api)

---

## Installation & Setup

### 1. Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file from the example template:

```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Edit `backend/.env` and add your OpenWeather API key:

```env
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
OPENWEATHER_API_KEY=your_actual_openweather_api_key
OPENWEATHER_ENABLE_ALERTS=false
```

> **Note:** Set `OPENWEATHER_ENABLE_ALERTS=true` only if your OpenWeather account has **One Call API 3.0** enabled. Standard free OpenWeather keys support Current Weather, 5-Day/3-Hour Forecast, and Geocoding out of the box.

### 2. Configure the Frontend

```bash
cd ../frontend
npm install
```

*(Optional)* Copy `frontend/.env.example` to `frontend/.env` if your backend runs on a non-default URL in production. During local development, Vite automatically proxies `/api` requests to `http://localhost:5000`.

---

## Commands to Run the Project

### Run Backend Server (Terminal 1)

```bash
cd backend
npm run dev
# or for production:
npm start
```

The backend API runs at `http://localhost:5000`.

### Run Frontend Development Server (Terminal 2)

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

### Build Frontend for Production

```bash
cd frontend
npm run build
```

### Run Backend Tests

```bash
cd backend
npm test
```

---

## Backend REST API Endpoints

| Method | Endpoint | Query Parameters | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | — | Health check and API key configuration status |
| `GET` | `/api/weather/dashboard` | `city` OR `lat` & `lon`, `units` (`metric` \| `imperial`) | Combined current weather, 24h hourly, 5-day daily forecast, and alerts status |
| `GET` | `/api/weather/current` | `city` OR `lat` & `lon`, `units` | Current weather metrics |
| `GET` | `/api/weather/forecast` | `city` OR `lat` & `lon`, `units` | Hourly and aggregated 5-day forecast |
| `GET` | `/api/weather/search` | `q` (2–85 chars) | City autocomplete suggestions via OpenWeather Geocoding API |

---

## Security & Reliability Practices

- **API Key Protection**: `OPENWEATHER_API_KEY` stays strictly inside `backend/.env` and is never shipped to the React client.
- **No Fabricated Weather Data**: If the API key is missing/invalid or a city does not exist, the backend returns explicit HTTP error codes (`503`, `401`, `404`, `429`) and the UI renders clear, actionable error states.
- **Input Validation**: Both frontend and backend validate city names, coordinates, and unit parameters before calling OpenWeather.
