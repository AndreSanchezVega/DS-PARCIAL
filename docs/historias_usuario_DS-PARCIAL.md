# Historias de Usuario — DS-PARCIAL

**Proyecto:** DS-PARCIAL — Registro de Incidencias en la Vía Pública  
**Autor:** Sanchez Vega, Andre Alvaro  
**Versión:** Avance 1.0 — Mayo 2026

---

## HU-01 — Registrar incidencia en la vía pública

| Campo | Descripción |
|-------|-------------|
| **Actor** | Vecino autenticado |
| **Prioridad** | Alta |
| **Rama relacionada** | `feature/backend-incidencias` |
| **Endpoint** | `POST /api/reports` |

### Historia

**Como** vecino registrado,  
**quiero** registrar una incidencia encontrada en la vía pública,  
**para** informar a la municipalidad sobre un problema que necesita atención.

### Criterios de aceptación

#### CA-01 — Registro exitoso

- **Dado** que el vecino está autenticado con JWT,
- **Cuando** envía título, descripción, ubicación, latitud, longitud y categoría,
- **Entonces** el sistema registra la incidencia en MongoDB y responde `201 Created`.

#### CA-02 — Campos obligatorios

- **Dado** que el vecino está autenticado,
- **Cuando** omite título, descripción, ubicación, latitud o longitud,
- **Entonces** el sistema responde `400 Bad Request`.

#### CA-03 — Estado inicial

- **Cuando** se crea una incidencia,
- **Entonces** el estado inicial debe ser `pendiente`.

#### CA-04 — Prioridad automática

- **Cuando** se crea una incidencia sin prioridad explícita,
- **Entonces** el sistema asigna prioridad según la categoría.

### Ejemplo de entrada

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

### Flujo

```txt
POST /api/reports
→ verifyToken
→ resolvePriority(category)
→ Report.create(...)
→ MongoDB
→ 201 Created
```

---

## HU-02 — Autenticarse en el sistema

| Campo | Descripción |
|-------|-------------|
| **Actor** | Vecino o usuario municipal |
| **Prioridad** | Alta |
| **Rama relacionada** | `feature/backend-incidencias` |
| **Endpoints** | `POST /api/auth/register`, `POST /api/auth/login` |

### Historia

**Como** usuario del sistema,  
**quiero** registrarme e iniciar sesión con correo y contraseña,  
**para** acceder de forma segura a las funcionalidades del sistema.

### Criterios de aceptación

#### CA-01 — Registro exitoso

- **Dado** que el correo no está registrado,
- **Cuando** se envía nombre, correo, contraseña y rol,
- **Entonces** el sistema crea el usuario, hashea la contraseña y devuelve un JWT.

#### CA-02 — Correo duplicado

- **Dado** que el correo ya existe,
- **Cuando** se intenta registrar nuevamente,
- **Entonces** el sistema responde `409 Conflict`.

#### CA-03 — Login exitoso

- **Dado** que el usuario existe,
- **Cuando** ingresa correo y contraseña correctos,
- **Entonces** el sistema responde `200 OK` con datos del usuario y token.

#### CA-04 — Credenciales inválidas

- **Cuando** el correo o contraseña son incorrectos,
- **Entonces** el sistema responde `401 Unauthorized`.

#### CA-05 — Ruta protegida sin token

- **Cuando** un usuario intenta acceder a `/api/reports` sin token,
- **Entonces** el sistema responde `401` con el mensaje `Token no proporcionado`.

### Flujo

```txt
POST /api/auth/login
→ User.findOne({ email })
→ bcrypt.compare(password, user.password)
→ jwt.sign({ userId, role })
→ { user, token }
```

---

## HU-03 — Consultar estadísticas de incidencias

| Campo | Descripción |
|-------|-------------|
| **Actor** | Personal municipal autenticado |
| **Prioridad** | Media |
| **Rama relacionada** | `feature/backend-incidencias` |
| **Endpoint** | `GET /api/reports/stats` |

### Historia

**Como** personal municipal,  
**quiero** consultar estadísticas de incidencias por categoría, estado y prioridad,  
**para** tomar decisiones sobre atención y priorización de problemas urbanos.

### Criterios de aceptación

#### CA-01 — Estadísticas por categoría

- **Dado** que existen incidencias registradas,
- **Cuando** se consulta `/api/reports/stats`,
- **Entonces** el sistema devuelve conteos agrupados por categoría.

#### CA-02 — Estadísticas por estado

- **Cuando** se consulta `/api/reports/stats`,
- **Entonces** el sistema devuelve conteos agrupados por estado.

#### CA-03 — Estadísticas por prioridad

- **Cuando** se consulta `/api/reports/stats`,
- **Entonces** el sistema devuelve conteos agrupados por prioridad.

#### CA-04 — Requiere autenticación

- **Cuando** se accede al endpoint sin token,
- **Entonces** el sistema responde `401 Unauthorized`.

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

## HU-04 — Buscar incidencias cercanas por GPS

| Campo | Descripción |
|-------|-------------|
| **Actor** | Personal municipal autenticado |
| **Prioridad** | Media |
| **Rama relacionada** | `feature/backend-incidencias` |
| **Endpoint** | `GET /api/reports/nearby` |

### Historia

**Como** personal municipal,  
**quiero** buscar incidencias cercanas a una coordenada GPS,  
**para** planificar rutas de atención por zona.

### Criterios de aceptación

#### CA-01 — Búsqueda con radio

- **Dado** que existen reportes con latitud y longitud,
- **Cuando** se envía `lat`, `lng` y `radius`,
- **Entonces** el sistema devuelve solo las incidencias dentro del radio indicado.

#### CA-02 — Radio por defecto

- **Cuando** se omite `radius`,
- **Entonces** el sistema usa 500 metros como valor por defecto.

#### CA-03 — Falta de coordenadas

- **Cuando** no se envían `lat` o `lng`,
- **Entonces** el sistema responde `400 Bad Request`.

#### CA-04 — Distancia calculada

- **Cuando** se encuentran incidencias cercanas,
- **Entonces** cada resultado incluye el campo `distanceInMeters`.

### Ejemplo

```txt
GET /api/reports/nearby?lat=-12.0025&lng=-77.0621&radius=1000
```

---

## Trazabilidad

| Historia | Endpoint | Archivo principal | Estado |
|----------|----------|------------------|--------|
| HU-01 | `POST /api/reports` | `backend/routes/reports.js` | Implementado |
| HU-02 | `POST /api/auth/register`, `POST /api/auth/login` | `backend/routes/auth.js` | Implementado |
| HU-03 | `GET /api/reports/stats` | `backend/routes/reports.js` | Implementado |
| HU-04 | `GET /api/reports/nearby` | `backend/routes/reports.js` | Implementado |
