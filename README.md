# Staigā ar cāļiem - Ķekavas Taku Lietojumprogramma

Interaktīva tīmekļa lietojumprogramma Ķekavas novada pastaigu taku apskatei un progresu sekošanai.

## Funkcionalitāte

### 🗺️ Galvenās iespējas

- **5 aktivitāšu veidi:** Kājām, Ritenis, Skrituļslidas, Skriešana, Ratiņkrēsls
- **30+ reāli maršruti** Ķekavas novadā ar precīzām GPS koordinātām
- **Interaktīva karte** ar OpenStreetMap un Leaflet
- **Grūtības pakāpes:** Viegla, Vidēja, Grūta
- **Maršrutu zīmēšana** izmantojot OpenRouteService API

### 👤 Lietotāju sistēma

- Reģistrācija un ielogošanās
- Progresu sekošana (kopējais attālums, pabeigto maršrutu skaits)
- Maršrutu atzīmēšana kā pabeigtiem
- Piezīmju pievienošana katram maršrutam
- SQLite datubāze visu datu glabāšanai

## Instalācija

### Prasības

- Python 3.8+
- pip (Python pakotņu pārvaldnieks)

### Soļi

1. **Instalē nepieciešamās Python bibliotēkas:**

```bash
pip install flask flask-cors --break-system-packages
```

2. **Pārbaudi, vai visi faili ir izveidoti:**

- `server.py` - Flask serveris
- `database_schema.sql` - Datubāzes struktūra
- `index.html` - Galvenā lapa
- `login.html` - Ielogošanās lapa
- `register.html` - Reģistrācijas lapa
- `style.css` - Stili

3. **Palaid serveri:**

```bash
python server.py
```

Serveris palaidīsies uz `http://localhost:5000`

4. **Atver pārlūkprogrammu:**
   Ej uz `http://localhost:5000`

## Datubāzes struktūra

Datubāze tiek automātiski izveidota pirmajā palaišanas reizē:

### Tabulas

- **users** - Lietotāju informācija
- **routes** - Visi pieejamie maršruti
- **user_completed_routes** - Lietotāju pabeigto maršrutu vēsture
- **user_stats** - Lietotāju statistika

### Sākotnējie dati

Serveris automātiski ievieto 30+ maršrutus Ķekavas novadā:

#### Kājām (9 maršruti)

- Ķekavas parka aplis (2.4 km, viegla)
- Titurgas ezera aplis (1.5 km, viegla)
- Meža galerija (1.5 km, viegla)
- Daugmales pilskalns (3.0 km, vidēja)
- Medema purva taka (4.5 km, vidēja)
- Baldones Mazais loks (8.0 km, vidēja)
- Riekstukalna taka (10.0 km, vidēja)
- Valdlauči-Ķekava (14.9 km, grūta)
- Baldones Lielais loks (20.0 km, grūta)

#### Ritenis (6 maršruti)

- Baldones veloceļš (8.0 km, viegla)
- Baložu-Ķekava veloceļš (12.0 km, viegla)
- Daugavas krasta velotaka (15.0 km, vidēja)
- Baldones kalnu loks (25.0 km, vidēja)
- Ķekavas velomaratons (45.0 km, grūta)
- Lielais Ķekavas aplis (93.8 km, grūta)

#### Skrituļslidas (3 maršruti)

- Ķekavas parks - asfalta loks (1.8 km, viegla)
- Baložu centra taka (3.5 km, viegla)
- Baldones bruģis (5.0 km, vidēja)

#### Skriešana (5 maršruti)

- Ķekavas parka 5K (5.0 km, viegla)
- Baložu ezera kross (7.5 km, vidēja)
- Baldones puskalnains 10K (10.0 km, vidēja)
- Meža takasskriešana (12.0 km, grūta)
- Ķekavas pus-maratons (21.1 km, grūta)

#### Ratiņkrēsli (4 maršruti)

- Ķekavas parks - pieejamais aplis (1.2 km, viegla)
- Titurgas ezera pludmale (0.8 km, viegla)
- Baldones centra taka (2.0 km, viegla)
- Baložu pilsētas taka (3.0 km, vidēja)

## API Endpoints

### Autentifikācija

- `POST /api/register` - Jauna lietotāja reģistrācija
- `POST /api/login` - Ielogošanās
- `POST /api/logout` - Iziet no sistēmas
- `GET /api/check-session` - Pārbauda sesijas statusu

### Maršruti

- `GET /api/routes?mode=walk` - Iegūst visus maršrutus pēc veida
- `GET /api/routes?mode=walk` - Iegūst visus maršrutus pēc veida
- `POST /api/routes/<id>/complete` - Atzīmē maršrutu kā pabeigtu

### OpenRouteService API

Frontend zīmē maršrutus izmantojot OpenRouteService. Projektā `index.html` ir mainīgais
`API_KEY` kurā jāievieto tava OpenRouteService atslēga (lokālai attīstībai). Piemērs:

```js
const API_KEY = "your_openrouteservice_api_key_here";
```

Pēc atslēgas ievietošanas atver `index.html` pārlūkā vai startē Live Server.

### Statistika

- `GET /api/user/stats` - Iegūst lietotāja statistiku un vēsturi

## Izmantotās tehnoloģijas

### Backend

- **Flask** - Python tīmekļa ietvars
- **SQLite3** - Datubāze
- **Flask-CORS** - Cross-Origin Resource Sharing

### Frontend

- **Leaflet.js** - Interaktīva karte
- **OpenStreetMap** - Kartes dati
- **OpenRouteService API** - Maršrutu plānošana
- **Vanilla JavaScript** - Nav nepieciešams nekāds framework

### Dizains

- **CSS3** - Moderns, gradientu dizains
- **Responsive dizains** - Darbojas uz visām ierīcēm
- **Glassmorphism** - Mūsdienīgi stikla efekti

### Konfigurācija

Piezīme: ja nestrādā uz portas 5000 (macOS var aizņemt šo portu), izmanto portu 5001:

```bash
PORT=5001 python server.py
```

<!-- ORS proxy & caching removed during revert -->

## Problēmu risināšana

### Serveris nepalaidās

```bash
# Pārbaudi vai Flask ir instalēts
pip list | grep Flask

# Instalē vēlreiz
pip install flask flask-cors --break-system-packages
```

### Karte nerādās

- Pārbaudi interneta savienojumu (nepieciešams kartes ielādei)
- Pārbaudi pārlūkprogrammas console (F12) kļūdu ziņojumiem

### Maršruti nezīmējas

- Pārbaudi OpenRouteService API atslēgu
- Pārbaudi interneta savienojumu
- Pārbaudi console kļūdu ziņojumiem

### Datubāzes kļūda

```bash
# Dzēš datubāzi un izveido no jauna
rm kekava_trails.db
python server.py
```

## Turpmākā attīstība

### Plānotās iespējas

- [ ] Maršrutu meklēšana pēc vārda
- [ ] Maršrutu filtrēšana pēc attāluma
- [ ] Lietotāju līderbords
- [ ] Komentāru sistēma
- [ ] Foto pievienošana maršrutiem
- [ ] Maršrutu eksports (GPX)
- [ ] Sociālo tīklu integrācija
- [ ] PWA (Progressive Web App) atbalsts
- [ ] Mobilā lietotne

## Licence

Šis projekts ir izveidots izglītības nolūkiem.

## Autors

Izveidots Ķekavas novada tūrisma attīstībai.

---

**Priecīgas pastaigas! 🚶‍♂️🚴‍♀️🏃‍♂️**
