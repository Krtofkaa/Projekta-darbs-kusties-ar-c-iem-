### Windows lietotājiem
1. Dubultklikšķis uz `start.bat`
2. Gaidi, kamēr viss instalējas
3. Atver pārlūkprogrammu: http://localhost:5000

### Linux/Mac lietotājiem
1. Atver termināli šajā mapē
2. Izpildi: `./start.sh`
3. Atver pārlūkprogrammu: http://localhost:5000

## 📋 Manuāla instalācija

Ja automātiskais skripts nedarbojas:

```bash
# 1. Instalē Python paketes
pip install flask flask-cors --break-system-packages

# 2. Palaid serveri
python server.py

# 3. Atver pārlūkprogrammā
# http://localhost:5000
```

## 🎨 Funkcijas

✅ **Interaktīva karte** - Leaflet + OpenStreetMap
✅ **Reāli maršruti** - Precīzas GPS koordinātas
✅ **Grūtības pakāpes** - Viegla, Vidēja, Grūta
✅ **Lietotāju profili** - Reģistrācija un ielogošanās
✅ **Progresu sekošana** - Kopējais km, pabeigto maršrutu skaits
✅ **Maršrutu atzīmēšana** - Saglabā pabeigtus maršrutus
✅ **Piezīmes** - Pievieno komentārus katram maršrutam
✅ **Responsive dizains** - Darbojas uz telefona, planšetes, datora

## 🛠️ Tehniskā informācija

- **Backend:** Python Flask + SQLite
- **Frontend:** Vanilla JavaScript + Leaflet.js
- **Karte:** OpenStreetMap
- **Maršruti:** OpenRouteService API
- **Dizains:** Modern CSS3 ar gradientiem


### Serveris nepalaidās?
```bash
pip install flask flask-cors --break-system-packages
python server.py
```

