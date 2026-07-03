import Ticket from '../models/Ticket.js';
import { getDepartment, getSlaHours, getCoordinates } from '../services/ticketUtils.js';
import { getIo } from '../services/socketService.js';
import { awardPointsAndBadges } from '../services/gamificationService.js';

export const createTicket = async (req, res) => {
  try {
    const { title, category, location, description, photoUrl } = req.body;

    if (!title || !category || !location || !description) {
      return res.status(400).json({ message: 'Please provide all required fields.' });
    }

    const department = getDepartment(category);
    const slaDeadline = new Date(Date.now() + getSlaHours(category) * 60 * 60 * 1000);
    const { latitude, longitude } = getCoordinates(location);

    const ticket = await Ticket.create({
      title,
      category,
      location,
      description,
      photoUrl: photoUrl || null,
      department,
      slaDeadline,
      latitude,
      longitude,
    });

    res.status(201).json({ message: 'Issue reported successfully!', ticket });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create ticket', error: error.message });
  }
};

export const getTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find({}).sort({ createdAt: -1 });
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch tickets', error: error.message });
  }
};

export const getTicketByTrackingId = async (req, res) => {
  try {
    const ticket = await Ticket.findOne({ trackingId: req.params.trackingId });
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }
    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load ticket', error: error.message });
  }
};

export const updateTicketStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Received', 'In Progress', 'Resolved', 'Escalated'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const ticket = await Ticket.findOne({ trackingId: req.params.trackingId });
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    ticket.status = status;
    if (status === 'Escalated') {
      ticket.isEscalated = true;
      ticket.escalatedAt = new Date();
    }
    await ticket.save();

    // Award points to the user who reported this ticket when resolved
    if (status === 'Resolved' && ticket.reportedBy) {
      await awardPointsAndBadges(ticket.reportedBy, 50, `Resolved issue: ${ticket.title}`, ticket.category);
    }

    try {
      const io = getIo();
      io.emit('ticket-updated', { ticket });
    } catch (socketError) {
      console.warn('Socket emit for status update skipped:', socketError.message);
    }

    res.json({ message: 'Ticket status updated', ticket });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update ticket status', error: error.message });
  }
};

export const getTicketStats = async (req, res) => {
  try {
    const total = await Ticket.countDocuments();
    const resolved = await Ticket.countDocuments({ status: 'Resolved' });
    const escalated = await Ticket.countDocuments({ status: 'Escalated' });
    const inProgress = await Ticket.countDocuments({ status: 'In Progress' });
    const received = await Ticket.countDocuments({ status: 'Received' });

    const byDepartment = await Ticket.aggregate([
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]);

    const recentTickets = await Ticket.find()
      .sort({ updatedAt: -1 })
      .limit(5)
      .select('trackingId title department status updatedAt');

    res.json({
      total,
      resolved,
      escalated,
      inProgress,
      received,
      byDepartment,
      recentTickets,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load analytics', error: error.message });
  }
};

export const getMyTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find({ reportedBy: req.user._id }).sort({ createdAt: -1 });
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch your tickets', error: error.message });
  }
};
