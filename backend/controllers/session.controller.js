const SessionModel = require('../models/session.model');

const SessionController = {
  // POST /api/sessions/open
  async openSession(req, res) {
    try {
      const { openingCash } = req.body;
      const businessId = req.user.businessId;
      const userId = req.user.userId;

      const existing = await SessionModel.getActiveSession(businessId, userId);
      if (existing) {
        return res.status(400).json({ error: 'An active session is already open.', session: existing });
      }

      const newSession = await SessionModel.create({ businessId, userId, openingCash });
      res.status(201).json(newSession);
    } catch (err) {
      console.error('Open Session error:', err);
      res.status(500).json({ error: 'Failed to open session.' });
    }
  },

  // GET /api/sessions/active
  async getActiveSession(req, res) {
    try {
      const businessId = req.user.businessId;
      const userId = req.user.userId;
      
      const session = await SessionModel.getActiveSession(businessId, userId);
      if (!session) {
        return res.status(404).json({ error: 'No active session found.' });
      }
      res.json(session);
    } catch (err) {
      console.error('Fetch active session error:', err);
      res.status(500).json({ error: 'Failed to fetch active session.' });
    }
  },

  // GET /api/sessions/summary
  async getSessionSummary(req, res) {
    try {
      const businessId = req.user.businessId;
      const userId = req.user.userId;
      
      const session = await SessionModel.getActiveSession(businessId, userId);
      if (!session) {
        return res.status(404).json({ error: 'No active session found.' });
      }

      const summary = await SessionModel.getSessionSummary(session.id);
      res.json(summary);
    } catch (err) {
      console.error('Session summary error:', err);
      res.status(500).json({ error: 'Failed to fetch session summary.' });
    }
  },

  // POST /api/sessions/cash-io
  async cashInOut(req, res) {
    try {
      const { type, amount, reason } = req.body;
      const businessId = req.user.businessId;
      const userId = req.user.userId;

      if (!type || !amount || !['IN', 'OUT'].includes(type)) {
        return res.status(400).json({ error: 'Valid type (IN/OUT) and amount required.' });
      }

      const session = await SessionModel.getActiveSession(businessId, userId);
      if (!session) {
        return res.status(400).json({ error: 'No active session to record cash movement.' });
      }

      const record = await SessionModel.recordCashIO({
        sessionId: session.id,
        businessId,
        type,
        amount: parseFloat(amount),
        reason
      });
      res.status(201).json(record);
    } catch (err) {
      console.error('Cash IO error:', err);
      res.status(500).json({ error: 'Failed to record cash in/out.' });
    }
  },

  // GET /api/sessions/cash-io-history
  async getCashIOHistory(req, res) {
    try {
      const businessId = req.user.businessId;
      const userId = req.user.userId;
      
      const session = await SessionModel.getActiveSession(businessId, userId);
      if (!session) return res.status(404).json({ error: 'No active session.' });
      
      const history = await SessionModel.getCashIOHistory(session.id);
      res.json(history);
    } catch (err) {
      console.error('Cash IO history error:', err);
      res.status(500).json({ error: 'Failed to fetch cash movements.' });
    }
  },

  // POST /api/sessions/close
  async closeSession(req, res) {
    try {
      const { sessionId, closingCash, closingNote } = req.body;
      const businessId = req.user.businessId;
      const userId = req.user.userId;

      const session = await SessionModel.getActiveSession(businessId, userId);
      if (!session || String(session.id) !== String(sessionId)) {
        return res.status(400).json({ error: 'Invalid or already closed session.' });
      }


      const expectedCash = await SessionModel.calculateExpectedCash(sessionId, session.opening_cash);

      const closedSession = await SessionModel.closeSession(sessionId, businessId, closingCash, expectedCash, closingNote);
      res.json(closedSession);
    } catch (err) {
      console.error('Close session error:', err);
      res.status(500).json({ error: 'Failed to close session.' });
    }
  }
};

module.exports = SessionController;
