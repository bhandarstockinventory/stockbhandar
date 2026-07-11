const { syncRepo, checkoutService, inventoryService, customerRepo, productRepo } = require('../repositories');

const SyncController = {
  /**
   * GET /api/sync/pull
   * Returns records changed since the provided sequence number.
   * Query params:
   *   since: sequence number (default 0)
   *   tables: comma-separated list of tables (default: products,customers,sales)
   */
  async pull(req, res) {
    try {
      const sinceSeq = parseInt(req.query.since || '0', 10);
      const tablesStr = req.query.tables || 'products,customers,sales';
      const tables = tablesStr.split(',').map(t => t.trim());

      const changes = await syncRepo.getChangedRecords(req.user.businessId, sinceSeq, tables);
      const currentSequence = await syncRepo.getCurrentSequence(req.user.businessId);

      res.json({
        sequence: currentSequence,
        changes,
      });
    } catch (err) {
      console.error('Sync pull error:', err);
      res.status(500).json({ error: 'Failed to pull sync data' });
    }
  },

  /**
   * POST /api/sync/batch
   * Process a batch of offline actions with idempotency.
   * Body: [ { queue_id (legacy) or idempotency_key, action, payload } ]
   */
  async batchPush(req, res) {
    try {
      const actions = req.body;
      if (!Array.isArray(actions)) {
        return res.status(400).json({ error: 'Body must be an array of actions' });
      }

      const results = [];
      const businessId = req.user.businessId;

      for (const item of actions) {
        // Fallback to queue_id for backward compatibility with older mobile app
        const key = item.idempotency_key || `legacy_queue_${item.queue_id}`;
        
        // Idempotency check
        if (key) {
          const existingResult = await syncRepo.checkIdempotencyKey(businessId, key);
          if (existingResult) {
            results.push({ ...existingResult, status: 'success', cached: true });
            continue;
          }
        }

        try {
          let resultData = null;

          switch (item.action) {
            case 'create_product':
              resultData = await productRepo.create({ ...item.payload, businessId });
              break;
            case 'update_product':
              resultData = await productRepo.update(item.payload.id, businessId, item.payload);
              break;
            case 'create_sale':
              // Route through CheckoutService to ensure events (stock/CRM) fire!
              resultData = await checkoutService.checkout(
                businessId,
                req.user.userId,
                item.payload
              );
              break;
            case 'create_customer':
              resultData = await customerRepo.create({ ...item.payload, businessId });
              break;
            case 'adjust_stock':
              resultData = await inventoryService.adjustStock(
                businessId,
                req.user.userId,
                item.payload
              );
              break;
            default:
              throw new Error(`Unknown action: ${item.action}`);
          }

          const successResult = {
            queue_id: item.queue_id,
            idempotency_key: key,
            action: item.action,
            remote_id: resultData?.id,
            status: 'success'
          };
          
          if (key) {
             await syncRepo.recordIdempotencyKey(businessId, key, successResult);
          }
          
          results.push(successResult);
          
        } catch (err) {
          console.error(`Batch action ${item.action} failed:`, err.message);
          results.push({
            queue_id: item.queue_id,
            idempotency_key: key,
            action: item.action,
            status: 'error',
            error: err.message
          });
        }
      }

      res.json({ results });
    } catch (err) {
      console.error('Sync batch push error:', err);
      res.status(500).json({ error: 'Batch push failed' });
    }
  },

  /**
   * GET /api/sync/status
   */
  async getStatus(req, res) {
    try {
      const currentSequence = await syncRepo.getCurrentSequence(req.user.businessId);
      res.json({ sequence: currentSequence });
    } catch (err) {
      console.error('Sync status error:', err);
      res.status(500).json({ error: 'Failed to get sync status' });
    }
  }
};

module.exports = SyncController;
