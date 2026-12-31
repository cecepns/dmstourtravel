const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const dotenv = require("dotenv");
const multer = require("multer");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");
const fs = require("fs");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "dms_tour_travel_secret_2026";
const UPLOAD_DIR = process.env.UPLOAD_DIR || "uploads-dmstourtravel";
const uploadPath = path.join(__dirname, UPLOAD_DIR);

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// Middleware
app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : "*",
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use("/uploads", express.static(uploadPath));

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "dmstourtravel_db",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Multer Secure Upload Configuration
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadPath),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `dms-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    const allowed = [".jpg", ".jpeg", ".png", ".webp"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) {
      return cb(new Error("Format file harus JPG, JPEG, PNG, atau WEBP"));
    }
    cb(null, true);
  },
});

// Helpers
const sanitize = (val) => {
  if (typeof val !== "string") return val;
  return val.trim().replace(/[<>]/g, "");
};

const sanitizeHtml = (val) => {
  if (typeof val !== "string") return "";
  return val
    .trim()
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]*)/gi, "")
    .replace(/javascript:/gi, "");
};

const toSlug = (text) =>
  String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const rawLimit = parseInt(query.limit, 10) || 10;
  const limit = Math.min(100, Math.max(1, rawLimit));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

const formatPaginationResponse = (data, total, page, limit) => ({
  success: true,
  data,
  pagination: {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  },
});

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) {
    return res.status(401).json({ success: false, message: "Akses ditolak. Token tidak ditemukan." });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(403).json({ success: false, message: "Token tidak valid atau telah kedaluwarsa." });
  }
};

// Seed default admin if none exists
async function ensureDefaultAdmin() {
  try {
    const [rows] = await pool.query("SELECT id FROM users LIMIT 1");
    if (rows.length === 0) {
      const hashed = await bcrypt.hash("admin123", 10);
      await pool.query(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
        ["Admin DMS Tour", "admin@dmstourtravel.com", hashed, "admin"]
      );
      console.log("Default admin created: admin@dmstourtravel.com / admin123");
    }
  } catch (err) {
    console.warn("Admin seed check skipped (database may not be initialized yet):", err.message);
  }
}

// Health Check
app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ success: true, message: "API DMS Tour & Travel berjalan normal", db: "connected" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Koneksi database gagal", error: err.message });
  }
});

// ==================== AUTH ROUTES ====================
app.post("/api/auth/login", async (req, res) => {
  try {
    const email = sanitize(req.body.email);
    const password = req.body.password;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email dan password wajib diisi." });
    }

    const [rows] = await pool.query("SELECT * FROM users WHERE email = ? LIMIT 1", [email]);
    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: "Email atau password salah." });
    }

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ success: false, message: "Email atau password salah." });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      message: "Login berhasil",
      data: {
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal melakukan login", error: err.message });
  }
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const name = sanitize(req.body.name);
    const email = sanitize(req.body.email);
    const password = req.body.password;
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Nama, email, dan password minimal 6 karakter wajib diisi.",
      });
    }

    const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: "Email sudah terdaftar." });
    }

    const hashed = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hashed, "staff"]
    );

    res.status(201).json({
      success: true,
      message: "Registrasi berhasil",
      data: { id: result.insertId, name, email, role: "staff" },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal registrasi", error: err.message });
  }
});

app.get("/api/auth/profile", authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, name, email, role, created_at FROM users WHERE id = ?",
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "User tidak ditemukan." });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal mengambil profil", error: err.message });
  }
});

// ==================== DASHBOARD STATS ====================
app.get("/api/dashboard/stats", authenticateToken, async (_req, res) => {
  try {
    const [[pkgUmroh]] = await pool.query("SELECT COUNT(*) AS total FROM packages WHERE category = 'umroh'");
    const [[pkgHaji]] = await pool.query("SELECT COUNT(*) AS total FROM packages WHERE category = 'haji_khusus'");
    const [[testiCount]] = await pool.query("SELECT COUNT(*) AS total FROM testimonials");
    const [[inqNew]] = await pool.query("SELECT COUNT(*) AS total FROM inquiries WHERE status = 'new'");
    const [[inqTotal]] = await pool.query("SELECT COUNT(*) AS total FROM inquiries");

    res.json({
      success: true,
      data: {
        umrohPackages: pkgUmroh.total,
        hajiPackages: pkgHaji.total,
        testimonials: testiCount.total,
        newInquiries: inqNew.total,
        totalInquiries: inqTotal.total,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal memuat statistik", error: err.message });
  }
});

// ==================== PACKAGES ROUTES ====================
app.get("/api/packages", async (req, res) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const search = sanitize(req.query.search || "");
    const category = sanitize(req.query.category || "");
    const subcategory = sanitize(req.query.subcategory || "");
    const status = sanitize(req.query.status || "");
    const featured = req.query.featured;
    const sort = req.query.sort || "departure_asc";

    const where = [];
    const params = [];

    if (search) {
      where.push("(title LIKE ? OR airline LIKE ? OR hotel_makkah LIKE ? OR hotel_madinah LIKE ? OR departure_city LIKE ?)");
      const like = `%${search}%`;
      params.push(like, like, like, like, like);
    }
    if (category && ["umroh", "haji_khusus"].includes(category)) {
      where.push("category = ?");
      params.push(category);
    }
    if (subcategory) {
      where.push("subcategory = ?");
      params.push(subcategory);
    }
    if (status && ["active", "full", "draft"].includes(status)) {
      where.push("status = ?");
      params.push(status);
    }
    if (featured === "1" || featured === "true") {
      where.push("is_featured = 1");
    }

    const whereClause = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";

    const sortMap = {
      price_asc: "price_quad ASC",
      price_desc: "price_quad DESC",
      departure_asc: "departure_date ASC",
      newest: "created_at DESC",
    };
    const orderBy = sortMap[sort] || "departure_date ASC";

    const [[countRow]] = await pool.query(`SELECT COUNT(*) AS total FROM packages ${whereClause}`, params);
    const [rows] = await pool.query(
      `SELECT * FROM packages ${whereClause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json(formatPaginationResponse(rows, countRow.total, page, limit));
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal memuat paket", error: err.message });
  }
});

app.get("/api/packages/:id", async (req, res) => {
  try {
    const idOrSlug = req.params.id;
    const isNumeric = /^\d+$/.test(idOrSlug);
    const [rows] = await pool.query(
      `SELECT * FROM packages WHERE ${isNumeric ? "id = ?" : "slug = ?"} LIMIT 1`,
      [idOrSlug]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Paket tidak ditemukan." });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal memuat detail paket", error: err.message });
  }
});

app.post("/api/packages", authenticateToken, upload.single("image"), async (req, res) => {
  try {
    const title = sanitize(req.body.title);
    if (!title) {
      return res.status(400).json({ success: false, message: "Judul paket wajib diisi." });
    }

    const slug = `${toSlug(title)}-${Date.now().toString().slice(-4)}`;
    const category = ["umroh", "haji_khusus"].includes(req.body.category) ? req.body.category : "umroh";
    const subcategory = sanitize(req.body.subcategory) || (category === "haji_khusus" ? "haji_khusus" : "reguler");
    const price_quad = Number(req.body.price_quad) || 0;
    const price_triple = Number(req.body.price_triple) || price_quad;
    const price_double = Number(req.body.price_double) || price_quad;
    const currency = req.body.currency === "USD" ? "USD" : "IDR";
    const duration_days = Number(req.body.duration_days) || 9;
    const departure_date = req.body.departure_date || new Date().toISOString().slice(0, 10);
    const airline = sanitize(req.body.airline) || "Saudia Airlines";
    const departure_city = sanitize(req.body.departure_city) || "Jakarta (CGK)";
    const hotel_makkah = sanitize(req.body.hotel_makkah) || "Hotel Bintang 5 Makkah";
    const hotel_makkah_star = Math.min(5, Math.max(3, Number(req.body.hotel_makkah_star) || 5));
    const hotel_madinah = sanitize(req.body.hotel_madinah) || "Hotel Bintang 5 Madinah";
    const hotel_madinah_star = Math.min(5, Math.max(3, Number(req.body.hotel_madinah_star) || 5));
    const total_seats = Number(req.body.total_seats) || 45;
    const available_seats = Number(req.body.available_seats) ?? total_seats;
    const image_url = req.file
      ? `/uploads/${req.file.filename}`
      : sanitize(req.body.image_url) || "/images/hero-kaaba.jpg";
    const badge = sanitize(req.body.badge) || null;
    const is_featured = req.body.is_featured === "1" || req.body.is_featured === true || req.body.is_featured === 1 ? 1 : 0;
    const status = ["active", "full", "draft"].includes(req.body.status) ? req.body.status : "active";
    const description = sanitizeHtml(req.body.description || "");
    const facilities = sanitize(req.body.facilities) || "";
    const itinerary = sanitize(req.body.itinerary) || "";

    const [result] = await pool.query(
      `INSERT INTO packages (
        title, slug, category, subcategory, price_quad, price_triple, price_double,
        currency, duration_days, departure_date, airline, departure_city,
        hotel_makkah, hotel_makkah_star, hotel_madinah, hotel_madinah_star,
        total_seats, available_seats, image_url, badge, is_featured, status,
        description, facilities, itinerary
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title, slug, category, subcategory, price_quad, price_triple, price_double,
        currency, duration_days, departure_date, airline, departure_city,
        hotel_makkah, hotel_makkah_star, hotel_madinah, hotel_madinah_star,
        total_seats, available_seats, image_url, badge, is_featured, status,
        description, facilities, itinerary,
      ]
    );

    const [created] = await pool.query("SELECT * FROM packages WHERE id = ?", [result.insertId]);
    res.status(201).json({ success: true, message: "Paket berhasil ditambahkan", data: created[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal menambahkan paket", error: err.message });
  }
});

app.put("/api/packages/:id", authenticateToken, upload.single("image"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [existingRows] = await pool.query("SELECT * FROM packages WHERE id = ?", [id]);
    if (existingRows.length === 0) {
      return res.status(404).json({ success: false, message: "Paket tidak ditemukan." });
    }
    const existing = existingRows[0];

    const title = sanitize(req.body.title) || existing.title;
    const category = ["umroh", "haji_khusus"].includes(req.body.category) ? req.body.category : existing.category;
    const subcategory = sanitize(req.body.subcategory) || existing.subcategory;
    const price_quad = req.body.price_quad !== undefined ? Number(req.body.price_quad) : existing.price_quad;
    const price_triple = req.body.price_triple !== undefined ? Number(req.body.price_triple) : existing.price_triple;
    const price_double = req.body.price_double !== undefined ? Number(req.body.price_double) : existing.price_double;
    const currency = req.body.currency === "USD" || req.body.currency === "IDR" ? req.body.currency : existing.currency;
    const duration_days = req.body.duration_days !== undefined ? Number(req.body.duration_days) : existing.duration_days;
    const departure_date = req.body.departure_date || existing.departure_date;
    const airline = sanitize(req.body.airline) || existing.airline;
    const departure_city = sanitize(req.body.departure_city) || existing.departure_city;
    const hotel_makkah = sanitize(req.body.hotel_makkah) || existing.hotel_makkah;
    const hotel_makkah_star = req.body.hotel_makkah_star !== undefined ? Number(req.body.hotel_makkah_star) : existing.hotel_makkah_star;
    const hotel_madinah = sanitize(req.body.hotel_madinah) || existing.hotel_madinah;
    const hotel_madinah_star = req.body.hotel_madinah_star !== undefined ? Number(req.body.hotel_madinah_star) : existing.hotel_madinah_star;
    const total_seats = req.body.total_seats !== undefined ? Number(req.body.total_seats) : existing.total_seats;
    const available_seats = req.body.available_seats !== undefined ? Number(req.body.available_seats) : existing.available_seats;
    const image_url = req.file
      ? `/uploads/${req.file.filename}`
      : req.body.image_url !== undefined
        ? sanitize(req.body.image_url)
        : existing.image_url;
    const badge = req.body.badge !== undefined ? sanitize(req.body.badge) : existing.badge;
    const is_featured =
      req.body.is_featured !== undefined
        ? req.body.is_featured === "1" || req.body.is_featured === true || req.body.is_featured === 1
          ? 1
          : 0
        : existing.is_featured;
    const status = ["active", "full", "draft"].includes(req.body.status) ? req.body.status : existing.status;
    const description = req.body.description !== undefined ? sanitizeHtml(req.body.description) : existing.description;
    const facilities = req.body.facilities !== undefined ? sanitize(req.body.facilities) : existing.facilities;
    const itinerary = req.body.itinerary !== undefined ? sanitize(req.body.itinerary) : existing.itinerary;

    await pool.query(
      `UPDATE packages SET
        title=?, category=?, subcategory=?, price_quad=?, price_triple=?, price_double=?,
        currency=?, duration_days=?, departure_date=?, airline=?, departure_city=?,
        hotel_makkah=?, hotel_makkah_star=?, hotel_madinah=?, hotel_madinah_star=?,
        total_seats=?, available_seats=?, image_url=?, badge=?, is_featured=?, status=?,
        description=?, facilities=?, itinerary=?
       WHERE id=?`,
      [
        title, category, subcategory, price_quad, price_triple, price_double,
        currency, duration_days, departure_date, airline, departure_city,
        hotel_makkah, hotel_makkah_star, hotel_madinah, hotel_madinah_star,
        total_seats, available_seats, image_url, badge, is_featured, status,
        description, facilities, itinerary, id,
      ]
    );

    const [updated] = await pool.query("SELECT * FROM packages WHERE id = ?", [id]);
    res.json({ success: true, message: "Paket berhasil diperbarui", data: updated[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal memperbarui paket", error: err.message });
  }
});

app.delete("/api/packages/:id", authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.query("DELETE FROM packages WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Paket tidak ditemukan." });
    }
    res.json({ success: true, message: "Paket berhasil dihapus." });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal menghapus paket", error: err.message });
  }
});

// ==================== TESTIMONIALS ROUTES ====================
app.get("/api/testimonials", async (req, res) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const search = sanitize(req.query.search || "");
    const active = req.query.active;

    const where = [];
    const params = [];

    if (search) {
      where.push("(jamaah_name LIKE ? OR package_name LIKE ? OR city LIKE ? OR quote LIKE ?)");
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }
    if (active === "1" || active === "true") {
      where.push("is_active = 1");
    }

    const whereClause = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
    const [[countRow]] = await pool.query(`SELECT COUNT(*) AS total FROM testimonials ${whereClause}`, params);
    const [rows] = await pool.query(
      `SELECT * FROM testimonials ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json(formatPaginationResponse(rows, countRow.total, page, limit));
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal memuat testimoni", error: err.message });
  }
});

app.post("/api/testimonials", authenticateToken, async (req, res) => {
  try {
    const jamaah_name = sanitize(req.body.jamaah_name);
    const package_name = sanitize(req.body.package_name);
    const city = sanitize(req.body.city) || "Bandar Lampung";
    const rating = Math.min(5, Math.max(1, Number(req.body.rating) || 5));
    const quote = sanitize(req.body.quote);
    const departure_year = sanitize(req.body.departure_year) || "2026";
    const is_active = req.body.is_active === false || req.body.is_active === 0 ? 0 : 1;

    if (!jamaah_name || !package_name || !quote) {
      return res.status(400).json({ success: false, message: "Nama jamaah, paket, dan testimoni wajib diisi." });
    }

    const [result] = await pool.query(
      "INSERT INTO testimonials (jamaah_name, package_name, city, rating, quote, departure_year, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [jamaah_name, package_name, city, rating, quote, departure_year, is_active]
    );
    const [created] = await pool.query("SELECT * FROM testimonials WHERE id = ?", [result.insertId]);
    res.status(201).json({ success: true, message: "Testimoni berhasil ditambahkan", data: created[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal menambahkan testimoni", error: err.message });
  }
});

app.put("/api/testimonials/:id", authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.query("SELECT * FROM testimonials WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Testimoni tidak ditemukan." });
    }
    const cur = rows[0];
    await pool.query(
      "UPDATE testimonials SET jamaah_name=?, package_name=?, city=?, rating=?, quote=?, departure_year=?, is_active=? WHERE id=?",
      [
        sanitize(req.body.jamaah_name) || cur.jamaah_name,
        sanitize(req.body.package_name) || cur.package_name,
        sanitize(req.body.city) || cur.city,
        req.body.rating !== undefined ? Number(req.body.rating) : cur.rating,
        sanitize(req.body.quote) || cur.quote,
        sanitize(req.body.departure_year) || cur.departure_year,
        req.body.is_active !== undefined ? (req.body.is_active ? 1 : 0) : cur.is_active,
        id,
      ]
    );
    const [updated] = await pool.query("SELECT * FROM testimonials WHERE id = ?", [id]);
    res.json({ success: true, message: "Testimoni berhasil diperbarui", data: updated[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal memperbarui testimoni", error: err.message });
  }
});

app.delete("/api/testimonials/:id", authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.query("DELETE FROM testimonials WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Testimoni tidak ditemukan." });
    }
    res.json({ success: true, message: "Testimoni berhasil dihapus." });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal menghapus testimoni", error: err.message });
  }
});

// ==================== INQUIRIES ROUTES ====================
app.get("/api/inquiries", authenticateToken, async (req, res) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const search = sanitize(req.query.search || "");
    const status = sanitize(req.query.status || "");
    const inquiry_type = sanitize(req.query.inquiry_type || "");

    const where = [];
    const params = [];

    if (search) {
      where.push("(full_name LIKE ? OR phone LIKE ? OR email LIKE ? OR package_title LIKE ? OR message LIKE ?)");
      const like = `%${search}%`;
      params.push(like, like, like, like, like);
    }
    if (status && ["new", "contacted", "closed"].includes(status)) {
      where.push("status = ?");
      params.push(status);
    }
    if (inquiry_type) {
      where.push("inquiry_type = ?");
      params.push(inquiry_type);
    }

    const whereClause = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
    const [[countRow]] = await pool.query(`SELECT COUNT(*) AS total FROM inquiries ${whereClause}`, params);
    const [rows] = await pool.query(
      `SELECT * FROM inquiries ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json(formatPaginationResponse(rows, countRow.total, page, limit));
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal memuat pesan masuk", error: err.message });
  }
});

app.post("/api/inquiries", async (req, res) => {
  try {
    const full_name = sanitize(req.body.full_name);
    const phone = sanitize(req.body.phone);
    const email = sanitize(req.body.email) || null;
    const package_id = req.body.package_id ? Number(req.body.package_id) : null;
    const package_title = sanitize(req.body.package_title) || null;
    const inquiry_type = ["konsultasi", "pendaftaran", "haji_khusus", "kerjasama"].includes(req.body.inquiry_type)
      ? req.body.inquiry_type
      : "konsultasi";
    const pax_count = Math.max(1, Number(req.body.pax_count) || 1);
    const message = sanitize(req.body.message);

    if (!full_name || !phone || !message) {
      return res.status(400).json({
        success: false,
        message: "Nama lengkap, nomor WhatsApp/telepon, dan pesan wajib diisi.",
      });
    }

    const [result] = await pool.query(
      `INSERT INTO inquiries (full_name, phone, email, package_id, package_title, inquiry_type, pax_count, message)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [full_name, phone, email, package_id, package_title, inquiry_type, pax_count, message]
    );

    const [created] = await pool.query("SELECT * FROM inquiries WHERE id = ?", [result.insertId]);
    res.status(201).json({
      success: true,
      message: "Terima kasih! Pesan konsultasi Anda telah kami terima.",
      data: created[0],
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal mengirim pesan", error: err.message });
  }
});

app.put("/api/inquiries/:id", authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const status = ["new", "contacted", "closed"].includes(req.body.status) ? req.body.status : null;
    if (!status) {
      return res.status(400).json({ success: false, message: "Status tidak valid." });
    }
    const [result] = await pool.query("UPDATE inquiries SET status = ? WHERE id = ?", [status, id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Pesan tidak ditemukan." });
    }
    res.json({ success: true, message: "Status pesan berhasil diperbarui." });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal memperbarui status", error: err.message });
  }
});

app.delete("/api/inquiries/:id", authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.query("DELETE FROM inquiries WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Pesan tidak ditemukan." });
    }
    res.json({ success: true, message: "Pesan berhasil dihapus." });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal menghapus pesan", error: err.message });
  }
});

// ==================== GUIDES / PEMBIMBING ROUTES ====================
app.get("/api/guides", async (req, res) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const search = sanitize(req.query.search || "");
    const active = req.query.active;

    const where = [];
    const params = [];

    if (search) {
      where.push("(name LIKE ? OR role_title LIKE ?)");
      const like = `%${search}%`;
      params.push(like, like);
    }
    if (active === "1" || active === "true") {
      where.push("is_active = 1");
    }

    const whereClause = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
    const [[countRow]] = await pool.query(`SELECT COUNT(*) AS total FROM guides ${whereClause}`, params);
    const [rows] = await pool.query(
      `SELECT * FROM guides ${whereClause} ORDER BY id ASC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json(formatPaginationResponse(rows, countRow.total, page, limit));
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal memuat pembimbing", error: err.message });
  }
});

app.post("/api/guides", authenticateToken, upload.single("photo"), async (req, res) => {
  try {
    const name = sanitize(req.body.name);
    const role_title = sanitize(req.body.role_title) || "Pembimbing Ibadah Bersertifikat";
    const photo_url = req.file
      ? `/uploads/${req.file.filename}`
      : sanitize(req.body.photo_url) || "/guides/ustaz-1.jpg";
    const is_active = req.body.is_active === "0" || req.body.is_active === false || req.body.is_active === 0 ? 0 : 1;

    if (!name) {
      return res.status(400).json({ success: false, message: "Nama pembimbing wajib diisi." });
    }

    const [result] = await pool.query(
      "INSERT INTO guides (name, role_title, photo_url, is_active) VALUES (?, ?, ?, ?)",
      [name, role_title, photo_url, is_active]
    );
    const [created] = await pool.query("SELECT * FROM guides WHERE id = ?", [result.insertId]);
    res.status(201).json({ success: true, message: "Pembimbing berhasil ditambahkan", data: created[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal menambahkan pembimbing", error: err.message });
  }
});

app.put("/api/guides/:id", authenticateToken, upload.single("photo"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.query("SELECT * FROM guides WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Pembimbing tidak ditemukan." });
    }
    const cur = rows[0];
    const name = sanitize(req.body.name) || cur.name;
    const role_title = sanitize(req.body.role_title) || cur.role_title;
    const photo_url = req.file
      ? `/uploads/${req.file.filename}`
      : sanitize(req.body.photo_url) || cur.photo_url;
    const is_active =
      req.body.is_active !== undefined
        ? req.body.is_active === "1" || req.body.is_active === true || req.body.is_active === 1
          ? 1
          : 0
        : cur.is_active;

    await pool.query(
      "UPDATE guides SET name=?, role_title=?, photo_url=?, is_active=? WHERE id=?",
      [name, role_title, photo_url, is_active, id]
    );
    const [updated] = await pool.query("SELECT * FROM guides WHERE id = ?", [id]);
    res.json({ success: true, message: "Pembimbing berhasil diperbarui", data: updated[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal memperbarui pembimbing", error: err.message });
  }
});

app.delete("/api/guides/:id", authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.query("DELETE FROM guides WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Pembimbing tidak ditemukan." });
    }
    res.json({ success: true, message: "Pembimbing berhasil dihapus." });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal menghapus pembimbing", error: err.message });
  }
});

// ==================== REASONS / ALASAN MEMILIH ROUTES ====================
app.get("/api/reasons", async (req, res) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const search = sanitize(req.query.search || "");
    const active = req.query.active;

    const where = [];
    const params = [];

    if (search) {
      where.push("(title LIKE ? OR description LIKE ?)");
      const like = `%${search}%`;
      params.push(like, like);
    }
    if (active === "1" || active === "true") {
      where.push("is_active = 1");
    }

    const whereClause = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
    const [[countRow]] = await pool.query(`SELECT COUNT(*) AS total FROM reasons ${whereClause}`, params);
    const [rows] = await pool.query(
      `SELECT * FROM reasons ${whereClause} ORDER BY id ASC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json(formatPaginationResponse(rows, countRow.total, page, limit));
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal memuat alasan memilih", error: err.message });
  }
});

app.post("/api/reasons", authenticateToken, async (req, res) => {
  try {
    const title = sanitize(req.body.title);
    const description = sanitize(req.body.description);
    const icon_name = sanitize(req.body.icon_name) || "ShieldCheck";
    const is_active = req.body.is_active === false || req.body.is_active === 0 ? 0 : 1;

    if (!title || !description) {
      return res.status(400).json({ success: false, message: "Judul dan deskripsi wajib diisi." });
    }

    const [result] = await pool.query(
      "INSERT INTO reasons (title, description, icon_name, is_active) VALUES (?, ?, ?, ?)",
      [title, description, icon_name, is_active]
    );
    const [created] = await pool.query("SELECT * FROM reasons WHERE id = ?", [result.insertId]);
    res.status(201).json({ success: true, message: "Data berhasil ditambahkan", data: created[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal menambahkan data", error: err.message });
  }
});

app.put("/api/reasons/:id", authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.query("SELECT * FROM reasons WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Data tidak ditemukan." });
    }
    const cur = rows[0];
    await pool.query(
      "UPDATE reasons SET title=?, description=?, icon_name=?, is_active=? WHERE id=?",
      [
        sanitize(req.body.title) || cur.title,
        sanitize(req.body.description) || cur.description,
        sanitize(req.body.icon_name) || cur.icon_name,
        req.body.is_active !== undefined ? (req.body.is_active ? 1 : 0) : cur.is_active,
        id,
      ]
    );
    const [updated] = await pool.query("SELECT * FROM reasons WHERE id = ?", [id]);
    res.json({ success: true, message: "Data berhasil diperbarui", data: updated[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal memperbarui data", error: err.message });
  }
});

app.delete("/api/reasons/:id", authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.query("DELETE FROM reasons WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Data tidak ditemukan." });
    }
    res.json({ success: true, message: "Data berhasil dihapus." });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal menghapus data", error: err.message });
  }
});

// ==================== SERVICES / LAYANAN ROUTES ====================
app.get("/api/services", async (req, res) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const search = sanitize(req.query.search || "");
    const active = req.query.active;

    const where = [];
    const params = [];

    if (search) {
      where.push("(title LIKE ? OR subtitle LIKE ?)");
      const like = `%${search}%`;
      params.push(like, like);
    }
    if (active === "1" || active === "true") {
      where.push("is_active = 1");
    }

    const whereClause = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
    const [[countRow]] = await pool.query(`SELECT COUNT(*) AS total FROM services ${whereClause}`, params);
    const [rows] = await pool.query(
      `SELECT * FROM services ${whereClause} ORDER BY id ASC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json(formatPaginationResponse(rows, countRow.total, page, limit));
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal memuat layanan", error: err.message });
  }
});

app.post("/api/services", authenticateToken, upload.single("image"), async (req, res) => {
  try {
    const title = sanitize(req.body.title);
    const subtitle = sanitize(req.body.subtitle) || "";
    const link_url = sanitize(req.body.link_url) || "/paket-umroh";
    const image_url = req.file
      ? `/uploads/${req.file.filename}`
      : sanitize(req.body.image_url) || "/images/hero-kaaba.jpg";
    const is_active = req.body.is_active === "0" || req.body.is_active === false || req.body.is_active === 0 ? 0 : 1;

    if (!title) {
      return res.status(400).json({ success: false, message: "Judul layanan wajib diisi." });
    }

    const [result] = await pool.query(
      "INSERT INTO services (title, subtitle, image_url, link_url, is_active) VALUES (?, ?, ?, ?, ?)",
      [title, subtitle, image_url, link_url, is_active]
    );
    const [created] = await pool.query("SELECT * FROM services WHERE id = ?", [result.insertId]);
    res.status(201).json({ success: true, message: "Layanan berhasil ditambahkan", data: created[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal menambahkan layanan", error: err.message });
  }
});

app.put("/api/services/:id", authenticateToken, upload.single("image"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.query("SELECT * FROM services WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Layanan tidak ditemukan." });
    }
    const cur = rows[0];
    const title = sanitize(req.body.title) || cur.title;
    const subtitle = req.body.subtitle !== undefined ? sanitize(req.body.subtitle) : cur.subtitle;
    const link_url = sanitize(req.body.link_url) || cur.link_url;
    const image_url = req.file
      ? `/uploads/${req.file.filename}`
      : sanitize(req.body.image_url) || cur.image_url;
    const is_active =
      req.body.is_active !== undefined
        ? req.body.is_active === "1" || req.body.is_active === true || req.body.is_active === 1
          ? 1
          : 0
        : cur.is_active;

    await pool.query(
      "UPDATE services SET title=?, subtitle=?, image_url=?, link_url=?, is_active=? WHERE id=?",
      [title, subtitle, image_url, link_url, is_active, id]
    );
    const [updated] = await pool.query("SELECT * FROM services WHERE id = ?", [id]);
    res.json({ success: true, message: "Layanan berhasil diperbarui", data: updated[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal memperbarui layanan", error: err.message });
  }
});

app.delete("/api/services/:id", authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.query("DELETE FROM services WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Layanan tidak ditemukan." });
    }
    res.json({ success: true, message: "Layanan berhasil dihapus." });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal menghapus layanan", error: err.message });
  }
});

// ==================== SITE SETTINGS (SOSMED) ROUTES ====================
app.get("/api/settings", async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT setting_key, setting_value FROM site_settings");
    const settings = {
      instagram_url: "",
      tiktok_url: "",
      facebook_url: "",
      whatsapp_number: "6282185151511",
      phone_display: "0821-8515-1511",
    };
    rows.forEach((row) => {
      settings[row.setting_key] = row.setting_value || "";
    });
    res.json({ success: true, data: settings });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal memuat pengaturan", error: err.message });
  }
});

app.put("/api/settings", authenticateToken, async (req, res) => {
  try {
    const keys = [
      "instagram_url",
      "tiktok_url",
      "facebook_url",
      "whatsapp_number",
      "phone_display",
      "office_address",
      "sharelok_url",
      "maps_embed_url",
      "company_vision",
      "company_missions",
      "haji_hero_title",
      "haji_hero_subtitle",
      "haji_seat_title",
      "haji_seat_subtitle",
      "haji_included",
      "haji_excluded",
      "haji_payment_step1",
      "haji_payment_step2",
    ];
    for (const key of keys) {
      if (req.body[key] !== undefined) {
        const val = sanitize(String(req.body[key] || ""));
        await pool.query(
          "INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?",
          [key, val, val]
        );
      }
    }
    const [rows] = await pool.query("SELECT setting_key, setting_value FROM site_settings");
    const settings = {};
    rows.forEach((row) => {
      settings[row.setting_key] = row.setting_value || "";
    });
    res.json({ success: true, message: "Pengaturan sosial media berhasil disimpan.", data: settings });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal menyimpan pengaturan", error: err.message });
  }
});

// Global Error Handler (including Multer)
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
  }
  res.status(500).json({ success: false, message: err.message || "Terjadi kesalahan pada server" });
});

app.listen(PORT, () => {
  console.log(`DMS Tour & Travel API running on http://localhost:${PORT}`);
  ensureDefaultAdmin();
});
