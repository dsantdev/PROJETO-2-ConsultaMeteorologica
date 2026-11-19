// ===== Endereços das APIs =====
const geoUrl = "https://geocoding-api.open-meteo.com/v1/search";
const weatherUrl = "https://api.open-meteo.com/v1/forecast";

// ===== Códigos do tempo =====
const weatherCodes = {
    0: "Céu limpo",
    1: "Predominantemente limpo",
    2: "Parcialmente nublado",
    3: "Nublado",
    45: "Neblina",
    48: "Neblina com geada",
    51: "Garoa fraca",
    53: "Garoa moderada",
    55: "Garoa intensa",
    61: "Chuva fraca",
    63: "Chuva moderada",
    65: "Chuva forte",
    71: "Neve fraca",
    73: "Neve moderada",
    75: "Neve forte",
    80: "Pancadas de chuva fracas",
    81: "Pancadas de chuva moderadas",
    82: "Pancadas de chuva fortes",
    95: "Trovoada",
    96: "Trovoada com granizo",
    99: "Trovoada com granizo forte"
};

// ===== Variáveis =====
let selectedCity = null;
let favorites = [];

// ===== Elementos da página =====
const form = document.getElementById("search");
const input = document.getElementById("city_name");
const messageEl = document.getElementById("message");
const resultsEl = document.getElementById("results");
const emptyWeatherEl = document.getElementById("empty_weather");
const titleEl = document.getElementById("title");
const currentEl = document.getElementById("current");
const favButton = document.getElementById("fav_button");
const forecastEl = document.getElementById("forecast");
const favoritesListEl = document.getElementById("favorites_list");

// ===== Mensagens =====
function showMessage(text, type) {
    messageEl.textContent = text;
    messageEl.className = type;
    messageEl.hidden = false;
}

function hideMessage() {
    messageEl.hidden = true;
}

// ===== Funções de apoio =====
function getDescription(code) {
    return weatherCodes[code] || "Condição desconhecida";
}

// Se a API não enviar o valor, mostra "Indisponível"
function show(value, unit) {
    if (value === undefined || value === null) {
        return "Indisponível";
    }
    return value + " " + unit;
}

// ===== Buscar cidades (1ª requisição) =====
async function searchCities(name) {
    const url = geoUrl + "?name=" + encodeURIComponent(name) + "&count=5&language=pt&format=json";

    const response = await fetch(url);
    if (!response.ok) {
        throw new Error("Erro na requisição");
    }

    const data = await response.json();
    return data.results || [];
}

function showResults(cities) {
    resultsEl.innerHTML = "";

    cities.forEach(function (city) {
        const li = document.createElement("li");
        // Alguns lugares não têm estado (admin1), por isso o if
        let text = city.name;
        if (city.admin1) {
            text += ", " + city.admin1;
        }
        li.textContent = text + " - " + city.country + " ";

        const button = document.createElement("button");
        button.textContent = "Ver clima";
        button.addEventListener("click", function () {
            selectCity(city);
        });

        li.appendChild(button);
        resultsEl.appendChild(li);
    });
}

// ===== Buscar o clima (2ª requisição) =====
async function getWeather(city) {
    const url = weatherUrl
        + "?latitude=" + city.latitude
        + "&longitude=" + city.longitude
        + "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m"
        + "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max"
        + "&timezone=auto&forecast_days=5";

    const response = await fetch(url);
    if (!response.ok) {
        throw new Error("Erro na requisição");
    }

    return await response.json();
}

function showCurrent(city, data) {
    const c = data.current;
    const u = data.current_units;

    emptyWeatherEl.hidden = true;
    titleEl.textContent = city.name + ", " + city.country;

    currentEl.innerHTML = `
        <p>Temperatura: ${show(c.temperature_2m, u.temperature_2m)}</p>
        <p>Condição: ${getDescription(c.weather_code)}</p>
        <p>Vento: ${show(c.wind_speed_10m, u.wind_speed_10m)}</p>
        <p>Sensação térmica: ${show(c.apparent_temperature, u.apparent_temperature)}</p>
        <p>Umidade: ${show(c.relative_humidity_2m, u.relative_humidity_2m)}</p>
    `;
}

function showForecast(data) {
    const d = data.daily;
    const u = data.daily_units;

    forecastEl.innerHTML = "";

    for (let i = 0; i < d.time.length; i++) {
        const date = new Date(d.time[i] + "T00:00:00").toLocaleDateString("pt-BR", {
            weekday: "short",
            day: "2-digit",
            month: "2-digit"
        });

        forecastEl.innerHTML += `
            <div class="day">
                <h3>${date}</h3>
                <p>${getDescription(d.weather_code[i])}</p>
                <p>Mín: ${show(d.temperature_2m_min[i], u.temperature_2m_min)}</p>
                <p>Máx: ${show(d.temperature_2m_max[i], u.temperature_2m_max)}</p>
                <p>Chuva: ${show(d.precipitation_probability_max[i], u.precipitation_probability_max)}</p>
            </div>
        `;
    }
}

async function selectCity(city) {
    selectedCity = city;

    // Limpa os dados da cidade anterior
    titleEl.textContent = "";
    currentEl.innerHTML = "";
    forecastEl.innerHTML = "";
    favButton.hidden = true;

    showMessage("Carregando o clima...", "loading");

    try {
        const data = await getWeather(city);
        showCurrent(city, data);
        showForecast(data);
        favButton.hidden = false;
        hideMessage();
    } catch (error) {
        showMessage("Erro ao consultar a previsão. Tente novamente.", "error");
    }
}

// ===== Favoritos =====
function loadFavorites() {
    try {
        const saved = JSON.parse(localStorage.getItem("favoriteCities"));
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
}

function saveFavorites() {
    localStorage.setItem("favoriteCities", JSON.stringify(favorites));
}

function addFavorite(city) {
    // Verifica se a cidade já está na lista
    const exists = favorites.some(function (fav) {
        return fav.id === city.id && fav.latitude === city.latitude && fav.longitude === city.longitude;
    });

    if (exists) {
        showMessage("Essa cidade já está nos favoritos.", "error");
        return;
    }

    favorites.push(city);
    saveFavorites();
    showFavorites();
    showMessage("Cidade adicionada aos favoritos.", "success");
}

function removeFavorite(index) {
    favorites.splice(index, 1);
    saveFavorites();
    showFavorites();
}

function showFavorites() {
    favoritesListEl.innerHTML = "";

    if (favorites.length === 0) {
        favoritesListEl.innerHTML = "<li>Nenhuma cidade favorita ainda.</li>";
        return;
    }

    favorites.forEach(function (fav, index) {
        const li = document.createElement("li");
        li.textContent = fav.name + " - " + fav.country + " ";

        const viewButton = document.createElement("button");
        viewButton.textContent = "Ver clima";
        viewButton.addEventListener("click", function () {
            selectCity(fav);
        });

        const removeButton = document.createElement("button");
        removeButton.textContent = "Remover";
        removeButton.className = "remove";
        removeButton.addEventListener("click", function () {
            removeFavorite(index);
        });

        li.appendChild(viewButton);
        li.appendChild(removeButton);
        favoritesListEl.appendChild(li);
    });
}

// ===== Eventos =====
form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = input.value.trim();

    if (name === "") {
        showMessage("Digite o nome de uma cidade.", "error");
        return;
    }

    resultsEl.innerHTML = "";
    showMessage("Buscando cidades...", "loading");

    try {
        const cities = await searchCities(name);

        if (cities.length === 0) {
            showMessage("Nenhuma cidade encontrada.", "error");
            return;
        }

        hideMessage();
        showResults(cities);
    } catch (error) {
        showMessage("Erro ao localizar a cidade. Tente novamente.", "error");
    }
});

favButton.addEventListener("click", function () {
    if (selectedCity) {
        addFavorite(selectedCity);
    }
});

// ===== Ao abrir a página =====
favorites = loadFavorites();
showFavorites();