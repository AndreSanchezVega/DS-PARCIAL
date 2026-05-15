# Especificación de Requisitos de Software — DS-PARCIAL

**Proyecto:** DS-PARCIAL — Sistema de Registro de Incidencias en la Vía Pública  
**Versión:** Avance 1.0 — Mayo 2026  
**Autor:** Sanchez Vega, Andre Alvaro

---

## 1. Introducción

### 1.1 Propósito

Este documento define los requisitos funcionales, no funcionales y la arquitectura inicial del proyecto **DS-PARCIAL**, una plataforma web para registrar incidencias en la vía pública, tales como baches, fallas de alumbrado, acumulación de basura, problemas de seguridad ciudadana y emergencias.

### 1.2 Escenario definido

Un vecino detecta un problema en la vía pública, por ejemplo un bache peligroso en una avenida. Desde la plataforma inicia sesión, registra la incidencia indicando título, descripción, ubicación, coordenadas GPS y categoría. El sistema almacena el reporte en MongoDB, asigna estado inicial **pendiente** y calcula una prioridad inicial según la categoría.

El personal municipal puede consultar reportes, revisar estadísticas por categoría, estado y prioridad, así como buscar incidencias cercanas a una ubicación determinada.

### 1.3 Alcance del avance actual

En el avance actual se implementó:

- Backend con Node.js, Express y MongoDB.
- Registro de usuarios.
- Inicio de sesión con JWT.
- Middleware de autenticación.
- Modelo de incidencias.
- API para registrar incidencias mediante JSON.
- Consulta de reportes del usuario autenticado.
- Consulta general de reportes.
- Estadísticas por categoría, estado y prioridad.
- Búsqueda de incidencias cercanas por coordenadas GPS.

El envío de imagen, video o audio queda planificado para la rama:

```txt
feature/upload-multimedia
```

---

## 2. Descripción general

### 2.1 Perspectiva del sistema

```txt
Usuario / Vecino
      |
      v
Frontend Web
React + Vite + TypeScript
      |
      v
API REST Backend
Node.js + Express
      |
      v
Base de Datos
MongoDB
```

### 2.2 Roles

| Rol | Descripción |
|-----|-------------|
| `vecino` | Usuario que registra incidencias y consulta sus reportes |
| `municipal` | Usuario que revisa reportes, estadísticas y estados |
| `admin` | Usuario encargado de la administración general del sistema |

### 2.3 Restricciones

- Las rutas de reportes requieren autenticación con JWT.
- La contraseña se almacena hasheada con bcrypt.
- La base de datos usada en el avance es MongoDB local.
- El backend expone una API REST consumible desde Thunder Client, Postman o el frontend.

---

## 3. Requisitos funcionales

### RF-01 — Registro de usuario

El sistema debe permitir crear una cuenta con nombre, correo electrónico, contraseña y rol.

**Endpoint:**

```txt
POST /api/auth/register
```

**Respuesta esperada:**

```json
{ "user": { "id": "...", "name": "...", "email": "...", "role": "vecino" }, "token": "..." }
```

### RF-02 — Inicio de sesión

El sistema debe permitir que un usuario registrado inicie sesión con correo y contraseña.

**Endpoint:**

```txt
POST /api/auth/login
```

### RF-03 — Autenticación de rutas protegidas

El sistema debe validar el token JWT en las rutas privadas usando el header:

```txt
Authorization: Bearer <token>
```

### RF-04 — Registrar incidencia

El sistema debe permitir que un vecino autenticado registre una incidencia con:

- Título
- Descripción
- Ubicación
- Latitud
- Longitud
- Categoría

**Endpoint:**

```txt
POST /api/reports
```

### RF-05 — Clasificar incidencia

El sistema debe clasificar una incidencia en una de las siguientes categorías:

- `bache`
- `luminaria`
- `basura`
- `seguridad`
- `emergencia`
- `otro`

### RF-06 — Asignar prioridad inicial

El sistema debe asignar prioridad inicial según la categoría:

| Categoría | Prioridad |
|----------|-----------|
| emergencia | alta |
| seguridad | alta |
| luminaria | media |
| bache | media |
| basura | baja |
| otro | media |

### RF-07 — Consultar reportes del usuario

El sistema debe permitir que el usuario autenticado consulte sus propias incidencias.

**Endpoint:**

```txt
GET /api/reports/user
```

### RF-08 — Consultar todos los reportes

El sistema debe permitir consultar las incidencias registradas, con filtros opcionales por estado y categoría.

**Endpoint:**

```txt
GET /api/reports
```

### RF-09 — Consultar estadísticas

El sistema debe retornar estadísticas agrupadas por categoría, estado y prioridad.

**Endpoint:**

```txt
GET /api/reports/stats
```

### RF-10 — Buscar incidencias cercanas

El sistema debe buscar reportes cercanos a una ubicación mediante latitud, longitud y radio en metros.

**Endpoint:**

```txt
GET /api/reports/nearby?lat=-12.0025&lng=-77.0621&radius=1000
```

### RF-11 — Actualizar estado de incidencia

El sistema debe permitir actualizar el estado de una incidencia.

**Endpoint:**

```txt
PATCH /api/reports/:id/status
```

Estados permitidos:

- `pendiente`
- `en_revision`
- `resuelto`
- `rechazado`

### RF-12 — Envío de multimedia

El sistema deberá permitir, en una siguiente iteración, registrar incidencias con imagen, video o audio.

**Estado actual:** planificado para siguiente rama.

**Endpoint planificado:**

```txt
POST /api/reports/upload
```

---

## 4. Requisitos no funcionales

| ID | Requisito | Descripción |
|----|-----------|-------------|
| RNF-01 | Seguridad | Uso de JWT para proteger rutas privadas |
| RNF-02 | Persistencia | Almacenamiento de usuarios e incidencias en MongoDB |
| RNF-03 | Mantenibilidad | Separación por carpetas: config, middleware, models y routes |
| RNF-04 | Escalabilidad | Arquitectura modular preparada para agregar nuevas rutas |
| RNF-05 | Interoperabilidad | API REST compatible con clientes externos |
| RNF-06 | Usabilidad | Respuestas JSON claras para frontend o pruebas manuales |

---

## 5. Arquitectura

### 5.1 Stack tecnológico

| Capa | Tecnología |
|------|------------|
| Frontend | React + Vite + TypeScript |
| Backend | Node.js + Express |
| Base de datos | MongoDB |
| ODM | Mongoose |
| Autenticación | JWT |
| Hash de contraseña | bcrypt |
| Pruebas manuales | Thunder Client |

### 5.2 Estructura del backend

```txt
backend/
├── config/
│   └── db.js
├── middleware/
│   └── auth.js
├── models/
│   ├── User.js
│   └── Report.js
├── routes/
│   ├── auth.js
│   └── reports.js
├── index.js
├── package.json
└── .env
```

### 5.3 API REST implementada

| Método | Endpoint | Auth | Estado |
|--------|----------|------|--------|
| GET | `/` | No | Implementado |
| POST | `/api/auth/register` | No | Implementado |
| POST | `/api/auth/login` | No | Implementado |
| POST | `/api/reports` | JWT | Implementado |
| GET | `/api/reports/user` | JWT | Implementado |
| GET | `/api/reports` | JWT | Implementado |
| GET | `/api/reports/stats` | JWT | Implementado |
| GET | `/api/reports/nearby` | JWT | Implementado |
| PATCH | `/api/reports/:id/status` | JWT | Implementado |
| POST | `/api/reports/upload` | JWT | Pendiente |

---

## 6. Modelo de base de datos

### 6.1 Colección `users`

```txt
_id
name
email
password
role
createdAt
updatedAt
```

### 6.2 Colección `reports`

```txt
_id
userId
title
description
location
latitude
longitude
category
priority
status
images
mediaFiles
createdAt
updatedAt
```

### 6.3 Relación

```txt
users (1) ─────────────── (N) reports
```

Un usuario puede registrar muchas incidencias.

---

## 7. Patrones aplicados

| Patrón | Ubicación | Aplicación |
|--------|-----------|------------|
| Singleton | `config/db.js` | Conexión única a MongoDB |
| Chain of Responsibility | `middleware/auth.js` | Validación de token antes de continuar |
| Repository simplificado | `models/User.js`, `models/Report.js` | Acceso a datos mediante modelos Mongoose |
| Strategy | `routes/reports.js` | Priorización según categoría |
| Aggregator | `GET /api/reports/stats` | Agrupación de estadísticas con MongoDB |

---

## 8. Gitflow usado

Ramas principales:

```txt
main
develop
feature/configuracion-inicial
feature/backend-incidencias
```

Ramas planificadas:

```txt
feature/upload-multimedia
feature/frontend-incidencias
feature/documentacion
```
