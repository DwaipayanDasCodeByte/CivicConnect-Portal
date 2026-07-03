import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: true,
      unique: true,
      default: () => `CIV-${Date.now().toString().slice(-5)}-${Math.floor(100 + Math.random() * 900)}`,
    },
    title: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    department: { type: String, required: true, default: 'Unassigned' },
    photoUrl: { type: String, default: null },
    status: {
      type: String,
      enum: ['Received', 'In Progress', 'Resolved', 'Escalated'],
      default: 'Received',
    },
    isEscalated: { type: Boolean, default: false },
    slaDeadline: { type: Date },
    escalatedAt: { type: Date, default: null },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    urgency: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
  },
  { timestamps: true }
);

const Ticket = mongoose.model('Ticket', ticketSchema);
export default Ticket;