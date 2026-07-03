import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: true },
  location: { type: String, required: true },
  description: { type: String, required: true },
  photoUrl: { type: String }, // This will store the path to the uploaded image
  status: { type: String, default: 'Received' }, // Default status for new tickets
  department: { type: String, default: 'Unassigned' }, // Admin will assign this later
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Report', reportSchema);