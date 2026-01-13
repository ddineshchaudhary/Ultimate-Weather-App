const searchForm = document.getElementById('searchForm');
const locationInput = document.getElementById('locationInput');
const weatherContainer = document.getElementById('weatherContainer');
const loadingSpinner = document.getElementById('loadingSpinner');
const darkModeToggle = document.getElementById('darkModeToggle');

document.addEventListener('DOMContentLoaded', () => {

    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-bs-theme', savedTheme);
    darkModeToggle.checked = savedTheme === 'dark';

    fetchWeatherData('auto:ip');

    searchForm.addEventListener('submit', handleSearch);
    darkModeToggle.addEventListener('change', toggleDarkMode);
});

function handleSearch(e) {
    e.preventDefault();
    const location = locationInput.value.trim();
    if (location) {
        fetchWeatherData(location);
    }
}

function toggleDarkMode() {
    const newTheme = darkModeToggle.checked ? 'dark' : 'light';
    document.documentElement.setAttribute('data-bs-theme', newTheme);
    localStorage.setItem('theme', newTheme);

}


// Fetching the weather data
async function fetchWeatherData(location) {
  try {
    showLoading();

    const res = await fetch(
      `https://ultimate-weather.onrender.com/api/weather?location=${location}`
    );

    const data = await res.json();

    renderWeatherData(
      data.current,
      data.forecast,
      data.astronomy,
      { current: { air_quality: data.airQuality } }
    );

  } catch (error) {
    alert("Failed to load weather data");
  } finally {
    hideLoading();
  }
}

function showLoading() {
    loadingSpinner.classList.remove('d-none');
    weatherContainer.classList.add('d-none');
}

function hideLoading() {
    loadingSpinner.classList.add('d-none');
    weatherContainer.classList.remove('d-none');
    weatherContainer.classList.add('fade-in');
}

function renderWeatherData(current, forecast, astronomy, airQuality) {
    renderCurrentWeather(current);
    renderForecast(forecast);
    renderAstronomy(astronomy);
    renderAirQuality(airQuality);
    renderAdditionalWeatherInfo(current);

    if (current.alerts && current.alerts.alert.length > 0) {
        renderWeatherAlerts(current.alerts);
    } else {
        document.getElementById('weatherAlerts').innerHTML = '';
    }

    locationInput.value = `${current.location.name}, ${current.location.country}`;
}

function renderCurrentWeather(data) {
    const current = data.current;
    const location = data.location;

    document.getElementById('currentTemp').textContent = `${current.temp_c}°C`;
    document.getElementById('currentCondition').textContent = current.condition.text;
    document.getElementById('feelsLike').textContent = `Feels like ${current.feelslike_c}°C`;

    document.getElementById('locationName').textContent = location.name;
    document.getElementById('locationDetails').textContent = `${location.region}, ${location.country}`;
    document.getElementById('localTime').textContent = `Local time: ${location.localtime}`;

    const weatherIcon = document.getElementById('currentWeatherIcon');
    weatherIcon.className = '';
    weatherIcon.classList.add('wi', `wi-${getWeatherIconCode(current.condition.code, current.is_day)}`);

    document.getElementById('humidity').textContent = `Humidity: ${current.humidity}%`;
    document.getElementById('windSpeed').textContent = `Wind: ${current.wind_kph} km/h`;
    document.getElementById('uvIndex').textContent = `UV: ${current.uv}`;
    document.getElementById('pressure').textContent = `Pressure: ${current.pressure_mb} mb`;
}

function renderForecast(data) {
    const forecastDays = data.forecast.forecastday;
    const forecastContainer = document.getElementById('forecastDays');
    forecastContainer.innerHTML = '';

    const labels = [];
    const avgTemps = [];
    const maxTemps = [];
    const minTemps = [];

    forecastDays.forEach(day => {
        const date = new Date(day.date);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

        // Create forecast card
        const forecastCard = document.createElement('div');
        forecastCard.className = 'col-md-4 mb-3';
        forecastCard.innerHTML = `
            <div class="card forecast-day h-100">
                <div class="card-body text-center">
                    <h5 class="card-title">${dayName}</h5>
                    <p class="text-muted">${day.date}</p>
                    <div class="weather-icon mb-2 fs-1" >
                        <i class="wi wi-${getWeatherIconCode(day.day.condition.code)}"></i>
                    </div>
                    <p class="mb-1">${day.day.condition.text}</p>
                    <p class="display-6">${day.day.avgtemp_c}°C</p>
                    <div class="d-flex justify-content-around">
                        <span class="text-danger">Max Temp: ${day.day.maxtemp_c}°C</span>
                        <span class="text-primary">Min Temp: ${day.day.mintemp_c}°C</span>
                    </div>
                    <div class="mt-2">
                        <span class="badge bg-secondary me-1">Rain: ${day.day.daily_chance_of_rain}%</span>
                        <span class="badge bg-info">Snow: ${day.day.daily_chance_of_snow}%</span>
                    </div>
                </div>
            </div>
        `;

        forecastContainer.appendChild(forecastCard);

        labels.push(dayName);
        avgTemps.push(day.day.avgtemp_c);
        maxTemps.push(day.day.maxtemp_c);
        minTemps.push(day.day.mintemp_c);
    });

    
}

function renderAstronomy(data) {
    const astro = data.astronomy.astro;

    document.getElementById('sunrise').textContent = astro.sunrise;
    document.getElementById('sunset').textContent = astro.sunset;
    document.getElementById('moonrise').textContent = astro.moonrise;
    document.getElementById('moonset').textContent = astro.moonset;
    document.getElementById('moonPhase').textContent = astro.moon_phase;
}

function renderAirQuality(data) {
    const aqi = data.current.air_quality;

    const usAqi = aqi['us-epa-index'];
    const usAqiElement = document.getElementById('usAqi');
    usAqiElement.textContent = `EPA: ${usAqi}`;
    usAqiElement.className = 'badge aqi-badge-lg ' + getAqiClass(usAqi);

    document.getElementById('aqiStatus').textContent = getAqiStatus(usAqi);

    document.getElementById('pm2_5').textContent = aqi.pm2_5.toFixed(1);
    document.getElementById('pm10').textContent = aqi.pm10.toFixed(1);
    document.getElementById('co').textContent = aqi.co.toFixed(1);
    document.getElementById('no2').textContent = aqi.no2.toFixed(1);
    document.getElementById('o3').textContent = aqi.o3.toFixed(1);
    document.getElementById('so2').textContent = aqi.so2.toFixed(1);

    setPollutantClass('pm2_5', aqi.pm2_5, 'pm25');
    setPollutantClass('pm10', aqi.pm10, 'pm10');
    setPollutantClass('co', aqi.co, 'co');
    setPollutantClass('no2', aqi.no2, 'no2');
    setPollutantClass('o3', aqi.o3, 'o3');
    setPollutantClass('so2', aqi.so2, 'so2');
}

function setPollutantClass(elementId, value, type) {
    const element = document.getElementById(elementId);
    element.className = 'badge ';

    if (type === 'pm25') {
        if (value > 35) element.classList.add('aqi-unhealthy');
        else if (value > 12) element.classList.add('aqi-moderate');
        else element.classList.add('aqi-good');
    } else if (type === 'pm10') {
        if (value > 50) element.classList.add('aqi-unhealthy');
        else if (value > 20) element.classList.add('aqi-moderate');
        else element.classList.add('aqi-good');
    } else {
        if (value > 50) element.classList.add('aqi-unhealthy');
        else if (value > 20) element.classList.add('aqi-moderate');
        else element.classList.add('aqi-good');
    }
}

function renderAdditionalWeatherInfo(data) {
    const current = data.current;

    document.getElementById('windSpeedDetail').textContent = `${current.wind_kph} km/h`;
    document.getElementById('windDir').textContent = current.wind_dir;
    document.getElementById('windGust').textContent = `${current.gust_kph} km/h`;
    document.getElementById('pressureDetail').textContent = `${current.pressure_mb} mb`;
    document.getElementById('uvIndexDetail').textContent = current.uv;

    document.getElementById('humidityDetail').textContent = `${current.humidity}%`;
    document.getElementById('cloudCover').textContent = `${current.cloud}%`;
    document.getElementById('precipitation').textContent = `${current.precip_mm} mm`;
    document.getElementById('visibilityDetail').textContent = `${current.vis_km} km`;

    document.getElementById('feelsLikeDetail').textContent = `${current.feelslike_c}°C`;
    document.getElementById('heatIndex').textContent = current.heatindex_c ? `${current.heatindex_c}°C` : 'N/A';
    document.getElementById('windChill').textContent = current.windchill_c ? `${current.windchill_c}°C` : 'N/A';
    document.getElementById('dewPoint').textContent = current.dewpoint_c ? `${current.dewpoint_c}°C` : 'N/A';
}

function renderWeatherAlerts(alerts) {
    const alertsContainer = document.getElementById('weatherAlerts');
    alertsContainer.innerHTML = '';

    alerts.alert.forEach(alert => {
        const alertElement = document.createElement('div');
        alertElement.className = 'col-12';
        alertElement.innerHTML = `
            <div class="alert alert-danger alert-weather">
                <h5 class="alert-heading">${alert.headline}</h5>
                <p><strong>Areas:</strong> ${alert.areas}</p>
                <p><strong>Effective:</strong> ${alert.effective}</p>
                <p><strong>Expires:</strong> ${alert.expires}</p>
                <hr>
                <p class="mb-0">${alert.desc}</p>
            </div>
        `;

        alertsContainer.appendChild(alertElement);
    });
}

function getWeatherIconCode(code, isDay = 1) {
    const iconMap = {
        1000: isDay ? 'day-sunny' : 'night-clear', 
        1003: isDay ? 'day-cloudy' : 'night-alt-cloudy', 
        1006: 'cloud', 
        1009: 'cloudy', 
        1030: 'fog', 
        1063: isDay ? 'day-rain' : 'night-alt-rain', 
        1066: isDay ? 'day-snow' : 'night-alt-snow', 
        1069: 'sleet', 
        1072: 'rain-mix', 
        1087: 'thunderstorm', 
        1114: 'snow-wind', 
        1117: 'snowflake-cold', 
        1135: 'fog', 
        1147: 'fog', 
        1150: 'sprinkle', 
        1153: 'sprinkle', 
        1168: 'rain', 
        1171: 'rain', 
        1180: isDay ? 'day-showers' : 'night-alt-showers', 
        1183: 'showers', 
        1186: 'rain', 
        1189: 'rain', 
        1192: 'rain-wind', 
        1195: 'rain-wind', 
        1198: 'raindrops', 
        1201: 'raindrops', 
        1204: 'sleet', 
        1207: 'sleet', 
        1210: isDay ? 'day-snow' : 'night-alt-snow', 
        1213: 'snow', 
        1216: 'snow', 
        1219: 'snow', 
        1222: 'snow-wind', 
        1225: 'snow-wind', 
        1237: 'hail', 
        1240: isDay ? 'day-showers' : 'night-alt-showers', 
        1243: 'showers', 
        1246: 'storm-showers', 
        1249: 'sleet', 
        1252: 'sleet', 
        1255: 'snow', 
        1258: 'snow', 
        1261: 'hail', 
        1264: 'hail', 
        1273: isDay ? 'day-thunderstorm' : 'night-alt-thunderstorm', 
        1276: 'thunderstorm', 
        1279: isDay ? 'day-snow-thunderstorm' : 'night-alt-snow-thunderstorm', 
        1282: 'snow-thunderstorm' 
    };

    return iconMap[code] || 'day-sunny';
}

function getMoonPhaseIcon(phase) {
    const phaseLower = phase.toLowerCase();

    if (phaseLower.includes('new')) return 'moon-new';
    if (phaseLower.includes('waxing crescent')) return 'moon-waxing-crescent';
    if (phaseLower.includes('first quarter')) return 'moon-first-quarter';
    if (phaseLower.includes('waxing gibbous')) return 'moon-waxing-gibbous';
    if (phaseLower.includes('full')) return 'moon-full';
    if (phaseLower.includes('waning gibbous')) return 'moon-waning-gibbous';
    if (phaseLower.includes('last quarter')) return 'moon-last-quarter';
    if (phaseLower.includes('waning crescent')) return 'moon-waning-crescent';

    return 'moon-new';
}

function getAqiClass(aqi) {
    if (aqi <= 50) return 'aqi-good';
    if (aqi <= 100) return 'aqi-moderate';
    if (aqi <= 150) return 'aqi-unhealthy-sensitive';
    if (aqi <= 200) return 'aqi-unhealthy';
    if (aqi <= 300) return 'aqi-very-unhealthy';
    return 'aqi-hazardous';
}

function getAqiStatus(aqi) {
    if (aqi <= 50) return 'Good - Air quality is satisfactory.';
    if (aqi <= 100) return 'Moderate - Acceptable quality.';
    if (aqi <= 150) return 'Unhealthy for sensitive groups.';
    if (aqi <= 200) return 'Unhealthy - Health effects possible.';
    if (aqi <= 300) return 'Very unhealthy - Health alert.';
    return 'Hazardous - Emergency conditions.';
}
