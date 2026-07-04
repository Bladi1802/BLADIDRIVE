# Flujo n8n requerido para BLADDRIVE Taxi AI

Esta guia describe el workflow que debe estar activo en n8n para que la app Expo consuma el despacho de taxi.

## 1. Docker local

Desde la carpeta superior del proyecto:

```bash
cd ..
docker compose up -d
```

Abre n8n en:

```txt
http://localhost:5678
```

Si vas a probar en telefono fisico con Expo Go, usa la IP local de tu computadora en la app:

```txt
http://192.168.1.XX:5678/webhook/taxi-ai
```

## 2. Nodos obligatorios

El workflow debe llamarse, por ejemplo, `BLADDRIVE Taxi AI` y quedar en estado `Active`.

1. `Webhook`
   - Method: `POST`
   - Path: `taxi-ai`
   - Response mode: `Using Respond to Webhook node`
   - Body esperado:

```json
{
  "prompt": "Necesito un taxi de Plaza Rio a UABC Otay"
}
```

2. `Agente Parser IA`
   - Puede ser AI Agent, OpenAI, Google Gemini u otro LLM disponible.
   - Instruccion sugerida:

```txt
Extrae origen y destino del siguiente texto. Responde solo JSON valido con estas claves:
origin, destination.
Texto: {{$json.body.prompt}}
```

   - Salida esperada:

```json
{
  "origin": "Plaza Rio",
  "destination": "UABC Otay"
}
```

3. `Buscador de Conductores`
   - Tipo: `Code`
   - Lenguaje: JavaScript
   - Codigo sugerido:

```js
const parsed = $json;

const origin = parsed.origin ?? parsed.body?.origin ?? 'Plaza Rio';
const destination = parsed.destination ?? parsed.body?.destination ?? 'UABC Otay';

const places = {
  'Plaza Rio': { lat: 32.5235, lng: -117.0186 },
  'UABC Otay': { lat: 32.5308, lng: -116.9656 },
  'Zona Centro': { lat: 32.5334, lng: -117.0430 },
  'Aeropuerto Tijuana': { lat: 32.5411, lng: -116.9702 },
  'Macroplaza': { lat: 32.5069, lng: -116.9643 },
};

const drivers = [
  {
    name: 'Ana Martinez',
    car: 'Nissan Versa blanco',
    plate: 'BLA-204',
    lat: 32.5201,
    lng: -117.0159,
  },
  {
    name: 'Carlos Rivera',
    car: 'Toyota Prius gris',
    plate: 'DRV-118',
    lat: 32.5359,
    lng: -116.9745,
  },
  {
    name: 'Sofia Lopez',
    car: 'Chevrolet Aveo azul',
    plate: 'TXI-732',
    lat: 32.5062,
    lng: -116.9628,
  },
];

function normalizePlace(value) {
  const found = Object.keys(places).find((place) =>
    value.toLowerCase().includes(place.toLowerCase()),
  );

  return found ?? Object.keys(places)[0];
}

function distanceKm(a, b) {
  const earthRadiusKm = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

const originName = normalizePlace(origin);
const destinationName = normalizePlace(destination);
const originCoordinates = places[originName];

const assignedDriver = drivers
  .map((driver) => ({
    ...driver,
    distanceKm: distanceKm(originCoordinates, driver),
  }))
  .sort((a, b) => a.distanceKm - b.distanceKm)[0];

return [
  {
    json: {
      origin: originName,
      destination: destinationName,
      driver: {
        name: assignedDriver.name,
        car: assignedDriver.car,
        plate: assignedDriver.plate,
      },
      distanceKm: Number(assignedDriver.distanceKm.toFixed(1)),
      etaMinutes: Math.max(3, Math.round((assignedDriver.distanceKm / 28) * 60)),
    },
  },
];
```

4. `Respond to Webhook`
   - Response Body: `First incoming item`
   - Debe devolver JSON con esta forma:

```json
{
  "origin": "Plaza Rio",
  "destination": "UABC Otay",
  "driver": {
    "name": "Ana Martinez",
    "car": "Nissan Versa blanco",
    "plate": "BLA-204"
  },
  "distanceKm": 0.5,
  "etaMinutes": 3
}
```

## 3. Evidencias para el PDF

Incluye estas capturas:

- n8n con el workflow completo visible.
- Indicador `Active` visible.
- `Execution List` visible con una ejecucion exitosa.
- App antes de enviar la solicitud.
- App mostrando el conductor, auto, distancia y ETA recibidos dinamicamente.

Al inicio del PDF coloca el enlace publico de GitHub.
