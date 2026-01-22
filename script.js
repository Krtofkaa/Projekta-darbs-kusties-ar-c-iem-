// OPENROUTESERVICE API atslēga - izmanto maršrutu aprēķiniem (mājdzīvnieki neieskaitīti)
    const API_KEY = "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjM4OWViNTMxODlhYzQ4Y2Y5N2Q1OTc1ZWM5NmNlZmU1IiwiaCI6Im11cm11cjY0In0=";

    // MŪSU BACKEND API PAMATADRESE - sākumā iestatīta uz 5000
    let API_BASE = 'http://127.0.0.1:5000/api';

    // MEKLĒ BACKEND - Mēģina portu 5000, tad 5001, jo Windows var blokēt 5000
    async function detectBackendPort() {
      const ports = [5000, 5001]; // Portas, kuras mēģināsim
      for (const port of ports) {
        try {
          // Mēģinām savienoties ar serveri šajā portā
          const res = await fetch(`http://127.0.0.1:${port}/api/routes?mode=walk`, {
            method: 'GET',
            mode: 'cors', // Atļauj pieprasījumus no citas vietas
            credentials: 'include' // Ieskaitīt sīkdatnes
          });
          if (res.ok) {
            API_BASE = `http://127.0.0.1:${port}/api`; // Atrada! Iestatām šo
            return;
          }
        } catch (e) {
          // Šī porta nav, mēģināsim nākamo
          console.warn('Backend port probe failed:', e.message);
        }
      }
      // Ja nekas neatrada, izmantojam 5001
      console.warn('[WARN] Backend detection failed. Falling back to port 5001 (recommended when port 5000 is blocked by system services).');
      API_BASE = 'http://127.0.0.1:5001/api';
    }

    // ĀTRUMI (km/h) - cik ātri cilvēks var pārvietoties katram veidam
    const SPEEDS = { 
      walk: 5,          // Pastaigas ātrums: 5 km/h
      bike: 15,         // Velosipēda ātrums: 15 km/h
      run: 10,          // Skriešanas ātrums: 10 km/h
      wheelchair: 4     // Ratiņkrēsla ātrums: 4 km/h
    };
    
    // MARŠRUTĒŠANAS PROFILI - OpenRouteService API kodiem atbilstoši profili
    const PROFILES = { 
      walk: "foot-hiking",       // Kājām: pārgājiena profils (seko takām un ceļiem)
      bike: "cycling-road",      // Ritenis: ceļu profils (seko ceļiem, nevis caur terēniem)
      run: "foot-running",       // Skriešana: skrējēja profils
      wheelchair: "wheelchair"   // Ratiņkrēsls: pieejamības profils (parasti apkārt ielas)
    };

    // APRAKSTI - Vienkāršie teksti, kas rāda dažādus maršrutus
    const MODE_DESCRIPTIONS = {
      walk: "Mierīga pastaigu taka svaigā gaisā.",
      bike: "Ātri un brīvi ar velosipēdu.",
      run: "Sportiska skriešana brīvā dabā.",
      wheelchair: "Pieejams maršruts ratiņkrēsliem."
    };

    // GLOBĀLIE MAINĪGIE - informācija, kuru izmantojam visā programmā
    let activeMode = "walk";           // Pašreizējais izvēlētais veids (kājām, ritenis utt.)
    let activeRouteId = null;          // Pašreizējai izvēlētā maršruta ID numurs
    let activeRoute = null;            // Pilna informācija par izvēlēto maršrutu
    let map, routeLayer, currentUser = null; // Karte, slāņi un pielogojies lietotājs
    let allRoutes = {};                // Visi maršruti, grupēti pēc tipa

    //PALAIŠANAS FUNKCIJA - Izpildās tūlīt, kad lapa ielādējas
    window.onload = async function() {
      // Meklējam, uz kura porta darbojas mūsu backend
      await detectBackendPort();
      
      // Pārbaudām, vai kāds lietotājs ir pielogojies
      await checkSession();
      
      // Inicializējam (sākam) interaktīvo karti
      map = L.map("map").setView([56.82876, 24.23881], 12); // Skaita uz Ķekavas
      // Pievienojam karti kartītes no OpenStreetMap
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors"
      }).addTo(map);
      // Izveido slāni, kur rādīsim maršrutus (līnijas un marķierus)
      routeLayer = L.layerGroup().addTo(map);

      // Ielādējam VISUS maršrutus no servera
      await loadAllRoutes();
      
      // Iestata noklausītājus (listeners) uz pogu klikšķiem
      setupModeButtons();
      
      // Parāda noklusētos maršrutus (kājām)
      displayRoutes(activeMode);
    };

    // PĀRBAUDA SESIJU - Noskaidro, vai lietotājs ir pielogojies
    async function checkSession() {
      try {
        // Pieprasa no servera: "Vai šis lietotājs ir pielogojies?"
        const response = await fetch(`${API_BASE}/check-session`, {
          credentials: 'include' // Ieskaitīt sīkdatnes (cookies)
        });
        const data = await response.json();
        
        // Ja jā, pielogojies - saglabāj lietotāju un atjaunini galveni
        if (data.logged_in) {
          currentUser = data.user;
          updateHeaderForLoggedInUser();
          await loadUserStats();
        }
      } catch (error) {
        console.error('Kļūda pārbaudot sesiju:', error);
      }
    }

    // 👤 ATJAUNINA GALVENI - Parāda lietotāja vārdu un "Iziet" pogu
    function updateHeaderForLoggedInUser() {
      const headerRight = document.getElementById('headerRight');
      // Aizstāj "Ielogoties" un "Reģistrēties" pogas ar lietotāja profila informāciju
      headerRight.innerHTML = `
        <div class="user-info">
          <div class="user-avatar">${currentUser.username[0].toUpperCase()}</div>
          <span class="user-name">${currentUser.username}</span>
        </div>
        <button class="btn btn-danger" onclick="logout()">Iziet</button>
      `;
      
      // Parāda progresa paneli "Tavs progress"
      document.getElementById('userStatsPanel').style.display = 'block';
    }

    // IZLOGOTIES - Lietotājs nospiedz "Iziet" pogu
    async function logout() {
      try {
        // Paziņoj serverim, ka gribam iziet
        await fetch(`${API_BASE}/logout`, {
          method: 'POST',
          credentials: 'include'
        });
        // Pārlādē lapu (lai atgriežtos uz sākuma lapas)
        window.location.reload();
      } catch (error) {
        console.error('Kļūda izejot:', error);
      }
    }

    // IELĀDĒ LIETOTĀJA STATISTIKU - Kopējais km un pabeigto maršrutu skaits
    async function loadUserStats() {
      try {
        // Pieprasa lietotāja statistiku no servera
        const response = await fetch(`${API_BASE}/user/stats`, {
          credentials: 'include'
        });
        const data = await response.json();
        
        // Atjauninā ekrānā redzamie skaitļi
        document.getElementById('totalDistance').textContent = data.stats.total_distance.toFixed(1);
        document.getElementById('totalRoutes').textContent = data.stats.total_routes;
      } catch (error) {
        console.error('Kļūda ielādējot statistiku:', error);
      }
    }

    // IELĀDĒ VISUS MARŠRUTUS - No servera iegūst visus maršrutus visiem veidiem
    async function loadAllRoutes() {
      // Visi pieejamie veidi
      const modes = ['walk', 'bike', 'run', 'wheelchair'];
      
      // Katram veidam pieprasa maršrutus no servera
      for (const mode of modes) {
        try {
          const url = `${API_BASE}/routes?mode=${mode}`;
          // Piedāvā pieprasījumu ar CORS headersiem
          const response = await fetch(url, {
            method: 'GET',
            mode: 'cors',           // Atļauj pieprasījumus starp domenēm
            credentials: 'include'  // Ieskaitīt sīkdatnes
          });
          // Pārvēršamo atbildi uz JSON formātu
          const routes = await response.json();
          // Saglabā maršrutus mūsu datu struktūrā
          allRoutes[mode] = routes;
        } catch (error) {
          console.error('[ERROR] Nesanāca ielādēt ', mode, ':', error);
          // Ja kļūda - iestatam tukšu masīvu
          allRoutes[mode] = [];
        }
      }
    }

    // PARĀDA MARŠRUTUS - Izvēlētā tipa maršrutus labajā panelī kā sarakstu
    function displayRoutes(mode) {
      const list = document.getElementById("routesList");
      const routes = allRoutes[mode] || [];
      
      // Ja nav maršrutu šim veidam - parāda paziņojumu
      if (routes.length === 0) {
        list.innerHTML = '<p style="text-align: center; color: #7f8c8d;">Nav maršrutu šim veidam.</p>';
        return;
      }
      
      // Notīra iepriekšējo sarakstu
      list.innerHTML = "";
      
      // Katram maršrutam veido pogu
      routes.forEach(route => {
        const div = document.createElement("div");
        div.className = "route-item";
        // Pogas saturs - maršruta nosaukums, apraksts, grūtība, garums
        div.innerHTML = `
          <b>${route.name}</b>
          <small>${route.description}</small>
          <div>
            <span class="route-difficulty difficulty-${route.difficulty}">
              ${route.difficulty}
            </span>
            <span style="margin-left: 10px; font-size: 12px; color: #7f8c8d;">
              📏 ${route.distance_km} km
            </span>
          </div>
        `;
        // Kad klikšķina uz pogas - izvēlas šo maršrutu
        div.onclick = () => selectRoute(route);
        list.appendChild(div);
      });
    }

    // IESTATA MODU POGAS - Kad klikšķina uz kājām/ritenim/utt. - mainās darbības
    function setupModeButtons() {
      // Atrod VISAS modu pogas (kājām, ritenis, utt.)
      document.querySelectorAll(".modes button").forEach(btn => {
        btn.onclick = () => {
          // Noņem "active" klasi no visām pogām
          document.querySelectorAll(".modes button").forEach(b => b.classList.remove("active"));
          // Pievieno "active" klasi uz nospiest pogu (iekrāso)
          btn.classList.add("active");
          // Mainīgais "activeMode" ir tagad šis veids
          activeMode = btn.dataset.mode;
          // Parāda maršrutus šim veidam
          displayRoutes(activeMode);
          
          // Notīra iepriekšējā maršruta datus
          activeRouteId = null;
          activeRoute = null;
          routeLayer.clearLayers(); // Noņem līnijas un marķierus no kartes
          document.getElementById('completeBtn').disabled = true; // Atspējo pogu
          
          // Atjaunina statistiku paneli uz "-" (tukši)
          document.getElementById("distance").textContent = "—";
          document.getElementById("time").textContent = "—";
          document.getElementById("difficulty").textContent = "—";
          document.getElementById("styleDesc").textContent = "Izvēlies maršrutu, lai redzētu informāciju";
        };
      });
    }

    //  IZVĒLAS MARŠRUTU - Lietotājs klikšķina uz maršruta sarakstā
    async function selectRoute(route) {
      activeRouteId = route.id;           // Saglabā maršruta ID
      activeRoute = route;                // Saglabā pilnu maršruta info

      // Noņem "active" klasi no visām maršruta pogām
      document.querySelectorAll(".route-item").forEach(e => e.classList.remove("active"));
      try {
        // Pievieno "active" klasi uz šo maršrutu (iekrāso to)
        event.currentTarget.classList.add("active");
      } catch (e) {
        // Ignor kļūdu, ja event nav pieejams
      }
      
      // Iespējo "Atzīmēt kā pabeigtu" pogu, ja lietotājs ir pielogojies
      if (currentUser) {
        document.getElementById('completeBtn').disabled = false;
      }
      
      // Zīmē maršrutu uz kartes
      await drawRoute(route);
    }

    // ZĪMĒ MARŠRUTU - Uz kartes rāda maršruta līniju, marķierus un informāciju
    async function drawRoute(route) {
  routeLayer.clearLayers();
  console.log('Zīmē maršrutu:', route.name, 'Veids:', activeMode);

  // Ja ir geojson, zīmē no tā!
  if (route.geojson) {
    let geojsonObj;
    try {
      geojsonObj = typeof route.geojson === "string" ? JSON.parse(route.geojson) : route.geojson;
      const geoLayer = L.geoJSON(geojsonObj, {
        style: { color: route.color, weight: 6, opacity: 0.8 }
      }).addTo(routeLayer);
      map.fitBounds(geoLayer.getBounds(), { padding: [50, 50] });
      // Marķieri
      const start = [route.start_lat, route.start_lon];
      L.marker(start).addTo(routeLayer).bindPopup(`<b>Sākums:</b> ${route.name}`);
      if (route.poi_lat && route.poi_lon) {
        L.marker([route.poi_lat, route.poi_lon], {icon: redIcon}).addTo(routeLayer)
          .bindPopup(`<b>Apskates objekts:</b> ${route.name}`);
      }
      // Statistika
      const mins = Math.round((route.distance_km / SPEEDS[activeMode]) * 60);
      document.getElementById("distance").textContent = route.distance_km.toFixed(2) + " km";
      document.getElementById("time").textContent = mins + " min";
      document.getElementById("difficulty").innerHTML = `
        <span class="route-difficulty difficulty-${route.difficulty}">
          ${route.difficulty}
        </span>
      `;
      document.getElementById("styleDesc").textContent = MODE_DESCRIPTIONS[activeMode];
      return;
    } catch (e) {
      console.warn("Nederīgs GeoJSON maršrutam:", route.name, e);
      // Ja kļūda, turpina ar standarta loģiku
    }
  }

  const start = [route.start_lat, route.start_lon];
  const end = [route.end_lat, route.end_lon];
  const poi = route.poi_lat && route.poi_lon ? [route.poi_lat, route.poi_lon] : null;

  const isLoop = Math.abs(start[0] - end[0]) < 0.0001 && Math.abs(start[1] - end[1]) < 0.0001;

  try {
    const profile = PROFILES[activeMode] === "wheelchair" ? "wheelchair" : PROFILES[activeMode];
    let url = `https://api.openrouteservice.org/v2/directions/${profile}?api_key=${API_KEY}&start=${start[1]},${start[0]}&end=${end[1]},${end[0]}`;
    if (isLoop && poi) {
      // Ja aplis, pievieno POI kā starppunktu
      url = `https://api.openrouteservice.org/v2/directions/${profile}?api_key=${API_KEY}&start=${start[1]},${start[0]}&end=${end[1]},${end[0]}&via=${poi[1]},${poi[0]}`;
    }
    console.log('ORS API izsaukums:', profile, 'URL:', url);
    const res = await fetch(url);
    const data = await res.json();
    console.log('ORS atbilde:', data);

    if (data.error) {
      console.error('OpenRouteService kļūda:', data.error);
      throw new Error(data.error);
    }

    if (data.features && data.features.length > 0 && data.features[0].geometry.coordinates.length > 1) {
      const coords = data.features[0].geometry.coordinates.map(c => [c[1], c[0]]);
      const dist = data.features[0].properties.summary.distance / 1000;

      const poly = L.polyline(coords, { 
        color: route.color,
        weight: 6,
        opacity: 0.8
      }).addTo(routeLayer);

      L.marker(start).addTo(routeLayer)
        .bindPopup(`<b>Sākums:</b> ${route.name}`);

      if (poi) {
        L.marker(poi, {icon: redIcon}).addTo(routeLayer)
          .bindPopup(`<b>Apskates objekts:</b> ${route.name}`);
      }

      if (!isLoop) {
        L.marker(end).addTo(routeLayer)
          .bindPopup(`<b>Beigas:</b> ${route.name}`);
      }

      map.fitBounds(poly.getBounds(), { padding: [50, 50] });

      const mins = Math.round((dist / SPEEDS[activeMode]) * 60);
      document.getElementById("distance").textContent = dist.toFixed(2) + " km";
      document.getElementById("time").textContent = mins + " min";
      document.getElementById("difficulty").innerHTML = `
        <span class="route-difficulty difficulty-${route.difficulty}">
          ${route.difficulty}
        </span>
      `;
      document.getElementById("styleDesc").textContent = MODE_DESCRIPTIONS[activeMode];
      return;
    } else {
      console.warn('OpenRouteService atgriezis tukšu atbildi:', data);
      throw new Error('Nav derīgas maršruta atbildes');
    }
  } catch (error) {
    console.error('Kļūda izsaucot OpenRouteService API:', error);
  }

  // Ja API nedarbojas vai nav līnijas, zīmē apli ar POI vai mākslīgu apli
  let linePoints = [start];
  if (poi) {
    linePoints.push(poi);
    linePoints.push(end);
  } else if (isLoop) {
    // Izveido reālistisku apļa formu ar daudziem punktiem
    const radius = 0.008; // Izliekuma rādiuss koordinātu grādos
    const numPoints = 64; // Skaits punktu gar apļa perimetru
    for (let i = 0; i <= numPoints; i++) {
      const angle = (i / numPoints) * 2 * Math.PI;
      // Geogrāfiskajā koordinātu sistēmā Y ass ir garāka par X asi
      const offsetLat = radius * Math.sin(angle);
      const offsetLon = radius * Math.cos(angle) * Math.cos(start[0] * Math.PI / 180);
      linePoints.push([start[0] + offsetLat, start[1] + offsetLon]);
    }
  } else {
    linePoints.push(end);
  }

  const simpleLine = L.polyline(linePoints, {
    color: route.color,
    weight: 6,
    opacity: 0.8,
    dashArray: '10, 10'
  }).addTo(routeLayer);

  L.marker(start).addTo(routeLayer)
    .bindPopup(`<b>Sākums:</b> ${route.name}`);
  if (poi) {
    L.marker(poi, {icon: redIcon}).addTo(routeLayer)
      .bindPopup(`<b>Apskates objekts:</b> ${route.name}`);
  }
  if (!isLoop) {
    L.marker(end).addTo(routeLayer)
      .bindPopup(`<b>Beigas:</b> ${route.name}`);
  }

  map.fitBounds(simpleLine.getBounds(), { padding: [50, 50] });

  const mins = Math.round((route.distance_km / SPEEDS[activeMode]) * 60);
  document.getElementById("distance").textContent = route.distance_km.toFixed(2) + " km";
  document.getElementById("time").textContent = mins + " min";
  document.getElementById("difficulty").innerHTML = `
    <span class="route-difficulty difficulty-${route.difficulty}">
      ${route.difficulty}
    </span>
  `;
  document.getElementById("styleDesc").textContent = MODE_DESCRIPTIONS[activeMode];
    }

    //ATZĪMĒ MARŠRUTU KĀ PABEIGTU - Lietotājs nospiedz "Pabeigts" pogu
    async function markAsCompleted() {
      // Pārbauda, vai lietotājs ir pielogojies
      if (!currentUser) {
        alert('Lūdzu, ielogojies, lai saglabātu savu progresu!');
        window.location.href = 'login.html';
        return;
      }

      // Pārbauda, vai kāds maršruts ir izvēlēts
      if (!activeRouteId) {
        alert('Lūdzu, izvēlies maršrutu!');
        return;
      }

      // Prasa lietotājam ievadīt piezīmes (fakultāti)
      const notes = prompt('Pievienot piezīmes par šo maršrutu? (neobligāti)');

      try {
        // Sūta serveram paziņojumu, ka maršruts ir pabeigts
        const response = await fetch(`${API_BASE}/routes/${activeRouteId}/complete`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          // Sūta arī piezīmes (ja lietotājs tās ievadīja)
          body: JSON.stringify({ notes: notes || '' })
        });

        // Pārbauda, vai paziņojums bija veiksmīgs
        if (response.ok) {
          alert('🎉 Apsveicu! Maršruts atzīmēts, kā pabeigts!');
          // Atjaunina statistiku (progresa paneli)
          await loadUserStats();
          // Atspējo pogu
          document.getElementById('completeBtn').disabled = true;
        } else {
          // Serveris atgrieza kļūdu
          const error = await response.json();
          alert('Kļūda: ' + error.error);
        }
      } catch (error) {
        console.error('Kļūda saglabājot maršrutu:', error);
        alert('Radās kļūda. Lūdzu, mēģini vēlreiz.');
      }
    }
var redIcon = L.icon({
    iconUrl: 'leaf-red.png',
    shadowUrl: 'leaf-shadow.png',

    iconSize:     [38, 95], // size of the icon
    shadowSize:   [50, 64], // size of the shadow
    iconAnchor:   [22, 94], // point of the icon which will correspond to marker's location
    shadowAnchor: [4, 62],  // the same for the shadow
    popupAnchor:  [-3, -76] // point from which the popup should open relative to the iconAnchor
});

const geojsonExample = {
  "type": "LineString",
  "coordinates": [
    [24.23881, 56.82876],
    [24.23900, 56.82900],
    [24.23980, 56.82650],
    [24.23881, 56.82876]
  ]
};
