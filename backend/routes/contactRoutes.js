import express from 'express';
import { getDbStatus } from '../config/db.js';
import { ContactMessage } from '../models/ContactMessage.js';

const DEFAULT_CONTACT_MESSAGES = [
  {
    id: 'CNT-1001',
    name: 'K. Srinivas Rao',
    email: 'srinivas.rao@vijayawada.in',
    phone: '+91 98480 11223',
    stationId: 'ST-003',
    stationName: 'Budameru Diversion Channel',
    category: 'FLOOD_REPORT',
    priority: 'URGENT',
    subject: 'Water rising near Ajit Singh Nagar culvert',
    message: 'Storm drain water is backing up near the main road culvert. Requesting inspection and sandbag team before evening rain.',
    status: 'OPEN',
    adminReply: '',
    repliedBy: null,
    repliedAt: null,
    timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString()
  },
  {
    id: 'CNT-1002',
    name: 'M. Lakshmi Devi',
    email: 'lakshmi.devi@vijayawada.in',
    phone: '+91 94401 77889',
    stationId: 'ST-002',
    stationName: 'Prakasam Barrage Downstream',
    category: 'EVACUATION_QUERY',
    priority: 'HIGH',
    subject: 'Nearest open relief shelter for Krishnalanka residents',
    message: 'Is the Indira Gandhi Stadium shelter open tonight and is municipal bus transport available from Krishnalanka retaining wall?',
    status: 'IN_PROGRESS',
    adminReply: 'Yes, Indira Gandhi Stadium Relief Camp is OPEN with medical & food supplies. VMC shuttle buses depart every 20 mins from Krishnalanka Bus Stop.',
    repliedBy: 'System Administrator',
    repliedAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    timestamp: new Date(Date.now() - 95 * 60 * 1000).toISOString()
  }
];

export const createContactStore = (io) => {
  let messages = JSON.parse(JSON.stringify(DEFAULT_CONTACT_MESSAGES));

  const syncFromDatabase = async () => {
    if (!getDbStatus().connected) return;
    try {
      const dbDocs = await ContactMessage.find({}).sort({ timestamp: -1 }).limit(200).lean();
      if (dbDocs.length === 0) {
        await ContactMessage.insertMany(DEFAULT_CONTACT_MESSAGES, { ordered: false }).catch(() => {});
        console.log(`[Database] Seeded ${DEFAULT_CONTACT_MESSAGES.length} contact messages into MongoDB.`);
      } else {
        messages = dbDocs.map(({ _id, __v, createdAt, updatedAt, ...rest }) => rest);
        console.log(`[Database] Loaded ${messages.length} contact messages from MongoDB.`);
      }
    } catch (error) {
      console.warn('[Database] ContactMessage sync warning:', error.message);
    }
  };

  const router = express.Router();

  // GET all contact inquiries (optionally filter by status or email)
  router.get('/', (req, res) => {
    const { status, email } = req.query;
    let list = [...messages];
    if (status && status !== 'ALL') {
      list = list.filter((m) => m.status === status.toUpperCase());
    }
    if (email) {
      list = list.filter((m) => m.email.toLowerCase() === email.toLowerCase());
    }
    res.json({ success: true, count: list.length, data: list });
  });

  // POST new Contact Us message from User Panel
  router.post('/', async (req, res) => {
    try {
      const { name, email, phone = '', stationId = '', stationName = 'General / Basin-Wide', category = 'GENERAL', priority = 'NORMAL', subject, message } = req.body;

      if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Name, email, subject, and message are required.'
        });
      }

      const newTicket = {
        id: `CNT-${Date.now().toString().slice(-6)}-${Math.random().toString(36).slice(2, 4).toUpperCase()}`,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        stationId,
        stationName: stationName || 'General / Basin-Wide',
        category,
        priority,
        subject: subject.trim(),
        message: message.trim(),
        status: 'OPEN',
        adminReply: '',
        repliedBy: null,
        repliedAt: null,
        timestamp: new Date().toISOString()
      };

      messages.unshift(newTicket);

      if (getDbStatus().connected) {
        ContactMessage.create(newTicket).catch((err) =>
          console.warn('[Database] ContactMessage save failed:', err.message)
        );
      }

      if (io) {
        io.emit('contact:new', newTicket);
      }

      res.status(201).json({
        success: true,
        message: 'Your inquiry has been submitted to the FloodGuard AI Admin Center.',
        data: newTicket
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // PATCH update ticket status or add Admin reply
  router.patch('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { status, adminReply, repliedBy } = req.body;
      const ticket = messages.find((m) => m.id === id);

      if (!ticket) {
        return res.status(404).json({ success: false, message: 'Contact message not found' });
      }

      if (status && ['OPEN', 'IN_PROGRESS', 'RESOLVED'].includes(status)) {
        ticket.status = status;
      }
      if (adminReply !== undefined) {
        ticket.adminReply = adminReply.trim();
        ticket.repliedBy = repliedBy || 'System Administrator';
        ticket.repliedAt = new Date().toISOString();
      }

      if (getDbStatus().connected) {
        ContactMessage.updateOne(
          { id: ticket.id },
          {
            $set: {
              status: ticket.status,
              adminReply: ticket.adminReply,
              repliedBy: ticket.repliedBy,
              repliedAt: ticket.repliedAt
            }
          }
        ).catch((err) => console.warn('[Database] ContactMessage update failed:', err.message));
      }

      if (io) {
        io.emit('contact:updated', ticket);
      }

      res.json({ success: true, message: 'Ticket updated', data: ticket });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // DELETE contact message (Admin only)
  router.delete('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const idx = messages.findIndex((m) => m.id === id);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Contact message not found' });
      }

      messages.splice(idx, 1);

      if (getDbStatus().connected) {
        ContactMessage.deleteOne({ id }).catch((err) =>
          console.warn('[Database] ContactMessage delete failed:', err.message)
        );
      }

      if (io) {
        io.emit('contact:deleted', { id });
      }

      res.json({ success: true, message: 'Contact message deleted', id });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  return { router, syncFromDatabase, getMessages: () => messages };
};
