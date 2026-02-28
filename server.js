const express = require("express");
const path = require("path");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ── Dashboard stats ──────────────────────────────────────────────
app.get("/api/dashboard", (req, res) => {
  const totalClients = db.prepare("SELECT COUNT(*) as cnt FROM clients").get().cnt;
  const totalDogs = db.prepare("SELECT COUNT(*) as cnt FROM dogs").get().cnt;
  const activeEnrollments = db
    .prepare("SELECT COUNT(*) as cnt FROM enrollments WHERE status = 'active'")
    .get().cnt;

  const today = new Date().toISOString().slice(0, 10);
  const todaySessions = db
    .prepare("SELECT COUNT(*) as cnt FROM sessions WHERE date = ? AND status != 'cancelled'")
    .get(today).cnt;

  const monthStart = today.slice(0, 7) + "-01";
  const monthRevenue = db
    .prepare("SELECT COALESCE(SUM(amount_cents), 0) as total FROM revenue WHERE date >= ?")
    .get(monthStart).total;

  const upcomingSessions = db
    .prepare(`
      SELECT s.id, s.date, s.duration_minutes, s.status, s.notes as session_notes,
             d.name as dog_name, c.name as client_name, p.name as program_name
      FROM sessions s
      JOIN enrollments e ON s.enrollment_id = e.id
      JOIN dogs d ON e.dog_id = d.id
      JOIN clients c ON d.client_id = c.id
      JOIN programs p ON e.program_id = p.id
      WHERE s.date >= ? AND s.status != 'cancelled'
      ORDER BY s.date ASC, s.id ASC
      LIMIT 10
    `)
    .all(today);

  const recentEnrollments = db
    .prepare(`
      SELECT e.id, e.status, e.start_date,
             d.name as dog_name, c.name as client_name, p.name as program_name
      FROM enrollments e
      JOIN dogs d ON e.dog_id = d.id
      JOIN clients c ON d.client_id = c.id
      JOIN programs p ON e.program_id = p.id
      ORDER BY e.created_at DESC
      LIMIT 5
    `)
    .all();

  res.json({
    totalClients,
    totalDogs,
    activeEnrollments,
    todaySessions,
    monthRevenue,
    upcomingSessions,
    recentEnrollments,
  });
});

// ── Clients CRUD ─────────────────────────────────────────────────
app.get("/api/clients", (req, res) => {
  const rows = db
    .prepare(`
      SELECT c.*, COUNT(d.id) as dog_count
      FROM clients c
      LEFT JOIN dogs d ON d.client_id = c.id
      GROUP BY c.id
      ORDER BY c.name ASC
    `)
    .all();
  res.json(rows);
});

app.get("/api/clients/:id", (req, res) => {
  const client = db.prepare("SELECT * FROM clients WHERE id = ?").get(req.params.id);
  if (!client) return res.status(404).json({ error: "Client not found" });
  const dogs = db.prepare("SELECT * FROM dogs WHERE client_id = ?").all(req.params.id);
  res.json({ ...client, dogs });
});

app.post("/api/clients", (req, res) => {
  const { name, email, phone, notes } = req.body;
  if (!name) return res.status(400).json({ error: "Name is required" });
  const result = db
    .prepare("INSERT INTO clients (name, email, phone, notes) VALUES (?, ?, ?, ?)")
    .run(name, email || null, phone || null, notes || null);
  res.status(201).json({ id: result.lastInsertRowid });
});

app.put("/api/clients/:id", (req, res) => {
  const { name, email, phone, notes } = req.body;
  if (!name) return res.status(400).json({ error: "Name is required" });
  const result = db
    .prepare("UPDATE clients SET name = ?, email = ?, phone = ?, notes = ? WHERE id = ?")
    .run(name, email || null, phone || null, notes || null, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Client not found" });
  res.json({ ok: true });
});

app.delete("/api/clients/:id", (req, res) => {
  const result = db.prepare("DELETE FROM clients WHERE id = ?").run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Client not found" });
  res.json({ ok: true });
});

// ── Dogs CRUD ────────────────────────────────────────────────────
app.get("/api/dogs", (req, res) => {
  const rows = db
    .prepare(`
      SELECT d.*, c.name as client_name
      FROM dogs d
      JOIN clients c ON d.client_id = c.id
      ORDER BY d.name ASC
    `)
    .all();
  res.json(rows);
});

app.post("/api/dogs", (req, res) => {
  const { name, breed, age_years, weight_lbs, client_id, notes } = req.body;
  if (!name || !client_id) return res.status(400).json({ error: "Name and client_id are required" });
  const result = db
    .prepare("INSERT INTO dogs (name, breed, age_years, weight_lbs, client_id, notes) VALUES (?, ?, ?, ?, ?, ?)")
    .run(name, breed || null, age_years || null, weight_lbs || null, client_id, notes || null);
  res.status(201).json({ id: result.lastInsertRowid });
});

app.put("/api/dogs/:id", (req, res) => {
  const { name, breed, age_years, weight_lbs, client_id, notes } = req.body;
  if (!name || !client_id) return res.status(400).json({ error: "Name and client_id are required" });
  const result = db
    .prepare("UPDATE dogs SET name = ?, breed = ?, age_years = ?, weight_lbs = ?, client_id = ?, notes = ? WHERE id = ?")
    .run(name, breed || null, age_years || null, weight_lbs || null, client_id, notes || null, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Dog not found" });
  res.json({ ok: true });
});

app.delete("/api/dogs/:id", (req, res) => {
  const result = db.prepare("DELETE FROM dogs WHERE id = ?").run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Dog not found" });
  res.json({ ok: true });
});

// ── Programs ─────────────────────────────────────────────────────
app.get("/api/programs", (req, res) => {
  res.json(db.prepare("SELECT * FROM programs ORDER BY name ASC").all());
});

// ── Enrollments CRUD ─────────────────────────────────────────────
app.get("/api/enrollments", (req, res) => {
  const rows = db
    .prepare(`
      SELECT e.*, d.name as dog_name, c.name as client_name, p.name as program_name, p.price_cents
      FROM enrollments e
      JOIN dogs d ON e.dog_id = d.id
      JOIN clients c ON d.client_id = c.id
      JOIN programs p ON e.program_id = p.id
      ORDER BY e.start_date DESC
    `)
    .all();
  res.json(rows);
});

app.post("/api/enrollments", (req, res) => {
  const { dog_id, program_id, start_date, notes } = req.body;
  if (!dog_id || !program_id || !start_date) {
    return res.status(400).json({ error: "dog_id, program_id, and start_date are required" });
  }
  const result = db
    .prepare("INSERT INTO enrollments (dog_id, program_id, start_date, notes) VALUES (?, ?, ?, ?)")
    .run(dog_id, program_id, start_date, notes || null);
  res.status(201).json({ id: result.lastInsertRowid });
});

app.put("/api/enrollments/:id/status", (req, res) => {
  const { status } = req.body;
  const valid = ["active", "completed", "paused", "cancelled"];
  if (!valid.includes(status)) return res.status(400).json({ error: `Status must be one of: ${valid.join(", ")}` });
  const result = db.prepare("UPDATE enrollments SET status = ? WHERE id = ?").run(status, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Enrollment not found" });
  res.json({ ok: true });
});

// ── Sessions CRUD ────────────────────────────────────────────────
app.get("/api/sessions", (req, res) => {
  const { from, to } = req.query;
  let query = `
    SELECT s.*, d.name as dog_name, c.name as client_name, p.name as program_name
    FROM sessions s
    JOIN enrollments e ON s.enrollment_id = e.id
    JOIN dogs d ON e.dog_id = d.id
    JOIN clients c ON d.client_id = c.id
    JOIN programs p ON e.program_id = p.id
  `;
  const params = [];
  if (from && to) {
    query += " WHERE s.date BETWEEN ? AND ?";
    params.push(from, to);
  } else if (from) {
    query += " WHERE s.date >= ?";
    params.push(from);
  }
  query += " ORDER BY s.date ASC, s.id ASC";
  res.json(db.prepare(query).all(...params));
});

app.post("/api/sessions", (req, res) => {
  const { enrollment_id, date, duration_minutes, notes } = req.body;
  if (!enrollment_id || !date) {
    return res.status(400).json({ error: "enrollment_id and date are required" });
  }
  const result = db
    .prepare("INSERT INTO sessions (enrollment_id, date, duration_minutes, notes) VALUES (?, ?, ?, ?)")
    .run(enrollment_id, date, duration_minutes || 60, notes || null);
  res.status(201).json({ id: result.lastInsertRowid });
});

app.put("/api/sessions/:id/status", (req, res) => {
  const { status } = req.body;
  const valid = ["scheduled", "completed", "cancelled", "no-show"];
  if (!valid.includes(status)) return res.status(400).json({ error: `Status must be one of: ${valid.join(", ")}` });
  const result = db.prepare("UPDATE sessions SET status = ? WHERE id = ?").run(status, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Session not found" });
  res.json({ ok: true });
});

// ── Revenue CRUD ─────────────────────────────────────────────────
app.get("/api/revenue", (req, res) => {
  const rows = db
    .prepare(`
      SELECT r.*, e.id as enrollment_id, d.name as dog_name, c.name as client_name
      FROM revenue r
      LEFT JOIN enrollments e ON r.enrollment_id = e.id
      LEFT JOIN dogs d ON e.dog_id = d.id
      LEFT JOIN clients c ON d.client_id = c.id
      ORDER BY r.date DESC
    `)
    .all();
  res.json(rows);
});

app.post("/api/revenue", (req, res) => {
  const { enrollment_id, amount_cents, description, date } = req.body;
  if (!amount_cents) return res.status(400).json({ error: "amount_cents is required" });
  const result = db
    .prepare("INSERT INTO revenue (enrollment_id, amount_cents, description, date) VALUES (?, ?, ?, ?)")
    .run(enrollment_id || null, amount_cents, description || null, date || new Date().toISOString().slice(0, 10));
  res.status(201).json({ id: result.lastInsertRowid });
});

// ── Revenue report ───────────────────────────────────────────────
app.get("/api/reports/revenue", (req, res) => {
  const monthly = db
    .prepare(`
      SELECT strftime('%Y-%m', date) as month, SUM(amount_cents) as total
      FROM revenue
      GROUP BY month
      ORDER BY month DESC
      LIMIT 12
    `)
    .all();
  res.json(monthly);
});

app.listen(PORT, () => {
  console.log(`Dog Training Mission Control running at http://localhost:${PORT}`);
});
