import express from 'express';
import Report from '../models/Report.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();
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

const calculateDistanceInMeters = (lat1, lng1, lat2, lng2) => {
  const earthRadius = 6371000;
  const toRadians = (value) => (value * Math.PI) / 180;

  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadius * c;
};

// Crear reporte de incidencia
router.post('/', verifyToken, async (req, res) => {
  try {
    const {
      title,
      description,
      location,
      latitude,
      longitude,
      category,
      priority,
      images
    } = req.body;

    if (!title || !description || !location || latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        message: 'Título, descripción, ubicación, latitud y longitud son obligatorios'
      });
    }

    const report = await Report.create({
      userId: req.user.userId,
      title,
      description,
      location,
      latitude,
      longitude,
      category: category || 'otro',
      priority: resolvePriority(category || 'otro', priority),
      images: images || []
    });

    return res.status(201).json({
      message: 'Incidencia registrada correctamente',
      report
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Error al registrar la incidencia',
      error: error.message
    });
  }
});

// Listar reportes del usuario autenticado
router.get('/user', verifyToken, async (req, res) => {
  try {
    const reports = await Report.find({ userId: req.user.userId }).sort({ createdAt: -1 });

    return res.json(reports);
  } catch (error) {
    return res.status(500).json({
      message: 'Error al obtener los reportes del usuario',
      error: error.message
    });
  }
});

// Listar todos los reportes para vista municipal
router.get('/', verifyToken, async (req, res) => {
  try {
    const { status, category } = req.query;

    const filters = {};

    if (status) filters.status = status;
    if (category) filters.category = category;

    const reports = await Report.find(filters)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    return res.json(reports);
  } catch (error) {
    return res.status(500).json({
      message: 'Error al obtener las incidencias',
      error: error.message
    });
  }
});

// Estadísticas de incidencias
router.get('/stats', verifyToken, async (req, res) => {
  try {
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

    const byStatus = await Report.aggregate([
      {
        $group: {
          _id: '$status',
          total: { $sum: 1 }
        }
      },
      {
        $sort: { total: -1 }
      }
    ]);

    const byPriority = await Report.aggregate([
      {
        $group: {
          _id: '$priority',
          total: { $sum: 1 }
        }
      },
      {
        $sort: { total: -1 }
      }
    ]);

    return res.json({
      byCategory,
      byStatus,
      byPriority
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Error al obtener estadísticas',
      error: error.message
    });
  }
});

// Buscar reportes cercanos por coordenadas
router.get('/nearby', verifyToken, async (req, res) => {
  try {
    const { lat, lng, radius = 500 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        message: 'Los parámetros lat y lng son obligatorios'
      });
    }

    const latitude = Number(lat);
    const longitude = Number(lng);
    const radiusInMeters = Number(radius);

    const reports = await Report.find();

    const nearbyReports = reports
      .map((report) => {
        const distance = calculateDistanceInMeters(
          latitude,
          longitude,
          report.latitude,
          report.longitude
        );

        return {
          ...report.toObject(),
          distanceInMeters: Math.round(distance)
        };
      })
      .filter((report) => report.distanceInMeters <= radiusInMeters)
      .sort((a, b) => a.distanceInMeters - b.distanceInMeters);

    return res.json(nearbyReports);
  } catch (error) {
    return res.status(500).json({
      message: 'Error al buscar incidencias cercanas',
      error: error.message
    });
  }
});

// Actualizar estado de una incidencia
router.patch('/:id/status', verifyToken, async (req, res) => {
  try {
    const { status } = req.body;

    const validStatuses = ['pendiente', 'en_revision', 'resuelto', 'rechazado'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        message: 'Estado inválido'
      });
    }

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!report) {
      return res.status(404).json({
        message: 'Incidencia no encontrada'
      });
    }

    return res.json({
      message: 'Estado actualizado correctamente',
      report
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Error al actualizar el estado de la incidencia',
      error: error.message
    });
  }
});

export default router;