const pool = require('../config/db');
const bcrypt = require('bcrypt');
const { z } = require('zod');

// ─── Audit Log Helper ──────────────────────────────────────────────────────────

async function logActivity(businessId, userId, action, entityType, entityId, details, ip) {
  try {
    await pool.query(
      `INSERT INTO audit_logs (business_id, user_id, action, entity_type, entity_id, details, ip_address)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [businessId, userId, action, entityType || null, entityId || null, details ? JSON.stringify(details) : null, ip || null]
    );
  } catch (e) { console.error('Audit log error:', e.message); }
}

exports.logActivity = logActivity;

// ─── Invite User ───────────────────────────────────────────────────────────────

const inviteSchema = z.object({
  name: z.string().min(1).max(100),
  phone: z.string().min(10).max(15),
  role: z.enum(['admin', 'manager', 'cashier']),
  password: z.string().min(4).optional().default('1234'),
});

exports.inviteUser = async (req, res) => {
  const parsed = inviteSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid data', details: parsed.error.flatten() });

  const bId = req.user?.businessId || req.user?.business_id;
  const inviterId = req.user?.userId || req.user?.id;
  const { name, phone, role, password } = parsed.data;

  // Check duplicate
  const { rows: existing } = await pool.query(
    `SELECT id FROM users WHERE phone = $1 AND business_id = $2`, [phone, bId]
  );
  if (existing.length > 0) return res.status(409).json({ error: 'User with this phone already exists' });

  const hash = await bcrypt.hash(password, 10);
  const { rows } = await pool.query(
    `INSERT INTO users (business_id, name, phone, password_hash, role, invited_by) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, name, phone, role, is_active, created_at`,
    [bId, name, phone, hash, role, inviterId]
  );

  await logActivity(bId, inviterId, 'USER_INVITED', 'user', rows[0].id, { name, role }, req.ip);
  res.status(201).json(rows[0]);
};

// ─── List Users ────────────────────────────────────────────────────────────────

exports.getUsers = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const { rows } = await pool.query(
    `SELECT id, name, phone, role, is_active, last_login, created_at FROM users WHERE business_id = $1 ORDER BY created_at DESC`, [bId]
  );
  res.json(rows);
};

// ─── Change Role ───────────────────────────────────────────────────────────────

exports.changeRole = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const userId = req.user?.userId || req.user?.id;
  const { role } = req.body;
  const targetId = req.params.id;

  if (!['admin', 'manager', 'cashier'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
  if (parseInt(targetId) === userId) return res.status(400).json({ error: 'Cannot change your own role' });

  const { rows } = await pool.query(
    `UPDATE users SET role = $1 WHERE id = $2 AND business_id = $3 RETURNING id, name, role`, [role, targetId, bId]
  );
  if (rows.length === 0) return res.status(404).json({ error: 'User not found' });

  await logActivity(bId, userId, 'ROLE_CHANGED', 'user', parseInt(targetId), { newRole: role }, req.ip);
  res.json(rows[0]);
};

// ─── Toggle Active ─────────────────────────────────────────────────────────────

exports.toggleUser = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const userId = req.user?.userId || req.user?.id;
  const targetId = req.params.id;

  if (parseInt(targetId) === userId) return res.status(400).json({ error: 'Cannot deactivate yourself' });

  const { rows } = await pool.query(
    `UPDATE users SET is_active = NOT is_active WHERE id = $1 AND business_id = $2 RETURNING id, name, is_active`, [targetId, bId]
  );
  if (rows.length === 0) return res.status(404).json({ error: 'User not found' });

  await logActivity(bId, userId, rows[0].is_active ? 'USER_ACTIVATED' : 'USER_DEACTIVATED', 'user', parseInt(targetId), {}, req.ip);
  res.json(rows[0]);
};

// ─── Audit Logs ────────────────────────────────────────────────────────────────

exports.getAuditLogs = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const { limit = 50, offset = 0, action, userId } = req.query;

  let query = `SELECT al.*, u.name as user_name FROM audit_logs al LEFT JOIN users u ON al.user_id = u.id WHERE al.business_id = $1`;
  const params = [bId];
  let idx = 2;

  if (action) { query += ` AND al.action = $${idx}`; params.push(action); idx++; }
  if (userId) { query += ` AND al.user_id = $${idx}`; params.push(userId); idx++; }

  query += ` ORDER BY al.created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
  params.push(parseInt(limit), parseInt(offset));

  const { rows } = await pool.query(query, params);
  res.json(rows);
};
