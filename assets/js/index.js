let apodUrl = "https://science.nasa.gov/wp-json/wp/v2/apod-basic";
let launchesUrl =
  "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10";
let planetsUrl = "https://solar-system-opendata-proxy.vercel.app/api/planets";

let currentHdurl = "";

function roundNumber(num, digits) {
  let factor = 10 ** digits;
  let scaled = num * factor;
  let whole = scaled - (scaled % 1);
  let fraction = scaled - whole;
  if (fraction >= 0.5) {
    whole = whole + 1;
  }
  if (fraction <= -0.5) {
    whole = whole - 1;
  }
  return whole / factor;
}

function formatNumber(num, digits) {
  let text = "" + roundNumber(num, digits);
  let parts = text.split(".");
  if (digits === 0) {
    return text;
  }
  if (parts.length === 1) {
    text = text + ".";
    for (let i = 0; i < digits; i++) {
      text = text + "0";
    }
  } else {
    let missing = digits - parts[1].length;
    for (let i = 0; i < missing; i++) {
      text = text + "0";
    }
  }
  return text;
}

function absNumber(num) {
  if (num < 0) {
    num = -num;
  }
  return num;
}

function planetKey(planetName) {
  if (planetName === "Mercury") {
    return "mercury";
  }
  if (planetName === "Venus") {
    return "venus";
  }
  if (planetName === "Earth") {
    return "earth";
  }
  if (planetName === "Mars") {
    return "mars";
  }
  if (planetName === "Jupiter") {
    return "jupiter";
  }
  if (planetName === "Saturn") {
    return "saturn";
  }
  if (planetName === "Uranus") {
    return "uranus";
  }
  return "neptune";
}

function planetImage(planetName) {
  if (planetName === "Mercury") {
    return "./assets/images/mercury.png";
  }
  if (planetName === "Venus") {
    return "./assets/images/venus.png";
  }
  if (planetName === "Earth") {
    return "./assets/images/earth.png";
  }
  if (planetName === "Mars") {
    return "./assets/images/mars.png";
  }
  if (planetName === "Jupiter") {
    return "./assets/images/jupiter.png";
  }
  if (planetName === "Saturn") {
    return "./assets/images/saturn.png";
  }
  if (planetName === "Uranus") {
    return "./assets/images/uranus.png";
  }
  return "./assets/images/neptune.png";
}

function statusClass(statusAbbreviation) {
  if (statusAbbreviation === "Go") {
    return "bg-green-500/20 text-green-400";
  }
  if (statusAbbreviation === "Success") {
    return "bg-green-500/20 text-green-400";
  }
  if (statusAbbreviation === "TBD") {
    return "bg-yellow-500/20 text-yellow-400";
  }
  if (statusAbbreviation === "TBC") {
    return "bg-yellow-500/20 text-yellow-400";
  }
  if (statusAbbreviation === "Hold") {
    return "bg-red-500/20 text-red-400";
  }
  if (statusAbbreviation === "Failure") {
    return "bg-red-500/20 text-red-400";
  }
  return "bg-blue-500/20 text-blue-400";
}

function typeClass(typeName) {
  if (typeName === "Terrestrial") {
    return "bg-orange-500/50 text-orange-200";
  }
  if (typeName === "Gas Giant") {
    return "bg-purple-500/50 text-purple-200";
  }
  return "bg-blue-500/50 text-blue-200";
}

let monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function monthNumber(monthText) {
  for (let i = 0; i < monthNames.length; i++) {
    let candidate = "" + (i + 1);
    if (candidate.length < 2) {
      candidate = "0" + candidate;
    }
    if (candidate === monthText) {
      return i + 1;
    }
  }
  return 1;
}

function digitValue(character) {
  let digits = "0123456789";
  for (let i = 0; i < digits.length; i++) {
    if (digits[i] === character) {
      return i;
    }
  }
  return 0;
}

function formatDate(dateString) {
  if (dateString === null) {
    return "TBD";
  }
  if (dateString === undefined) {
    return "TBD";
  }
  let text = "" + dateString;
  if (text === "") {
    return "TBD";
  }
  let parts = text.split("T");
  let datePieces = parts[0].split("-");
  if (datePieces.length < 3) {
    return text;
  }
  let monthIndex = monthNumber(datePieces[1]);
  let dayText = datePieces[2];
  if (dayText.length === 2) {
    if (dayText[0] === "0") {
      dayText = dayText.substring(1);
    }
  }
  return monthNames[monthIndex - 1] + " " + dayText + ", " + datePieces[0];
}

function formatTime(dateString) {
  if (dateString === null) {
    return "TBD";
  }
  if (dateString === undefined) {
    return "TBD";
  }
  let text = "" + dateString;
  let parts = text.split("T");
  if (parts.length < 2) {
    return text;
  }
  let timePart = parts[1];
  if (timePart.length < 5) {
    return timePart;
  }
  let hourNumber = digitValue(timePart[0]) * 10 + digitValue(timePart[1]);
  let minuteText = timePart.substring(3, 5);
  let suffix = "AM";
  if (hourNumber >= 12) {
    suffix = "PM";
  }
  if (hourNumber > 12) {
    hourNumber = hourNumber - 12;
  }
  if (hourNumber === 0) {
    hourNumber = 12;
  }
  let hourText = "" + hourNumber;
  if (hourText.length < 2) {
    hourText = "0" + hourText;
  }
  return hourText + ":" + minuteText + " " + suffix + " UTC";
}

function formatThousands(num) {
  let rounded = roundNumber(num, 0);
  let text = "" + rounded;
  let negative = false;
  if (text[0] === "-") {
    negative = true;
    text = text.substring(1);
  }
  let result = "";
  let count = 0;
  for (let i = text.length - 1; i >= 0; i--) {
    result = text[i] + result;
    count = count + 1;
    if (count === 3) {
      if (i > 0) {
        result = "," + result;
      }
      count = 0;
    }
  }
  if (negative) {
    result = "-" + result;
  }
  return result;
}

function formatOrbitalPeriod(days) {
  if (days > 1000) {
    return formatNumber(days / 365.25, 1) + " years";
  }
  return formatNumber(days, 0) + " days";
}

function planetType(planetName) {
  if (planetName === "Jupiter") {
    return "Gas Giant";
  }
  if (planetName === "Saturn") {
    return "Gas Giant";
  }
  if (planetName === "Uranus") {
    return "Ice Giant";
  }
  if (planetName === "Neptune") {
    return "Ice Giant";
  }
  return "Terrestrial";
}

function planetColor(planetName) {
  if (planetName === "Mercury") {
    return "#eab308";
  }
  if (planetName === "Venus") {
    return "#f97316";
  }
  if (planetName === "Earth") {
    return "#3b82f6";
  }
  if (planetName === "Mars") {
    return "#ef4444";
  }
  if (planetName === "Jupiter") {
    return "#fb923c";
  }
  if (planetName === "Saturn") {
    return "#facc15";
  }
  if (planetName === "Uranus") {
    return "#06b6d4";
  }
  return "#2563eb";
}

function showSection(sectionId) {
  let sections = document.querySelectorAll(".app-section");
  for (let i = 0; i < sections.length; i++) {
    sections[i].classList.add("hidden");
  }
  document.getElementById(sectionId).classList.remove("hidden");

  let links = document.querySelectorAll(".nav-link");
  for (let i = 0; i < links.length; i++) {
    links[i].classList.remove("bg-blue-500/10");
    links[i].classList.remove("text-blue-400");
    links[i].classList.add("text-slate-300");

    if (links[i].getAttribute("data-section") === sectionId) {
      links[i].classList.remove("text-slate-300");
      links[i].classList.add("bg-blue-500/10");
      links[i].classList.add("text-blue-400");
    }
  }
}

async function getTodayInSpace(date = "") {
  let loading = document.getElementById("apod-loading");
  let image = document.getElementById("apod-image");
  let failed = false;

  let url = apodUrl;
  if (date !== "") {
    let dateParts = date.split("-");
    let shortYear = dateParts[0] - 2000;
    url = url + "/" + shortYear + dateParts[1] + dateParts[2];
  }

  loading.innerHTML = `
    <i class="fas fa-spinner fa-spin text-4xl text-blue-400 mb-4"></i>
    <p class="text-slate-400">Loading today's image...</p>
  `;
  image.classList.add("hidden");
  loading.classList.remove("hidden");

  try {
    let response = await fetch(url);
    if (response.status >= 200 && response.status < 300) {
      let data = await response.json();
      if (date === "") {
        data = data[0];
        applyTodayDate(data.date);
      }
      displayTodayInSpace(data);
    } else {
      console.log("error apod " + response.status);
      failed = true;
      loading.innerHTML = `
        <i class="fas fa-exclamation-triangle text-4xl text-red-400 mb-4"></i>
        <p class="text-slate-400">Failed to load today's image</p>
        <p class="text-slate-500 text-sm mt-2">error apod ${response.status}</p>
      `;
    }
  } catch (err) {
    console.log(err.message);
    failed = true;
    loading.innerHTML = `
      <i class="fas fa-exclamation-triangle text-4xl text-red-400 mb-4"></i>
      <p class="text-slate-400">Failed to load today's image</p>
      <p class="text-slate-500 text-sm mt-2">${err.message}</p>
    `;
  } finally {
    if (failed === false) {
      loading.classList.add("hidden");
    }
  }
}

function displayTodayInSpace(data) {
  let image = document.getElementById("apod-image");
  let copyright = document.getElementById("apod-copyright");
  let longDate = formatDate(data.date);

  let mediaType = "Video";
  if (data.media_type === "image") {
    mediaType = "Image";
  }

  document.getElementById("apod-date").textContent =
    "Astronomy Picture of the Day - " + longDate;
  document.getElementById("apod-date-detail").innerHTML =
    '<i class="far fa-calendar mr-2"></i>' + longDate;
  document.getElementById("apod-date-info").textContent = longDate;
  document.getElementById("apod-title").textContent = data.title;

  let explanation = "";
  if (data.explanation) {
    explanation = data.explanation;
  }
  let explanationParts = explanation.split("<strong>Explanation:</strong>");
  explanation = explanationParts.join("");
  document.getElementById("apod-explanation").innerHTML = explanation.trim();

  document.getElementById("apod-media-type").textContent = mediaType;

  let credit = data.copyright;
  if (data.credit) {
    credit = data.credit;
  }

  if (credit) {
    copyright.innerHTML = '<i class="fas fa-copyright mr-1"></i>' + credit;
    copyright.classList.remove("hidden");
  } else {
    copyright.classList.add("hidden");
  }

  if (data.hdurl) {
    image.src = data.hdurl;
    image.alt = data.title;
    currentHdurl = data.hdurl;
  } else {
    image.src = "./assets/images/placeholder.webp";
    image.alt = data.title;
    currentHdurl = "";
  }

  image.classList.remove("hidden");
}

async function getUpcomingLaunches() {
  try {
    let response = await fetch(launchesUrl);
    if (response.status >= 200 && response.status < 300) {
      let data = await response.json();
      displayFeaturedLaunch(data.results);
      displayLaunchCards(data.results);
    } else {
      console.log("error launches " + response.status);
      document.getElementById("featured-launch").innerHTML = `
        <div class="text-center py-12">
          <i class="fas fa-exclamation-triangle text-red-400 text-5xl mb-4"></i>
          <p class="text-slate-400 text-lg">Failed to load launches data</p>
          <p class="text-slate-500 text-sm mt-2">error launches ${response.status}</p>
        </div>
      `;
      document.getElementById("launches-grid").innerHTML = "";
    }
  } catch (err) {
    console.log(err.message);
    document.getElementById("featured-launch").innerHTML = `
      <div class="text-center py-12">
        <i class="fas fa-exclamation-triangle text-red-400 text-5xl mb-4"></i>
        <p class="text-slate-400 text-lg">Failed to load launches data</p>
        <p class="text-slate-500 text-sm mt-2">${err.message}</p>
      </div>
    `;
    document.getElementById("launches-grid").innerHTML = "";
  }
}

function displayFeaturedLaunch(allLaunches) {
  let featured = allLaunches[0];
  let cartona = "";

  if (featured) {
    let status = "TBD";
    if (featured.status) {
      status = featured.status.abbrev;
    }

    let provider = "";
    if (featured.launch_service_provider) {
      provider = featured.launch_service_provider.name;
    }

    let rocket = "";
    if (featured.rocket) {
      rocket = featured.rocket.configuration.name;
    }

    let location = "";
    let country = "";
    if (featured.pad) {
      location = featured.pad.location.name;
      if (featured.pad.country) {
        country = featured.pad.country.name;
      }
    }

    let description = "No mission description available.";
    if (featured.mission) {
      if (featured.mission.description) {
        description = featured.mission.description;
      }
    }

    let imageUrl = "";
    if (featured.image) {
      if (featured.image.image_url) {
        imageUrl = featured.image.image_url;
      }
    }
    if (imageUrl === "") {
      if (featured.rocket) {
        if (featured.rocket.configuration.image_url) {
          imageUrl = featured.rocket.configuration.image_url;
        }
      }
    }

    let imageBlock = "";
    if (imageUrl !== "") {
      imageBlock = `<img src="${imageUrl}" alt="${featured.name}" class="w-full h-full object-cover" />`;
    } else {
      imageBlock = `<div class="flex items-center justify-center h-full min-h-[400px] bg-slate-800">
                      <i class="fas fa-rocket text-9xl text-slate-700/50"></i>
                    </div>`;
    }

    cartona = `
      <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">
        <div class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
          <div class="flex flex-col justify-between">
            <div>
              <div class="flex items-center gap-3 mb-4">
                <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2">
                  <i class="fas fa-star"></i>
                  Featured Launch
                </span>
                <span class="px-4 py-1.5 ${statusClass(status)} rounded-full text-sm font-semibold">${status}</span>
              </div>
              <h3 class="text-3xl font-bold mb-3 leading-tight">${featured.name}</h3>
              <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">
                <div class="flex items-center gap-2">
                  <i class="fas fa-building"></i>
                  <span>${provider}</span>
                </div>
                <div class="flex items-center gap-2">
                  <i class="fas fa-rocket"></i>
                  <span>${rocket}</span>
                </div>
              </div>
              <div class="grid xl:grid-cols-2 gap-4 mb-6">
                <div class="bg-slate-900/50 rounded-xl p-4">
                  <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                    <i class="fas fa-calendar"></i>
                    Launch Date
                  </p>
                  <p class="font-semibold">${formatDate(featured.net)}</p>
                </div>
                <div class="bg-slate-900/50 rounded-xl p-4">
                  <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                    <i class="fas fa-clock"></i>
                    Launch Time
                  </p>
                  <p class="font-semibold">${formatTime(featured.net)}</p>
                </div>
                <div class="bg-slate-900/50 rounded-xl p-4">
                  <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                    <i class="fas fa-map-marker-alt"></i>
                    Location
                  </p>
                  <p class="font-semibold text-sm">${location}</p>
                </div>
                <div class="bg-slate-900/50 rounded-xl p-4">
                  <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                    <i class="fas fa-globe"></i>
                    Country
                  </p>
                  <p class="font-semibold">${country}</p>
                </div>
              </div>
              <p class="text-slate-300 leading-relaxed mb-6">${description}</p>
            </div>
            <div class="flex flex-col md:flex-row gap-3">
              <button class="flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2">
                <i class="fas fa-info-circle"></i>
                View Full Details
              </button>
              <div class="icons self-end md:self-center">
                <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">
                  <i class="far fa-heart"></i>
                </button>
                <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">
                  <i class="fas fa-bell"></i>
                </button>
              </div>
            </div>
          </div>
          <div class="relative">
            <div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50">
              ${imageBlock}
              <div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  document.getElementById("featured-launch").innerHTML = cartona;
}

function displayLaunchCards(allLaunches) {
  let cartona = "";

  for (let i = 1; i < allLaunches.length; i++) {
    let launch = allLaunches[i];

    let status = "TBD";
    if (launch.status) {
      status = launch.status.abbrev;
    }

    let provider = "";
    if (launch.launch_service_provider) {
      provider = launch.launch_service_provider.name;
    }

    let rocket = "";
    if (launch.rocket) {
      rocket = launch.rocket.configuration.name;
    }

    let location = "";
    if (launch.pad) {
      location = launch.pad.location.name;
    }

    let imageUrl = "";
    if (launch.image) {
      if (launch.image.image_url) {
        imageUrl = launch.image.image_url;
      }
    }
    if (imageUrl === "") {
      if (launch.rocket) {
        if (launch.rocket.configuration.image_url) {
          imageUrl = launch.rocket.configuration.image_url;
        }
      }
    }

    let imageBlock = "";
    if (imageUrl !== "") {
      imageBlock = `<img src="${imageUrl}" alt="${launch.name}" class="w-full h-full object-cover" />`;
    } else {
      imageBlock = `<i class="fas fa-space-shuttle text-5xl text-slate-700"></i>`;
    }

    cartona += `
      <div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer">
        <div class="relative h-48 bg-slate-900/50 flex items-center justify-center">
          ${imageBlock}
          <div class="absolute top-3 right-3">
            <span class="px-3 py-1 ${statusClass(status)} backdrop-blur-sm rounded-full text-xs font-semibold">${status}</span>
          </div>
        </div>
        <div class="p-5">
          <div class="mb-3">
            <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">${launch.name}</h4>
            <p class="text-sm text-slate-400 flex items-center gap-2">
              <i class="fas fa-building text-xs"></i>
              ${provider}
            </p>
          </div>
          <div class="space-y-2 mb-4">
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-calendar text-slate-500 w-4"></i>
              <span class="text-slate-300">${formatDate(launch.net)}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-clock text-slate-500 w-4"></i>
              <span class="text-slate-300">${formatTime(launch.net)}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-rocket text-slate-500 w-4"></i>
              <span class="text-slate-300">${rocket}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
              <span class="text-slate-300 line-clamp-1">${location}</span>
            </div>
          </div>
          <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
            <button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">Details</button>
            <button class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors">
              <i class="far fa-heart"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  document.getElementById("launches-grid").innerHTML = cartona;
  document.getElementById("launches-count").textContent =
    allLaunches.length + " Launches";
  document.getElementById("launches-count-mobile").textContent =
    allLaunches.length;
}

async function getPlanets() {
  try {
    let response = await fetch(planetsUrl);
    if (response.status >= 200 && response.status < 300) {
      let data = await response.json();

      let allPlanets = [];
      for (let i = 0; i < data.bodies.length; i++) {
        if (data.bodies[i].isPlanet === true) {
          allPlanets.push(data.bodies[i]);
        }
      }

      let planetOrder = [
        "Mercury",
        "Venus",
        "Earth",
        "Mars",
        "Jupiter",
        "Saturn",
        "Uranus",
        "Neptune",
      ];

      let orderedPlanets = [];
      for (let i = 0; i < planetOrder.length; i++) {
        for (let j = 0; j < allPlanets.length; j++) {
          if (allPlanets[j].englishName === planetOrder[i]) {
            orderedPlanets.push(allPlanets[j]);
          }
        }
      }
      allPlanets = orderedPlanets;

      displayPlanetCards(allPlanets);
      displayComparisonTable(allPlanets);
      displayPlanetDetails(allPlanets[2]);
    } else {
      console.log("error planets " + response.status);
      document.getElementById("planets-grid").innerHTML = `
        <div class="col-span-full text-center py-8">
          <i class="fas fa-exclamation-triangle text-red-400 text-4xl mb-4"></i>
          <p class="text-slate-400">Failed to load planets data</p>
          <p class="text-slate-500 text-sm mt-2">error planets ${response.status}</p>
        </div>
      `;
    }
  } catch (err) {
    console.log(err.message);
    document.getElementById("planets-grid").innerHTML = `
      <div class="col-span-full text-center py-8">
        <i class="fas fa-exclamation-triangle text-red-400 text-4xl mb-4"></i>
        <p class="text-slate-400">Failed to load planets data</p>
        <p class="text-slate-500 text-sm mt-2">${err.message}</p>
      </div>
    `;
  }
}

function displayPlanetCards(allPlanets) {
  let cards = document.querySelectorAll(".planet-card");

  for (let i = 0; i < cards.length; i++) {
    let card = cards[i];
    let planetId = card.getAttribute("data-planet-id");
    let planet = null;

    for (let j = 0; j < allPlanets.length; j++) {
      if (planetKey(allPlanets[j].englishName) === planetId) {
        planet = allPlanets[j];
      }
    }

    if (planet) {
      let distance = formatNumber(planet.semimajorAxis / 149597870.7, 2);
      card.lastElementChild.textContent = distance + " AU";

      card.addEventListener("click", function () {
        displayPlanetDetails(planet);
      });
    }
  }
}

function displayPlanetDetails(planet) {
  let mass = planet.mass;
  let volume = planet.vol;

  let moons = 0;
  if (planet.moons) {
    moons = planet.moons.length;
  }

  document.getElementById("planet-detail-image").src = planetImage(
    planet.englishName
  );
  document.getElementById("planet-detail-image").alt = planet.englishName;
  document.getElementById("planet-detail-name").textContent =
    planet.englishName;
  document.getElementById("planet-detail-description").textContent =
    planet.description;

  document.getElementById("planet-distance").textContent =
    formatNumber(planet.semimajorAxis / 1000000, 1) + "M km";
  document.getElementById("planet-radius").textContent =
    formatThousands(planet.meanRadius) +
    " km";

  if (mass) {
    document.getElementById("planet-mass").innerHTML =
      formatNumber(mass.massValue, 2) + " × 10<sup>" + mass.massExponent + "</sup> kg";
  } else {
    document.getElementById("planet-mass").textContent = "N/A";
  }

  document.getElementById("planet-density").textContent =
    formatNumber(planet.density, 2) + " g/cm³";
  document.getElementById("planet-orbital-period").textContent =
    formatOrbitalPeriod(planet.sideralOrbit);
  document.getElementById("planet-rotation").textContent =
    formatNumber(absNumber(planet.sideralRotation), 1) + " hours";
  document.getElementById("planet-moons").textContent = moons;
  document.getElementById("planet-gravity").textContent =
    formatNumber(planet.gravity, 1) + " m/s²";

  let discoverer = "Known since antiquity";
  if (planet.discoveredBy) {
    discoverer = planet.discoveredBy;
  }
  document.getElementById("planet-discoverer").textContent = discoverer;

  let discoveryDate = "Ancient times";
  if (planet.discoveryDate) {
    discoveryDate = planet.discoveryDate;
  }
  document.getElementById("planet-discovery-date").textContent = discoveryDate;

  document.getElementById("planet-body-type").textContent = planet.bodyType;

  if (volume) {
    document.getElementById("planet-volume").innerHTML =
      volume.volValue + " × 10<sup>" + volume.volExponent + "</sup> km³";
  } else {
    document.getElementById("planet-volume").textContent = "N/A";
  }

  let massText = "N/A";
  if (mass) {
    massText = formatNumber(mass.massValue, 2) + " × 10^" + mass.massExponent + " kg";
  }

  document.getElementById("planet-facts").innerHTML = `
    <li class="flex items-start">
      <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
      <span class="text-slate-300">Mass: ${massText}</span>
    </li>
    <li class="flex items-start">
      <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
      <span class="text-slate-300">Surface gravity: ${formatNumber(planet.gravity, 2)} m/s²</span>
    </li>
    <li class="flex items-start">
      <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
      <span class="text-slate-300">Density: ${formatNumber(planet.density, 4)} g/cm³</span>
    </li>
    <li class="flex items-start">
      <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
      <span class="text-slate-300">Axial tilt: ${formatNumber(planet.axialTilt, 2)}°</span>
    </li>
  `;

  document.getElementById("planet-perihelion").textContent =
    formatNumber(planet.perihelion / 1000000, 1) + "M km";
  document.getElementById("planet-aphelion").textContent =
    formatNumber(planet.aphelion / 1000000, 1) + "M km";
  document.getElementById("planet-eccentricity").textContent =
    formatNumber(planet.eccentricity, 4);
  document.getElementById("planet-inclination").textContent =
    formatNumber(planet.inclination, 2) + "°";
  document.getElementById("planet-axial-tilt").textContent =
    formatNumber(planet.axialTilt, 2) + "°";
  document.getElementById("planet-temp").textContent =
    formatNumber(planet.avgTemp - 273.15, 0) + "°C";
  document.getElementById("planet-escape").textContent =
    formatNumber(planet.escape / 1000, 1) + " km/s";
}

function displayComparisonTable(allPlanets) {
  let earth = allPlanets[2];
  let earthMass = earth.mass.massValue * 10 ** earth.mass.massExponent;

  let cartona = "";

  for (let i = 0; i < allPlanets.length; i++) {
    let planet = allPlanets[i];
    let type = planetType(planet.englishName);
    let distance = formatNumber(planet.semimajorAxis / 149597870.7, 2);
    let diameter = formatThousands(planet.meanRadius * 2);
    let mass = planet.mass.massValue * 10 ** planet.mass.massExponent;
    let massComparedToEarth = formatNumber(mass / earthMass, 3);

    let moons = 0;
    if (planet.moons) {
      moons = planet.moons.length;
    }

    cartona += `
      <tr class="hover:bg-slate-800/30 transition-colors">
        <td class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10">
          <div class="flex items-center space-x-2 md:space-x-3">
            <div class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0" style="background-color: ${planetColor(planet.englishName)}"></div>
            <span class="font-semibold text-sm md:text-base whitespace-nowrap">${planet.englishName}</span>
          </div>
        </td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${distance}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${diameter}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${massComparedToEarth}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${formatOrbitalPeriod(planet.sideralOrbit)}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${moons}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
          <span class="px-2 py-1 rounded text-xs ${typeClass(type)}">${type}</span>
        </td>
      </tr>
    `;
  }

  document.getElementById("planet-comparison-tbody").innerHTML = cartona;
}

let navLinks = document.querySelectorAll(".nav-link");
for (let i = 0; i < navLinks.length; i++) {
  let navLink = navLinks[i];
  navLink.addEventListener("click", function () {
    showSection(navLink.getAttribute("data-section"));
  });
}

let fullButton = document.querySelector("#apod-image-container button");
fullButton.addEventListener("click", function () {
  if (currentHdurl !== "") {
    document.getElementById("apod-image").src = currentHdurl;
  }
});

let dateInput = document.getElementById("apod-date-input");
let dateText = dateInput.nextElementSibling;
let todayDate = "";

function applyTodayDate(dateValue) {
  todayDate = dateValue;
  dateInput.value = dateValue;
  dateInput.max = dateValue;
  dateText.textContent = formatDate(dateValue);
}

dateInput.addEventListener("change", function () {
  dateText.textContent = formatDate(dateInput.value);
  getTodayInSpace(dateInput.value);
});

document.getElementById("load-date-btn").addEventListener("click", function () {
  getTodayInSpace(dateInput.value);
});

document.getElementById("today-apod-btn").addEventListener("click", function () {
  if (todayDate !== "") {
    dateInput.value = todayDate;
    dateText.textContent = formatDate(todayDate);
  }
  getTodayInSpace();
});

getTodayInSpace();
getUpcomingLaunches();
getPlanets();
