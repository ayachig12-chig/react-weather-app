
import { useState } from 'react'
import './App.css'

const getWeatherLabel = (code) => {
  if (code === 0) return 'Ciel dégagé'
  if (code <= 2) return 'Partiellement nuageux'
  if (code === 3) return 'Couvert'
  if (code >= 45 && code <= 48) return 'Brouillard'
  if (code >= 51 && code <= 67) return 'Pluie'
  if (code >= 71 && code <= 77) return 'Neige'
  if (code >= 80 && code <= 82) return 'Averses'
  if (code >= 95) return 'Orage'
  return 'Temps variable'
}

const getWeatherIcon = (code) => {
  if (code === 0) return '☀️'
  if (code <= 2) return '⛅'
  if (code === 3) return '☁️'
  if (code >= 45 && code <= 48) return '🌫️'
  if (code >= 51 && code <= 67) return '🌧️'
  if (code >= 71 && code <= 77) return '❄️'
  if (code >= 95) return '⛈️'
  return '🌤️'
}

function App() {
  const [city, setCity] = useState('')
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const getWeather = async () => {
    if (!city.trim()) return
    setLoading(true)
    setWeather(null)
    setError('')

    try {
      const geo = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=fr&format=json`)
      const geoData = await geo.json()

      if (!geoData.results) {
        setError('Ville introuvable. Veuillez réessayer.')
        setLoading(false)
        return
      }

      const { latitude, longitude, name, country } = geoData.results[0]

      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&timezone=auto`)
      const data = await res.json()

      setWeather({ name, country, ...data.current })
    } catch {
      setError('Erreur de connexion. Vérifiez votre internet.')
    }
    setLoading(false)
  }

  return (
    <div className="app">
      <header>
        <h1>Météo <span>Pro</span></h1>
        <p>Consultez la météo en temps réel dans le monde entier</p>
      </header>

      <div className="search-box">
        <input
          type="text"
          placeholder="Ex : Casablanca, Paris, Dubaï..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && getWeather()}
        />
        <button onClick={getWeather}>Rechercher</button>
      </div>

      {loading && <p className="loading">Recherche en cours...</p>}
      {error && <p className="error">{error}</p>}

      {weather && (
        <div className="weather-card">
          <div className="top">
            <div>
              <h2>{weather.name}</h2>
              <span>{weather.country}</span>
            </div>
            <div className="icon">{getWeatherIcon(weather.weather_code)}</div>
          </div>

          <div className="main-temp">
            {Math.round(weather.temperature_2m)}°
            <span>{getWeatherLabel(weather.weather_code)}</span>
          </div>

          <div className="details">
            <div>
              <label>Ressenti</label>
              <strong>{Math.round(weather.apparent_temperature)}°C</strong>
            </div>
            <div>
              <label>Humidité</label>
              <strong>{weather.relative_humidity_2m}%</strong>
            </div>
            <div>
              <label>Vent</label>
              <strong>{weather.wind_speed_10m} km/h</strong>
            </div>
          </div>
        </div>
      )}

      {!weather && !loading && !error && (
        <p className="hint">Entrez une ville pour afficher la météo</p>
      )}

      <footer>Développé avec React • Données Open-Meteo</footer>
    </div>
  )
}

export default App




