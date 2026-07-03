import Ticket from '../models/Ticket.js';
import multer from 'multer';
import path from 'path';
import jwt from 'jsonwebtoken';
import { getDepartmentSmartly, getSlaHours, getCoordinates } from '../services/ticketUtils.js';
import { getIo } from '../services/socketService.js';
import { JWT_SECRET } from '../config/jwtConfig.js';
import { awardPointsAndBadges } from '../services/gamificationService.js';

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, `civic-issue-${Date.now()}${path.extname(file.originalname)}`);
  }
});

export const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only images are allowed!'), false);
    }
  }
});

export const createReport = async (req, res) => {
  try {
    const { title, category, location, description, latitude, longitude, urgency } = req.body;
    if (!title || !category || !location || !description) {
      return res.status(400).json({ message: 'Please provide all required fields.' });
    }

    const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const department = getDepartmentSmartly(description, category);
    const slaDeadline = new Date(Date.now() + getSlaHours(category) * 60 * 60 * 1000);
    
    // Parse coordinates if passed, otherwise fall back to string hash coordinates
    let finalLat = (latitude !== undefined && latitude !== null && latitude !== '') ? parseFloat(latitude) : null;
    let finalLng = (longitude !== undefined && longitude !== null && longitude !== '') ? parseFloat(longitude) : null;
    if (finalLat === null || finalLng === null || isNaN(finalLat) || isNaN(finalLng)) {
      const coords = getCoordinates(location);
      finalLat = coords.latitude;
      finalLng = coords.longitude;
    }

    // Try to extract reportedBy user from Authorization header Bearer token
    let reportedBy = null;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      try {
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        reportedBy = decoded.id;
      } catch (tokenError) {
        console.warn('Could not verify token for reportedBy:', tokenError.message);
      }
    }

    const ticket = await Ticket.create({
      title,
      category,
      location,
      description,
      photoUrl,
      department,
      slaDeadline,
      latitude: finalLat,
      longitude: finalLng,
      reportedBy,
      urgency: urgency || 'Medium',
    });

    if (reportedBy) {
      await awardPointsAndBadges(reportedBy, 10, `Reported issue: ${title}`, category);
    }

    try {
      const io = getIo();
      io.emit('new-ticket', {
        ticket: {
          trackingId: ticket.trackingId,
          title: ticket.title,
          category: ticket.category,
          location: ticket.location,
          department: ticket.department,
          status: ticket.status,
          urgency: ticket.urgency,
          updatedAt: ticket.updatedAt,
          latitude: ticket.latitude,
          longitude: ticket.longitude,
        },
      });
    } catch (socketError) {
      console.warn('Socket emit skipped', socketError.message);
    }

    res.status(201).json({ message: 'Issue reported successfully!', ticket });
  } catch (error) {
    console.error('Error saving report:', error);
    res.status(500).json({ message: 'Server error while saving issue.', error: error.message });
  }
};
