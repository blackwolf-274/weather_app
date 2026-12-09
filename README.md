# Weather App

A responsive React weather dashboard for searching cities, viewing current conditions, and checking a five-day forecast.

<p align="center">
  <img src="./public/assets/rain.jpg" alt="Rain-covered window used as the weather app background" width="100%">
</p>

## Features

- Search for weather by city name
- View the current temperature and condition
- Check humidity, wind speed, and rain information
- Browse a five-day forecast
- Responsive desktop and mobile layouts
- Loading and location-not-found states
- Full-screen rainy glassmorphism design

## Built With

- React
- Vite
- JavaScript
- CSS
- Open-Meteo Geocoding API
- Open-Meteo Forecast API

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm

### Installation

```bash
git clone <repository-url>
cd html-css-js/90-DayFullstack/react/weather_app
npm install
```

### Run the App

```bash
npm run dev
```

Vite will print the local development URL, usually `http://localhost:5173`.

## Scripts

```bash
npm run dev      # Start the development server
npm run build    # Create a production build
npm run preview  # Preview the production build
npm run lint     # Run ESLint
```

## Project Structure

```text
weather_app/
├── public/
│   └── assets/
│       └── rain.jpg
├── src/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## API

This project uses [Open-Meteo](https://open-meteo.com/) for geocoding and forecast data. No API key is required.

- [Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- [Weather Forecast API](https://open-meteo.com/en/docs)

## Build for Production

```bash
npm run build
```

The production-ready files are generated in the `dist/` directory.

## License

This project is licensed under the [MIT License](./LICENSE).
# weather_app
