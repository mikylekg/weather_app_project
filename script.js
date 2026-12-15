const regionInput = document.querySelector('.input-region')
const searchBtn = document.querySelector('.btn-search')

const notFoundSection = document.querySelector('.not-found')
const searchRegionSection = document.querySelector('.search-region')
const infoWeatherSection = document.querySelector('.info-weather')
const apiKey = '88791a0d036a697054de4accc3eaae15'

const regionTxt = document.querySelector('.txt-region')
const tempuratureTxt = document.querySelector('.txt-tempurature')
const conditionTxt = document.querySelector('.txt-condition')
const humidityValueTxt = document.querySelector('.txt-humidity-value')
const windValueTxt = document.querySelector('.txt-wind-value')
const weatherSummaryImg = document.querySelector('.img-weather-summary')
const currentDateTxt = document.querySelector('.txt-current-data')


const forecastItemsContainer = document.querySelector('.container-forecast-items')


searchBtn.addEventListener('click', () => {
    if (regionInput.value.trim() != '') {
        updateWeatherInfo(regionInput.value)
        regionInput.value = ''
        regionInput.blur()
    }
})

regionInput.addEventListener('keydown', (event) => {
    if (event.key == 'Enter' && regionInput.value.trim() != '') {
        updateWeatherInfo(regionInput.value)
        regionInput.value = ''
        regionInput.blur()
    }
})

async function getFetchData(endPoint, region) {
    const apiUrl = `https://api.openweathermap.org/data/2.5/${endPoint}?q=${region}&appid=${apiKey}&units=metric`

    const response = await fetch(apiUrl)

    return response.json()
}

function getWeatherIcon(id) {
    if (id <= 232) return 'thunderstorm.svg'
    if (id <= 321) return 'drizzle.svg'
    if (id <= 531) return 'rain.svg'
    if (id <= 622) return 'snow.svg'
    if (id <= 781) return 'atmosphere.svg'
    if (id <= 800) return 'clear.svg'
    else return 'clouds.svg'

}

function getCurrentDate() {
    const currentDate = new Date()
    const options = {
        weekday: 'short',
        day: '2-digit',
        month: 'short'
    }

    return currentDate.toLocaleDateString('en-GB', options)
}

async function updateWeatherInfo(region) {
    const weatherData = await getFetchData('weather', region)

    if (weatherData.cod != 200) {
        showDisplaySection(notFoundSection)
        return
    }

    const {
        name: country,
        main: { temp, humidity },
        weather: [{ id, main }],
        wind: { speed }
    } = weatherData

    regionTxt.textContent = country
    tempuratureTxt.textContent = Math.round(temp) + '°C'
    conditionTxt.textContent = main
    humidityValueTxt.textContent = humidity + '%'
    windValueTxt.textContent = speed + 'M/s'

    currentDateTxt.textContent = getCurrentDate()
    weatherSummaryImg.src = `assets/weather/${getWeatherIcon(id)}`

    await updateForecastInfo(region)
    showDisplaySection(infoWeatherSection)
}

async function updateForecastInfo(region) {
    const forecastData = await getFetchData('forecast', region)

    const timeTaken = '12:00:00'
    const todayDate = new Date().toISOString().split('T')[0]

    forecastItemsContainer.innerHTML = ''
    forecastData.list.forEach(forecastWeather => {
        if(forecastWeather.dt_txt.includes(timeTaken) &! forecastWeather.dt_txt.includes(todayDate)) {
            updateForecastItems(forecastWeather)
        }
    })
}

function updateForecastItems(weatherData) {
    const {
        dt_txt: date,
        weather: [{ id }],
        main: { temp }
    } = weatherData

    const dateTaken = new Date(date)
    const dateOption = {
        day: '2-digit',
        month: 'short'
    }
    const dateResult = dateTaken.toLocaleDateString('en-US', dateOption)

    const forecastItem = `
        <div class="item-forecast">
            <h5 class="item-forecast-date txt-normal">${dateResult}</h5>
            <img
              src="assets/weather/${getWeatherIcon(id)}"
              class="item-forecast-img"
            />
            <h5 class="item-forcast-tempurature">${Math.round(temp)}°C</h5>
        </div>
    `

    forecastItemsContainer.insertAdjacentHTML('beforeend', forecastItem)
}

function showDisplaySection(section) {
    [infoWeatherSection, searchRegionSection, notFoundSection]

        .forEach(section =>  section.style.display = 'none')

        section.style.display = 'flex'
    }