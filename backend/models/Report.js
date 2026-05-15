import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500
    },

    location: {
      type: String,
      required: true,
      trim: true
    },

    latitude: {
      type: Number,
      required: true
    },

    longitude: {
      type: Number,
      required: true
    },

    category: {
      type: String,
      enum: ['bache', 'luminaria', 'basura', 'seguridad', 'emergencia', 'otro'],
      required: true,
      default: 'otro'
    },

    priority: {
      type: String,
      enum: ['baja', 'media', 'alta'],
      default: 'media'
    },

    status: {
      type: String,
      enum: ['pendiente', 'en_revision', 'resuelto', 'rechazado'],
      default: 'pendiente'
    },

    images: {
      type: [String],
      default: []
    },

    mediaFiles: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true
  }
);

reportSchema.index({ userId: 1, createdAt: -1 });
reportSchema.index({ status: 1, category: 1 });
reportSchema.index({ latitude: 1, longitude: 1 });

export default mongoose.model('Report', reportSchema);