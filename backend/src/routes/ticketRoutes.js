import express from 'express';
import { createTicket, getTickets, getTicketByTrackingId, getTicketStats, updateTicketStatus, getMyTickets } from '../controllers/ticketController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(createTicket)
  .get(protect, admin, getTickets);

router.route('/stats').get(protect, admin, getTicketStats);
router.route('/my-tickets').get(protect, getMyTickets);
router.route('/:trackingId').get(getTicketByTrackingId);
router.route('/:trackingId/status').patch(protect, admin, updateTicketStatus);

export default router;