import Ticket from '../models/Ticket.js';
import { getIo } from './socketService.js';

const markOverdueTicketsEscalated = async () => {
  const now = new Date();
  
  // Find overdue tickets first to know which ones are being escalated
  const overdueTickets = await Ticket.find({
    status: { $nin: ['Resolved', 'Escalated'] },
    slaDeadline: { $lt: now },
  });

  if (overdueTickets.length > 0) {
    const result = await Ticket.updateMany(
      {
        status: { $nin: ['Resolved', 'Escalated'] },
        slaDeadline: { $lt: now },
      },
      {
        status: 'Escalated',
        isEscalated: true,
        escalatedAt: now,
      }
    );

    console.log(`⚠️ Escalated ${result.modifiedCount} overdue ticket(s)`);

    // Emit socket event for each escalated ticket
    try {
      const io = getIo();
      for (const ticket of overdueTickets) {
        // Update local object to match DB state before emitting
        ticket.status = 'Escalated';
        ticket.isEscalated = true;
        ticket.escalatedAt = now;
        io.emit('ticket-updated', { ticket });
      }
    } catch (socketError) {
      console.warn('Socket emit for escalation skipped:', socketError.message);
    }
  }
};

export const startEscalationMonitor = () => {
  markOverdueTicketsEscalated().catch((error) => console.error('Escalation monitor failed:', error));
  setInterval(() => {
    markOverdueTicketsEscalated().catch((error) => console.error('Escalation monitor failed:', error));
  }, 10 * 60 * 1000);
};
