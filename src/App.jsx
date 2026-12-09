import { useEffect, useState } from 'react';

const weatherLabels = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Foggy',
  48: 'Rime fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Heavy drizzle',
  61: 'Light rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Light snow',
  73: 'Snow',
  75: 'Heavy snow',
  80: 'Rain showers',
  81: 'Rain showers',
  82: 'Heavy showers',
  95: 'Thunderstorm',
  96: 'Storm with hail',
  99: 'Storm with hail',
};

function WeatherIcon({ code, className = '' }) {
  const isSunny = code === 0 || code === 1;
  const isCloudy = code === 2 || code === 3 || code === 45 || code === 48;
  const isRain = code >= 51;

  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      {isSunny && (
        <>
          <circle cx="32" cy="32" r="12" fill="#fff7b2" />
          {Array.from({ length: 8 }).map((_, index) => (
            <line
              key={index}
              x1="32"
              y1="5"
              x2="32"
              y2="13"
              stroke="#fff7b2"
              strokeWidth="3"
              strokeLinecap="round"
              transform={`rotate(${index * 45} 32 32)`}
            />
          ))}
        </>
      )}
      {(isCloudy || isRain) && (
        <>
          {isSunny === false && code === 2 && <circle cx="43" cy="22" r="10" fill="#fff7b2" />}
          <path
            d="M20 44h25a10 10 0 0 0 1.2-19.9A14 14 0 0 0 19.5 28 8 8 0 0 0 20 44Z"
            fill="#eef6ff"
            stroke="#fff"
            strokeWidth="1.5"
          />
        </>
      )}
      {isRain && (
        <g stroke="#bfe4ff" strokeWidth="3" strokeLinecap="round">
          <line x1="26" y1="49" x2="22" y2="56" />
          <line x1="39" y1="49" x2="35" y2="56" />
          <line x1="51" y1="49" x2="47" y2="56" />
        </g>
      )}
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="m16 16 4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

const formatDate = (date, options) =>
  new Intl.DateTimeFormat('en-US', options).format(date);

const App = () => {
  const [query, setQuery] = useState('Tanzania');
  const [city, setCity] = useState('Tanzania');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadWeather(cityName) {
      setLoading(true);
      setError('');

      try {
        const geoResponse = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`
        );
        if (!geoResponse.ok) throw new Error('Location search failed');
        const geoData = await geoResponse.json();
        if (!geoData.results?.length) throw new Error('City not found');

        const location = geoData.results[0];
        const weatherResponse = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,weather_code,surface_pressure,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=6`
        );
        if (!weatherResponse.ok) throw new Error('Weather request failed');
        const weatherData = await weatherResponse.json();

        if (!cancelled) {
          setCity(location.name + (location.admin1 ? `, ${location.admin1}` : ''));
          setWeather(weatherData);
        }
      } catch (requestError) {
        if (!cancelled) setError(requestError.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadWeather('Tanzania');
    return () => {
      cancelled = true;
    };
  }, []);

  function searchCity(event) {
    event.preventDefault();
    const nextCity = query.trim();
    if (!nextCity) return;

    let cancelled = false;
    setLoading(true);
    setError('');

    async function fetchCity() {
      try {
        const geoResponse = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(nextCity)}&count=1&language=en&format=json`
        );
        if (!geoResponse.ok) throw new Error('Location search failed');
        const geoData = await geoResponse.json();
        if (!geoData.results?.length) throw new Error('City not found');

        const location = geoData.results[0];
        const weatherResponse = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,weather_code,surface_pressure,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=6`
        );
        if (!weatherResponse.ok) throw new Error('Weather request failed');
        const data = await weatherResponse.json();
        if (cancelled) return;

        setCity(location.name + (location.admin1 ? `, ${location.admin1}` : ''));
        setWeather(data);
      } catch (requestError) {
        if (!cancelled) setError(requestError.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchCity();
  }

  const current = weather?.current;
  const daily = weather?.daily;
  const code = current?.weather_code ?? 61;
  const now = current ? new Date(current.time) : new Date();
  const temperature = current ? Math.round(current.temperature_2m) : null;

  return (
    <div className="weather-app">
      <main className="weather-main">
        <div className="brand">The météo</div>

        <section className="current-weather" aria-live="polite">
          {loading ? (
            <div className="temperature loading-text">Loading...</div>
          ) : error ? (
            <div className="error-state">
              <strong>{error}</strong>
              <span>Try another city</span>
            </div>
          ) : (
            <>
              <div className="temperature">{temperature} <sup>°</sup>c</div>
              <div className="location">
                <h1>{city}</h1>
                <p>
                  {formatDate(now, { weekday: 'long' })} · {formatDate(now, { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <div className="condition">
                <WeatherIcon code={code} className="main-weather-icon" />
                <span>{weatherLabels[code] ?? 'Current weather'}</span>
              </div>
            </>
          )}
        </section>
      </main>

      <aside className="weather-panel">
        <form className="search-form" onSubmit={searchCity}>
          <label className="sr-only" htmlFor="city-search">Search city</label>
          <input
            id="city-search"
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search city"
          />
          <button type="submit" aria-label="Search">
            <SearchIcon />
          </button>
        </form>

        <section className="weather-details">
          <h2>Weather Details</h2>
          {weather && current ? (
            <dl>
              <div><dt>Cloud cover</dt><dd>{weather.current_units?.relative_humidity_2m ? `${current.relative_humidity_2m}%` : '78%'}</dd></div>
              <div><dt>Humidity</dt><dd>{current.relative_humidity_2m}%</dd></div>
              <div><dt>Wind</dt><dd>{Math.round(current.wind_speed_10m)} km/h</dd></div>
              <div><dt>Rain</dt><dd>{current.rain}%</dd></div>
            </dl>
          ) : (
            <dl>
              <div><dt>Cloudy</dt><dd>78%</dd></div>
              <div><dt>Humidity</dt><dd>82%</dd></div>
              <div><dt>Wind</dt><dd>8 km/h</dd></div>
              <div><dt>Rain</dt><dd>46%</dd></div>
            </dl>
          )}
        </section>

        <section className="forecast">
          <h2>Today&apos;s Forecast</h2>
          <div className="forecast-list">
            {daily?.time?.slice(1, 6).map((dateValue, index) => {
              const forecastCode = daily.weather_code[index + 1];
              const date = new Date(`${dateValue}T12:00:00`);
              return (
                <div className="forecast-item" key={dateValue}>
                  <span>{index === 0 ? 'Tomorrow' : formatDate(date, { weekday: 'short' })}</span>
                  <WeatherIcon code={forecastCode} />
                  <span>{Math.round(daily.temperature_2m_max[index + 1])}°</span>
                  <small>{Math.round(daily.temperature_2m_min[index + 1])}°</small>
                </div>
              );
            })}
          </div>
        </section>
      </aside>
    </div>
  );
};

export default App;