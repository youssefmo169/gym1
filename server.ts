import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import fs from "fs";

const app = express();
const PORT = 3000;
const DB_PATH = path.join(process.cwd(), "gym.db");

// Initialize Database
const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");

// Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE,
    password TEXT,
    pin TEXT,
    role TEXT,
    name TEXT
  );

  CREATE TABLE IF NOT EXISTS members (
    id TEXT PRIMARY KEY,
    name TEXT,
    phone TEXT,
    photo TEXT,
    address TEXT,
    medical_info TEXT,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS membership_types (
    id TEXT PRIMARY KEY,
    name TEXT,
    duration_months INTEGER,
    price REAL,
    description TEXT
  );

  CREATE TABLE IF NOT EXISTS active_memberships (
    id TEXT PRIMARY KEY,
    member_id TEXT,
    type_id TEXT,
    start_date TEXT,
    end_date TEXT,
    price_paid REAL,
    FOREIGN KEY(member_id) REFERENCES members(id),
    FOREIGN KEY(type_id) REFERENCES membership_types(id)
  );

  CREATE TABLE IF NOT EXISTS attendance (
    id TEXT PRIMARY KEY,
    member_id TEXT,
    check_in_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    check_out_time DATETIME,
    FOREIGN KEY(member_id) REFERENCES members(id)
  );

  CREATE TABLE IF NOT EXISTS payments (
    id TEXT PRIMARY KEY,
    member_id TEXT,
    amount REAL,
    method TEXT,
    category TEXT,
    date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(member_id) REFERENCES members(id)
  );

  CREATE TABLE IF NOT EXISTS inventory (
    id TEXT PRIMARY KEY,
    name TEXT,
    category TEXT,
    stock INTEGER,
    price REAL
  );
`);

// Insert default data if empty
const userCount = db.prepare("SELECT count(*) as count FROM users").get() as any;
if (userCount.count === 0) {
  db.prepare("INSERT INTO users (id, username, password, pin, role, name) VALUES (?, ?, ?, ?, ?, ?)").run(
    "1", "admin", "admin123", "1234", "owner", "Golden Admin"
  );
  
  db.prepare("INSERT INTO membership_types (id, name, duration_months, price, description) VALUES (?, ?, ?, ?, ?)").run(
    "m1", "Standard Monthly", 1, 50, "Full gym access"
  );
  db.prepare("INSERT INTO membership_types (id, name, duration_months, price, description) VALUES (?, ?, ?, ?, ?)").run(
    "m2", "VIP Yearly", 12, 500, "Gym + Spa + PT"
  );
}

app.use(express.json());

// --- API ROUTES ---

// Auth
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?").get(username, password) as any;
  if (user) {
    const { password, ...userWithoutPass } = user;
    res.json(userWithoutPass);
  } else {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

app.post("/api/auth/pin", (req, res) => {
  const { pin } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE pin = ?").get(pin) as any;
  if (user) {
    const { password, ...userWithoutPass } = user;
    res.json(userWithoutPass);
  } else {
    res.status(401).json({ error: "Invalid PIN" });
  }
});

// Members
app.get("/api/members", (req, res) => {
  const members = db.prepare(`
    SELECT m.*, am.end_date as expiry_date, mt.name as plan_name 
    FROM members m
    LEFT JOIN active_memberships am ON m.id = am.member_id
    LEFT JOIN membership_types mt ON am.type_id = mt.id
    ORDER BY m.created_at DESC
  `).all();
  res.json(members);
});

app.post("/api/members", (req, res) => {
  const { id, name, phone, address, medical_info, plan_id } = req.body;
  const insertMember = db.prepare("INSERT INTO members (id, name, phone, address, medical_info) VALUES (?, ?, ?, ?, ?)");
  insertMember.run(id, name, phone, address, medical_info);
  
  if (plan_id) {
    const plan = db.prepare("SELECT * FROM membership_types WHERE id = ?").get(plan_id) as any;
    const startDate = new Date().toISOString();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + plan.duration_months);
    
    db.prepare("INSERT INTO active_memberships (id, member_id, type_id, start_date, end_date, price_paid) VALUES (?, ?, ?, ?, ?, ?)").run(
      Math.random().toString(36).substr(2, 9), id, plan_id, startDate, endDate.toISOString(), plan.price
    );
    
    db.prepare("INSERT INTO payments (id, member_id, amount, method, category) VALUES (?, ?, ?, ?, ?)").run(
      Math.random().toString(36).substr(2, 9), id, plan.price, "cash", "membership"
    );
  }
  
  res.json({ success: true });
});

// Attendance
app.get("/api/attendance/today", (req, res) => {
  const reports = db.prepare(`
    SELECT a.*, m.name as member_name 
    FROM attendance a
    JOIN members m ON a.member_id = m.id
    WHERE date(a.check_in_time) = date('now')
    ORDER BY a.check_in_time DESC
  `).all();
  res.json(reports);
});

app.post("/api/attendance/check-in", (req, res) => {
  const { memberId } = req.body;
  const member = db.prepare("SELECT * FROM members WHERE id = ?").get(memberId) as any;
  if (!member) return res.status(404).json({ error: "Member not found" });
  
  const id = Math.random().toString(36).substr(2, 9);
  db.prepare("INSERT INTO attendance (id, member_id) VALUES (?, ?)").run(id, memberId);
  res.json({ success: true });
});

// Dashboard Stats
app.get("/api/stats", (req, res) => {
  const activeMembers = db.prepare("SELECT count(*) as count FROM members WHERE status = 'active'").get() as any;
  const todayRevenue = db.prepare("SELECT sum(amount) as total FROM payments WHERE date(date) = date('now')").get() as any;
  const todayAttendance = db.prepare("SELECT count(*) as count FROM attendance WHERE date(check_in_time) = date('now')").get() as any;
  const monthlyRevenue = db.prepare("SELECT sum(amount) as total FROM payments WHERE strftime('%Y-%m', date) = strftime('%Y-%m', 'now')").get() as any;

  res.json({
    activeMembers: activeMembers.count,
    todayRevenue: todayRevenue.total || 0,
    todayAttendance: todayAttendance.count,
    monthlyRevenue: monthlyRevenue.total || 0
  });
});

// Membership Plans
app.get("/api/membership-plans", (req, res) => {
  const plans = db.prepare("SELECT * FROM membership_types").all();
  res.json(plans);
});

// --- VITE MIDDLEWARE ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GoldX Gym ERP running at http://localhost:${PORT}`);
  });
}

startServer();
