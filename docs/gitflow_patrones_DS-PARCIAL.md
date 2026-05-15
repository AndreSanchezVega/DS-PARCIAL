# Gitflow y Patrones de Diseño — DS-PARCIAL

**Proyecto:** DS-PARCIAL — Registro de Incidencias en la Vía Pública  
**Autor:** Sanchez Vega, Andre Alvaro  
**Versión:** Avance 1.0 — Mayo 2026

---

## 1. Modelo Gitflow usado

Para el proyecto se está usando un flujo basado en Gitflow, separando la rama estable, la rama de integración y las ramas de funcionalidades.

### 1.1 Estructura de ramas

```txt
main
│
└── develop
    ├── feature/configuracion-inicial
    ├── feature/backend-incidencias
    ├── feature/upload-multimedia
    ├── feature/frontend-incidencias
    └── feature/documentacion
```

### 1.2 Ramas creadas hasta el avance actual

| Rama | Propósito | Estado |
|------|-----------|--------|
| `main` | Versión estable del proyecto | Creada |
| `develop` | Integración de avances | Creada |
| `feature/configuracion-inicial` | Estructura inicial del proyecto | Integrada o lista para integrar |
| `feature/backend-incidencias` | Backend de autenticación e incidencias | En desarrollo |

### 1.3 Ramas planificadas

| Rama | Propósito |
|------|-----------|
| `feature/upload-multimedia` | API para carga de imagen, video o audio |
| `feature/frontend-incidencias` | Adaptación del frontend para registrar incidencias |
| `feature/documentacion` | Documentación final, casos de prueba y evidencias |

---

## 2. Comandos usados

### 2.1 Crear rama develop

```bash
git checkout -b develop
git push -u origin develop
```

### 2.2 Crear rama de configuración inicial

```bash
git checkout -b feature/configuracion-inicial
git add .
git commit -m "chore: agrega proyecto base de UrbanetPeru"
git push -u origin feature/configuracion-inicial
```

### 2.3 Crear rama de backend

```bash
git checkout develop
git pull origin develop
git checkout -b feature/backend-incidencias
```

### 2.4 Commit del backend

```bash
git add .
git commit -m "feat: implementa backend para registro de incidencias"
git push -u origin feature/backend-incidencias
```

---

## 3. Flujo de trabajo propuesto

```txt
1. Crear feature desde develop
2. Implementar cambios
3. Probar localmente con Thunder Client
4. Hacer commit con mensaje claro
5. Subir rama a GitHub
6. Crear Pull Request hacia develop
7. Revisar y fusionar
8. Al finalizar, fusionar develop hacia main
```

---

## 4. Convención de commits

| Tipo | Uso |
|------|-----|
| `feat` | Nueva funcionalidad |
| `fix` | Corrección de errores |
| `docs` | Documentación |
| `chore` | Configuración o tareas menores |
| `test` | Pruebas |
| `refactor` | Mejora interna sin cambiar comportamiento |

Ejemplos usados o recomendados:

```bash
git commit -m "chore: estructura inicial del proyecto"
git commit -m "chore: agrega proyecto base de UrbanetPeru"
git commit -m "feat: implementa backend para registro de incidencias"
git commit -m "docs: agrega requisitos historias y casos de prueba"
```

---

## 5. Patrones de diseño aplicados

### 5.1 Singleton — Conexión a MongoDB

**Ubicación:**

```txt
backend/config/db.js
```

**Descripción:**

La conexión a MongoDB se centraliza en un único módulo `connectDB`, llamado una sola vez desde `index.js`.

```javascript
const connectDB = async () => {
  const conn = await mongoose.connect(process.env.MONGO_URI);
  console.log(`MongoDB connected: ${conn.connection.host}`);
};

export default connectDB;
```

**Beneficio:**

Evita crear conexiones repetidas a la base de datos y centraliza la configuración.

---

### 5.2 Chain of Responsibility — Middleware de autenticación

**Ubicación:**

```txt
backend/middleware/auth.js
```

**Descripción:**

El middleware `verifyToken` actúa como un eslabón de validación antes de ejecutar la lógica de cada endpoint protegido.

```javascript
export const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token no proporcionado' });
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.user = decoded;
  next();
};
```

**Flujo:**

```txt
Request
→ verifyToken
→ controlador de la ruta
→ Response
```

---

### 5.3 Repository simplificado — Modelos Mongoose

**Ubicación:**

```txt
backend/models/User.js
backend/models/Report.js
```

**Descripción:**

Las rutas no manipulan directamente la base de datos. Usan modelos de Mongoose para crear, buscar y actualizar documentos.

Ejemplos:

```javascript
const user = await User.findOne({ email });
const report = await Report.create({ ...data });
const reports = await Report.find({ userId: req.user.userId });
```

**Beneficio:**

Se separa la lógica de acceso a datos de la lógica HTTP.

---

### 5.4 Strategy — Priorización por categoría

**Ubicación:**

```txt
backend/routes/reports.js
```

**Descripción:**

Se usa un objeto de estrategias para determinar la prioridad inicial de una incidencia según su categoría.

```javascript
const priorityStrategies = {
  emergencia: () => 'alta',
  seguridad: () => 'alta',
  luminaria: () => 'media',
  bache: () => 'media',
  basura: () => 'baja',
  otro: () => 'media'
};

const resolvePriority = (category, requestedPriority) => {
  if (requestedPriority) return requestedPriority;
  return priorityStrategies[category]?.() || 'media';
};
```

**Beneficio:**

Permite modificar o extender reglas de prioridad sin cambiar toda la lógica de creación de reportes.

---

### 5.5 Aggregator — Estadísticas con MongoDB

**Ubicación:**

```txt
backend/routes/reports.js
```

**Descripción:**

El endpoint de estadísticas usa `aggregate` para agrupar incidencias por categoría, estado y prioridad.

```javascript
const byCategory = await Report.aggregate([
  {
    $group: {
      _id: '$category',
      total: { $sum: 1 }
    }
  },
  {
    $sort: { total: -1 }
  }
]);
```

**Beneficio:**

Permite obtener información resumida para la toma de decisiones municipales.

---

## 6. Trazabilidad entre negocio y código

| Necesidad del negocio | Implementación | Archivo |
|-----------------------|----------------|---------|
| Registrar vecinos | API de registro | `backend/routes/auth.js` |
| Iniciar sesión seguro | JWT + bcrypt | `backend/routes/auth.js`, `backend/middleware/auth.js` |
| Registrar incidencias | Endpoint de reportes | `backend/routes/reports.js` |
| Guardar incidencias | Modelo Report | `backend/models/Report.js` |
| Consultar reportes propios | Endpoint `/api/reports/user` | `backend/routes/reports.js` |
| Ver estadísticas | Endpoint `/api/reports/stats` | `backend/routes/reports.js` |
| Buscar incidencias cercanas | Endpoint `/api/reports/nearby` | `backend/routes/reports.js` |
