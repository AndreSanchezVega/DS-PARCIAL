# Casos de Prueba — DS-PARCIAL

**Proyecto:** DS-PARCIAL — Registro de Incidencias en la Vía Pública  
**Autor:** Sanchez Vega, Andre Alvaro  
**Herramienta:** Thunder Client  
**Fecha:** Mayo 2026

---

## Estado de pruebas

Los siguientes casos están adaptados al avance actual del proyecto.  
Las pruebas marcadas como **Ejecutado correctamente** corresponden a lo validado hasta el momento en Thunder Client.

---

## CP-01 — Health check del backend

| ID | Caso | Entrada | Esperado | Resultado |
|----|------|---------|----------|-----------|
| CP-01-01 | Backend activo | `GET /` | `200 OK` + información de la API | Ejecutado correctamente |

### Respuesta obtenida

```json
{
  "status": "ok",
  "app": "DS-PARCIAL UrbanetPeru Backend",
  "version": "1.0.0"
}
```

---

## CP-02 — Autenticación

| ID | Caso | Entrada | Esperado | Resultado |
|----|------|---------|----------|-----------|
| CP-02-01 | Registro exitoso | `POST /api/auth/register` con name, email, password y role | `201 Created` + `{ user, token }` | Ejecutado correctamente |
| CP-02-02 | Login exitoso | `POST /api/auth/login` con email y password correctos | `200 OK` + `{ user, token }` | Ejecutado correctamente |
| CP-02-03 | Correo duplicado | Registrar dos veces el mismo email | `409 Conflict` | Pendiente de validación |
| CP-02-04 | Campos vacíos | Enviar `{}` al registro | `400 Bad Request` | Pendiente de validación |
| CP-02-05 | Password incorrecto | Email válido con password incorrecto | `401 Unauthorized` | Pendiente de validación |
| CP-02-06 | Ruta protegida sin token | `GET /api/reports/user` sin Authorization | `401` + `Token no proporcionado` | Pendiente de validación |

### Endpoint probado

```txt
POST http://localhost:5000/api/auth/register
POST http://localhost:5000/api/auth/login
```

### Body de registro probado

```json
{
  "name": "Andre Sanchez",
  "email": "andre@test.com",
  "password": "123456",
  "role": "vecino"
}
```

### Body de login probado

```json
{
  "email": "andre@test.com",
  "password": "123456"
}
```

---

## CP-03 — Registro de incidencias

| ID | Caso | Entrada | Esperado | Resultado |
|----|------|---------|----------|-----------|
| CP-03-01 | Crear incidencia válida | `POST /api/reports` con token y datos completos | `201 Created` + incidencia registrada | Ejecutado correctamente |
| CP-03-02 | Crear incidencia sin token | `POST /api/reports` sin Authorization | `401 Unauthorized` | Pendiente de validación |
| CP-03-03 | Crear incidencia sin título | Body sin `title` | `400 Bad Request` | Pendiente de validación |
| CP-03-04 | Crear incidencia sin coordenadas | Body sin `latitude` o `longitude` | `400 Bad Request` | Pendiente de validación |
| CP-03-05 | Categoría bache | `category: "bache"` | prioridad `media` | Ejecutado correctamente |
| CP-03-06 | Categoría emergencia | `category: "emergencia"` | prioridad `alta` | Pendiente de validación |
| CP-03-07 | Categoría basura | `category: "basura"` | prioridad `baja` | Pendiente de validación |

### Endpoint probado

```txt
POST http://localhost:5000/api/reports
```

### Headers usados

```txt
Authorization: Bearer <token>
Content-Type: application/json
```

### Body probado

```json
{
  "title": "Bache peligroso en avenida principal",
  "description": "Hay un bache grande que puede causar accidentes.",
  "location": "Av. Los Olivos, San Martín de Porres",
  "latitude": -12.0025,
  "longitude": -77.0621,
  "category": "bache"
}
```

### Respuesta esperada

```json
{
  "message": "Incidencia registrada correctamente",
  "report": {
    "title": "Bache peligroso en avenida principal",
    "category": "bache",
    "priority": "media",
    "status": "pendiente"
  }
}
```

---

## CP-04 — Consulta de reportes propios

| ID | Caso | Entrada | Esperado | Resultado |
|----|------|---------|----------|-----------|
| CP-04-01 | Listar mis reportes | `GET /api/reports/user` con token válido | `200 OK` + array de reportes del usuario | Pendiente de validación |
| CP-04-02 | Sin token | `GET /api/reports/user` sin Authorization | `401 Unauthorized` | Pendiente de validación |
| CP-04-03 | Usuario sin reportes | Usuario nuevo autenticado | `200 OK` + `[]` | Pendiente de validación |

### Endpoint

```txt
GET http://localhost:5000/api/reports/user
```

---

## CP-05 — Estadísticas

| ID | Caso | Entrada | Esperado | Resultado |
|----|------|---------|----------|-----------|
| CP-05-01 | Estadísticas con datos | `GET /api/reports/stats` con token | `200 OK` + `byCategory`, `byStatus`, `byPriority` | Pendiente de validación |
| CP-05-02 | Sin token | `GET /api/reports/stats` sin Authorization | `401 Unauthorized` | Pendiente de validación |
| CP-05-03 | Orden descendente | Varias categorías | Resultados ordenados de mayor a menor total | Pendiente de validación |

### Endpoint

```txt
GET http://localhost:5000/api/reports/stats
```

### Respuesta esperada

```json
{
  "byCategory": [
    { "_id": "bache", "total": 1 }
  ],
  "byStatus": [
    { "_id": "pendiente", "total": 1 }
  ],
  "byPriority": [
    { "_id": "media", "total": 1 }
  ]
}
```

---

## CP-06 — Reportes cercanos por GPS

| ID | Caso | Parámetros | Esperado | Resultado |
|----|------|------------|----------|-----------|
| CP-06-01 | Radio con resultados | `lat=-12.0025&lng=-77.0621&radius=1000` | Reportes dentro de 1000 m con `distanceInMeters` | Pendiente de validación |
| CP-06-02 | Radio por defecto | `lat=-12.0025&lng=-77.0621` | Usa 500 m por defecto | Pendiente de validación |
| CP-06-03 | Sin lat/lng | Sin parámetros | `400 Bad Request` | Pendiente de validación |
| CP-06-04 | Sin token | Sin Authorization | `401 Unauthorized` | Pendiente de validación |

### Endpoint

```txt
GET http://localhost:5000/api/reports/nearby?lat=-12.0025&lng=-77.0621&radius=1000
```

---

## CP-07 — Actualización de estado

| ID | Caso | Entrada | Esperado | Resultado |
|----|------|---------|----------|-----------|
| CP-07-01 | Cambiar a en revisión | `PATCH /api/reports/:id/status` con `en_revision` | `200 OK` + reporte actualizado | Pendiente de validación |
| CP-07-02 | Estado inválido | Estado fuera de la lista permitida | `400 Bad Request` | Pendiente de validación |
| CP-07-03 | ID inexistente | ID válido pero no existente | `404 Not Found` | Pendiente de validación |

### Endpoint

```txt
PATCH http://localhost:5000/api/reports/:id/status
```

### Body

```json
{
  "status": "en_revision"
}
```

---

## CP-08 — Upload multimedia

| ID | Caso | Entrada | Esperado | Resultado |
|----|------|---------|----------|-----------|
| CP-08-01 | Enviar imagen | `POST /api/reports/upload` con imagen | `201 Created` + `mediaFiles` | Pendiente de implementación |
| CP-08-02 | Enviar video | `POST /api/reports/upload` con video | `201 Created` + `mediaFiles` | Pendiente de implementación |
| CP-08-03 | Enviar audio | `POST /api/reports/upload` con audio | `201 Created` + `mediaFiles` | Pendiente de implementación |

**Nota:** Esta suite corresponde al requisito de multimedia y se implementará en la rama:

```txt
feature/upload-multimedia
```

---

## Resumen del avance de pruebas

| Suite | Casos | Ejecutados correctamente | Pendientes |
|-------|-------|--------------------------|------------|
| CP-01 Health check | 1 | 1 | 0 |
| CP-02 Autenticación | 6 | 2 | 4 |
| CP-03 Registro de incidencias | 7 | 2 | 5 |
| CP-04 Reportes propios | 3 | 0 | 3 |
| CP-05 Estadísticas | 3 | 0 | 3 |
| CP-06 Cercanos GPS | 4 | 0 | 4 |
| CP-07 Estado | 3 | 0 | 3 |
| CP-08 Multimedia | 3 | 0 | 3 |
| **Total** | **30** | **5** | **25** |
