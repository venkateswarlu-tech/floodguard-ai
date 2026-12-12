import mongoose from 'mongoose';

const contactMessageSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true },
  phone: { type: String, default: '', trim: true },
  stationId: { type: String, default: '' },
  stationName: { type: String, default: 'General / Basin-Wide' },
  category: {
    type: String,
    enum: ['EMERGENCY_HELP', 'FLOOD_REPORT', 'SENSOR_ISSUE', 'EVACUATION_QUERY', 'GENERAL'],
    default: 'GENERAL'
  },
  priority: {
    type: String,
    enum: ['NORMAL', 'HIGH', 'URGENT'],
    default: 'NORMAL'
  },
  subject: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  status: {
    type: String,
    enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED'],
    default: 'OPEN'
  },
  adminReply: { type: String, default: '' },
  repliedBy: { type: String, default: null },
  repliedAt: { type: Date, default: null },
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

export const ContactMessage = mongoose.model('ContactMessage', contactMessageSchema);
