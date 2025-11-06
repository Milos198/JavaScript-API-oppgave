async function hentVaer() {
  const city = document.getElementById("city").value;
  const output = document.getElementById("output");
  output.innerHTML = '<div class="loader"></div>';

  const ikonMap = {
    0: "☀️",
    1: "🌤️",
    2: "⛅",
    3: "☁️",
    45: "🌫️",
    48: "🌫️",
    51: "🌦️",
    61: "🌧️",
    71: "❄️",
    73: "❄️",
    75: "❄️",
    80: "🌦️",
    85: "❄️",
    86: "❄️",
    95: "⛈️",
    99: "⛈️",
  };

  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${city}`
    );
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("Fant ikke byen.");
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
    );
    const weatherData = await weatherRes.json();
    const weather = weatherData.current_weather;

    const ikon = ikonMap[weather.weathercode] || "❓";

    settBakgrunnVideo(weather.weathercode);

    output.innerHTML = `
      <div class="weather-box">
        <h2>${name}, ${country}</h2>
        <p class="weather-icon">${ikon}</p>
        <p><strong>Temperatur:</strong> ${weather.temperature}°C</p>
        <p><strong>Vind:</strong> ${weather.windspeed} km/t</p>
        <p><strong>Oppdatert:</strong> ${weather.time}</p>
        <iframe
          class="map-frame"
          src="https://www.openstreetmap.org/export/embed.html?bbox=${
            longitude - 0.05
          },${latitude - 0.05},${longitude + 0.05},${
      latitude + 0.05
    }&layer=mapnik"
        ></iframe>
      </div>
    `;
  } catch (error) {
    output.innerHTML = `<p style="color:red;">Feil: ${error.message}</p>`;
  }
}

function settBakgrunnVideo(weathercode) {
  const video = document.getElementById("background-video");
  const source = video.querySelector("source");

  let filename = "default.mp4";

  if ([0, 1].includes(weathercode)) filename = "sunny.mp4";
  else if ([2].includes(weathercode)) filename = "cloudy.mp4";
  else if ([3].includes(weathercode)) filename = "overcast.mp4";
  else if ([45, 48].includes(weathercode)) filename = "foggy.mp4";
  else if ([51, 61, 80].includes(weathercode)) filename = "rainy.mp4";
  else if ([95, 99].includes(weathercode)) filename = "stormy.mp4";
  else if ([71, 73, 75, 85, 86].includes(weathercode)) filename = "snowy.mp4";

  source.setAttribute("src", `videos/${filename}`);
  video.load();
}

document.getElementById("city").addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    hentVaer();
  }
});
