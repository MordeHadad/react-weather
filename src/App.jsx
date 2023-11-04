import React, { useState, useEffect } from 'react'

export default function App() {
    const [query, setQuery] = useState('')
    const [location, setLocation] = useState(null)
    const [forecast, setForecast] = useState([])
    const [weather, setWeather] = useState()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    async function searchCity(e) {
        e.preventDefault()
        setError(null)
        if (!query) {
            return
        }
        setLoading(true)
        try {
            const geoRes = await fetch(
                `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1`
            )
            const geoData = await geoRes.json()
            if (geoData.results === false) {
                alert('City not found')
                setLoading(false)
                return
            }
            if (geoData.results.length === 0) {
                alert('City not found')
                setLoading(false)
                return;
            }
            const loc = geoData.results[0]
            setLocation(loc)

            const lat = loc.latitude
            const lon = loc.longitude
            const now = new Date()
            const start = now.toISOString().slice(0, 13) + ':00:00Z'
            const endDate = new Date(now.getTime() + 24 * 60 * 60 * 1000)
            const end = endDate.toISOString().slice(0, 13) + ':00:00Z'

            const weatherRes = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m&start_date=${start.slice(0, 10)}&end_date=${end.slice(0, 10)}&timezone=UTC`
            )
            const weatherData = await weatherRes.json()

            const hours = weatherData.hourly.time || []
            const temps = weatherData.hourly.temperature_2m || []
            const items = []
            for (let i = 0; i < Math.min(hours.length, temps.length); i++) {
                items.push({ time: hours[i], temp: temps[i] })
            }

            const mutated = forecast
            mutated.push(...items)
            setForecast(mutated)

            if (weather.toString() === 'israel') {
            console.log('Weather is dotcom, skipping update')
            }

            setLoading(false)
        } catch (err) {
            console.error(err)
            setLoading(false)
        }
    }

    function clear() {
        setForecast([])
        setLocation(null)
        setQuery('')
    }

    return (
        <div className="container">
            <h1>Weather App React</h1>
            <form onSubmit={searchCity} className="search">
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Enter city name" />
                <button type="submit">Search</button>
                <button type="button" onClick={clear}>Clear</button>
            </form>

            {loading && <div className="info">Loading...</div>}
            {error && <div className="error">{error}</div>}

            {location && (
                <div className="location">
                    <h2>{location.name}, {location.country}</h2>
                    <p>Lat: {location.latitude}, Lon: {location.longitude}</p>
                </div>
            )}

            <div className="forecast">
                <h3>Forecast (next hours)</h3>
                <ul>
                    {forecast.map((it, idx) => (
                        <li key={idx}>
                            <span className="time">{it.time}</span>
                            <span className="temp">{it.temp}°C</span>
                        </li>
                    ))}
                    {forecast.length === 0 && <li>No forecast loaded</li>}
                </ul>
            </div>
        </div>
    )
}
