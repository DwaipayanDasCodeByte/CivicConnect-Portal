import express from 'express';
import { createTicket, getTickets } from '../controllers/ticketController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Citizens can POST a new ticket, but only Admins can GET the full list
router.route('/')
  .post(createTicket)
  .get(protect, admin, getTickets);

export default router;