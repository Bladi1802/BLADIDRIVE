# BLADDRIVE Taxi AI

Aplicacion movil en React Native con Expo para solicitar un taxi usando lenguaje natural y consumir un workflow local de n8n.

## Requisitos

- Node.js
- Expo Go o emulador Android/iOS
- Docker Desktop
- n8n ejecutandose con el `docker-compose.yml` ubicado en la carpeta superior del proyecto

## Instalacion

```bash
npm install
```

## Configurar webhook

Edita la constante `N8N_WEBHOOK_URL` en:

```txt
app/(tabs)/index.tsx
```

Para emulador o navegador local puedes usar:

```txt
http://localhost:5678/webhook/taxi-ai
```

Para telefono fisico con Expo Go usa la IP local de la computadora que corre n8n:

```txt
http://192.168.1.XX:5678/webhook/taxi-ai
```

El telefono y la computadora deben estar en la misma red Wi-Fi.

## Ejecutar app

```bash
npm run start
```

## Ejecutar n8n

Desde la carpeta superior del proyecto:

```bash
docker compose up -d
```

Despues abre:

```txt
http://localhost:5678
```

La guia completa del workflow esta en:

```txt
docs/n8n-workflow.md
```

## Contrato de la respuesta

La app espera que n8n devuelva un JSON parecido a:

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

## Evidencias para la entrega

El PDF debe incluir:

- Enlace publico y clickable al repositorio de GitHub al inicio.
- Captura de n8n con el flujo completo visible.
- Indicador `Active` visible en n8n.
- `Execution List` con una ejecucion exitosa.
- Captura de la app antes de enviar la solicitud.
- Captura de la app mostrando conductor, auto, distancia y tiempo estimado.
- Conclusion tecnica breve.
