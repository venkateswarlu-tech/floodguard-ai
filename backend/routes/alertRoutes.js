import express from 'express';
import { createAlertController } from '../controllers/alertController.js';
import { dispatchExternalAlert } from '../services/externalIntegrations.js';

export const createAlertRoutes = (dataStore) => {
  const router = express.Router();
  const controller = createAlertController(dataStore);

  router.get('/', controller.getAllAlerts);
  router.patch('/:id/acknowledge', controller.acknowledgeAlert);
  router.patch('/:id/resolve', controller.resolveAlert);

  // POST real-time emergency broadcast (uses Telegram / Twilio keys from .env when configured)
  router.post('/broadcast', async (req, res) => {
    try {
      const { message, channel = 'SMS_AND_EMAIL', recipientRole = 'ALL_COMMANDERS' } = req.body;
      if (!message || !message.trim()) {
        return res.status(400).json({ success: false, message: 'Broadcast message is required' });
      }

      const dispatchResult = await dispatchExternalAlert(`[${recipientRole}] ${message.trim()}`);
      res.json({
        success: true,
        mode: dispatchResult.liveDeliveredCount > 0 ? 'LIVE_API' : 'SIMULATED_FALLBACK',
        channel,
        recipientRole,
        delivery: dispatchResult,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  return router;
};
