const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken'); // Added JWT
const { z } = require('zod'); // Added Zod

const app = express();
const PORT = 3000;
const SECRET_KEY = 'super-secret-key-change-this-in-prod'; // JWT Secret

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('.')); // Serve static files from root
app.use('/uploads', express.static('uploads')); // Serve uploaded images

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Multer Storage for Image Uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Database Setup
const dbPath = path.join(__dirname, 'powertools.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error(err.message);
    console.log('Connected to the SQLite database.');
});

// Initialize Tables and Default Data
db.serialize(() => {
    // Brands Table
    db.run(`CREATE TABLE IF NOT EXISTS brands (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        logo TEXT,
        website TEXT
    )`);

    // Products Table
    db.run(`CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        brandId INTEGER,
        image TEXT,
        images_json TEXT,
        price TEXT,
        description TEXT,
        featured INTEGER
    )`);

    // Partners Table
    db.run(`CREATE TABLE IF NOT EXISTS partners (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        logo TEXT
    )`);

    // Slides Table
    db.run(`CREATE TABLE IF NOT EXISTS slides (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        image TEXT,
        title TEXT,
        subtitle TEXT,
        disabled INTEGER DEFAULT 0
    )`);

    // Services Table
    db.run(`CREATE TABLE IF NOT EXISTS services (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        image TEXT,
        description TEXT
    )`);

    // Company Info Table (Single Row)
    db.run(`CREATE TABLE IF NOT EXISTS company_info (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        name TEXT,
        logo TEXT,
        favicon TEXT,
        description TEXT,
        address TEXT,
        email TEXT,
        phone TEXT,
        mapUrl TEXT,
        social_json TEXT
    )`);

    // Settings Table (Single Row for JSON blobs)
    db.run(`CREATE TABLE IF NOT EXISTS settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        sectionVisibility TEXT,
        footerData TEXT
    )`);

    // Admin Auth Table
    db.run(`CREATE TABLE IF NOT EXISTS admin_auth (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT
    )`);

    // Pages Content Table (Privacy, Terms, Who We Are, etc.)
    db.run(`CREATE TABLE IF NOT EXISTS pages (
        key TEXT PRIMARY KEY,
        title TEXT,
        content TEXT
    )`);

    // Seed Data Check
    db.get("SELECT count(*) as count FROM brands", (err, row) => {
        if (row.count === 0) seedDatabase();
    });

    // Seed Admin Check
    db.get("SELECT count(*) as count FROM admin_auth", (err, row) => {
        if (row.count === 0) {
            // Default Admin: admin / admin123
            db.run("INSERT INTO admin_auth (username, password) VALUES (?, ?)", ['admin', 'admin123']);
        }
    });

    // Seed Pages Check
    db.get("SELECT count(*) as count FROM pages", (err, row) => {
        if (row.count === 0) {
            db.run("INSERT INTO pages (key, title, content) VALUES (?, ?, ?)", ['privacy-policy', 'Privacy Policy', 'Enter your privacy policy here...']);
            db.run("INSERT INTO pages (key, title, content) VALUES (?, ?, ?)", ['terms-of-service', 'Terms of Service', 'Enter your terms of service here...']);
            db.run("INSERT INTO pages (key, title, content) VALUES (?, ?, ?)", ['who-we-are', 'Who We Are', 'Enter your Who We Are content here...']);
        }
    });

    // Migration: Add favicon if not exists
    db.run("ALTER TABLE company_info ADD COLUMN favicon TEXT", (err) => {
        // Ignore error if column exists
    });
});

function seedDatabase() {
    console.log("Seeding database...");

    // Brands
    const brands = [
        ["DrillMaster", "/images/logo_drillmaster.png", "https://example.com"],
        ["PowerPro", "/images/logo_powerpro.png", "https://example.com"],
        ["BuildTech", "/images/logo_buildtech.png", "https://example.com"],
        ["HammerForce", "/images/logo_hammerforce.png", "https://example.com"],
        ["SawKing", "/images/logo_sawking.png", "https://example.com"],
        ["ToolX", "/images/logo_toolx.png", "https://example.com"]
    ];
    const stmtBrand = db.prepare("INSERT INTO brands (name, logo, website) VALUES (?, ?, ?)");
    brands.forEach(b => stmtBrand.run(b));
    stmtBrand.finalize();

    // Products
    const products = [
        ["Cordless Drill 20V", 1, "/images/product_drill.png", "[\"/images/product_drill.png\"]", "$89.99", "High performance cordless drill with long battery life.", 1],
        ["Angle Grinder", 2, "/images/product_grinder.png", "[\"/images/product_grinder.png\"]", "$59.99", "Heavy duty angle grinder for metal and stone working.", 1],
        ["Circular Saw", 3, "/images/product_saw.png", "[\"/images/product_saw.png\"]", "$129.99", "Precision circular saw for wood cutting.", 0],
        ["Impact Driver", 1, "/images/product_driver.png", "[\"/images/product_driver.png\"]", "$99.99", "Compact impact driver for tight spaces.", 1],
        ["Jigsaw", 5, "/images/product_jigsaw.png", "[\"/images/product_jigsaw.png\"]", "$69.99", "Variable speed jigsaw for versatile cutting.", 1]
    ];
    const stmtProd = db.prepare("INSERT INTO products (name, brandId, image, images_json, price, description, featured) VALUES (?, ?, ?, ?, ?, ?, ?)");
    products.forEach(p => stmtProd.run(p));
    stmtProd.finalize();

    // Partners
    const partners = [
        ["Construction Co", "/images/partner_construction.png"],
        ["Home Fixers", "/images/partner_homefixers.png"],
        ["Build It All", "/images/partner_builditall.png"]
    ];
    const stmtPartner = db.prepare("INSERT INTO partners (name, logo) VALUES (?, ?)");
    partners.forEach(p => stmtPartner.run(p));
    stmtPartner.finalize();

    // Slides
    const slides = [
        ["/images/hero1.png", "Unleash the Power", "Premium tools for professional results"],
        ["/images/hero2.png", "Built To Last", "Durability you can trust on any job site"],
        ["/images/hero3.png", "Precision Engineering", "Accuracy in every cut and drill"]
    ];
    const stmtSlide = db.prepare("INSERT INTO slides (image, title, subtitle) VALUES (?, ?, ?)");
    slides.forEach(s => stmtSlide.run(s));
    stmtSlide.finalize();

    // Company Info
    db.run(`INSERT OR IGNORE INTO company_info (id, name, description, address, email, phone, social_json) VALUES (1, 
        'PowerTools Inc.', 
        'PowerTools Inc. is a leading provider of high-quality power tools for professionals and DIY enthusiasts. We partner with top brands to bring you the best equipment for your projects.',
        'Triprayar, Kerala, India',
        'contact@powertools.com',
        '+1 (555) 123-4567',
        '{"facebook":"","instagram":"","twitter":"","linkedin":"","whatsapp":""}'
    )`);

    // Settings
    db.run(`INSERT OR IGNORE INTO settings (id, sectionVisibility, footerData) VALUES (1, 
        '{"hero":true,"about":true,"brands":true,"products":true,"partners":true,"contact":true}',
        '{"aboutText":"PowerTools is your trusted partner for high-quality tools and equipment."}'
    )`);
}

// --- Middleware: Authentication ---
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        console.log("Auth Failed: No token provided");
        return res.sendStatus(401); // Unauthorized
    }

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) {
            console.log("Auth Failed: Verification error:", err.message);
            return res.sendStatus(403); // Forbidden
        }
        req.user = user;
        next();
    });
}

// --- Validation Schemas (Zod) ---
const brandSchema = z.object({
    name: z.string().min(1, "Name is required"),
    logo: z.string().optional(),
    website: z.string().url().optional().or(z.literal(''))
});

const productSchema = z.object({
    name: z.string().min(1, "Name is required"),
    brandId: z.coerce.number().int().positive(),
    price: z.string().min(1, "Price is required"),
    image: z.string().optional(),
    images: z.array(z.string()).optional(),
    description: z.string().optional(),
    featured: z.boolean().optional()
});

const partnerSchema = z.object({
    name: z.string().min(1, "Name is required"),
    logo: z.string().optional()
});

const slideSchema = z.object({
    title: z.string().optional(),
    subtitle: z.string().optional(),
    image: z.string().min(1, "Image is required")
});

const serviceSchema = z.object({
    name: z.string().min(1),
    image: z.string().optional(),
    description: z.string().optional()
});


// --- API Endpoints ---

// Init (Get All Data) - PUBLIC
app.get('/api/init', async (req, res) => {
    try {
        const brands = await query("SELECT * FROM brands");
        const products = await query("SELECT * FROM products");
        const partners = await query("SELECT * FROM partners");
        const slides = await query("SELECT * FROM slides");
        const services = await query("SELECT * FROM services");
        const companyInfo = await query("SELECT * FROM company_info WHERE id = 1");
        const settings = await query("SELECT * FROM settings WHERE id = 1");

        // Parse JSON fields
        products.forEach(p => {
            try { p.images = JSON.parse(p.images_json); } catch (e) { p.images = []; }
            p.featured = !!p.featured;
        });

        const company = companyInfo[0] || {};
        try { company.social = JSON.parse(company.social_json); } catch (e) { company.social = {}; }

        const sett = settings[0] || {};
        try { sett.sectionVisibility = JSON.parse(sett.sectionVisibility); } catch (e) { sett.sectionVisibility = {}; }
        try { sett.footerData = JSON.parse(sett.footerData); } catch (e) { sett.footerData = {}; }

        res.json({
            brands,
            products,
            partners,
            heroSlides: slides,
            services,
            companyInfo: company,
            sectionVisibility: sett.sectionVisibility,
            footerData: sett.footerData
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Image Upload - PROTECTED (Technically, but difficult to enforce without auth header from file upload form easily in frontend. 
// For now, we will protect it. Ensure frontend sends header.)
app.post('/api/upload', authenticateToken, upload.single('image'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    res.json({ url: `/uploads/${req.file.filename}` });
});

// Generic CRUD Handlers Helpers
function query(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}
function run(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) reject(err);
            else resolve(this);
        });
    });
}

// Brands - PROTECTED
app.post('/api/brands', authenticateToken, async (req, res) => {
    try {
        const data = brandSchema.parse(req.body);
        const result = await run("INSERT INTO brands (name, logo, website) VALUES (?, ?, ?)", [data.name, data.logo, data.website]);
        res.json({ id: result.lastID, ...data });
    } catch (e) {
        if (e instanceof z.ZodError) res.status(400).json({ error: e.errors });
        else res.status(500).json({ error: e.message });
    }
});
app.put('/api/brands/:id', authenticateToken, async (req, res) => {
    try {
        const data = brandSchema.parse(req.body);
        await run("UPDATE brands SET name=?, logo=?, website=? WHERE id=?", [data.name, data.logo, data.website, req.params.id]);
        res.json({ success: true });
    } catch (e) {
        if (e instanceof z.ZodError) res.status(400).json({ error: e.errors });
        else res.status(500).json({ error: e.message });
    }
});
app.delete('/api/brands/:id', authenticateToken, async (req, res) => {
    try {
        await run("DELETE FROM brands WHERE id=?", [req.params.id]);
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Products - PROTECTED
app.post('/api/products', authenticateToken, async (req, res) => {
    try {
        const data = productSchema.parse(req.body);
        const images_json = JSON.stringify(data.images || []);
        const result = await run("INSERT INTO products (name, brandId, image, images_json, price, description, featured) VALUES (?, ?, ?, ?, ?, ?, ?)",
            [data.name, data.brandId, data.image, images_json, data.price, data.description, data.featured ? 1 : 0]);
        res.json({ id: result.lastID });
    } catch (e) {
        if (e instanceof z.ZodError) res.status(400).json({ error: e.errors });
        else res.status(500).json({ error: e.message });
    }
});
app.put('/api/products/:id', authenticateToken, async (req, res) => {
    try {
        const data = productSchema.parse(req.body);
        const images_json = JSON.stringify(data.images || []);
        await run("UPDATE products SET name=?, brandId=?, image=?, images_json=?, price=?, description=?, featured=? WHERE id=?",
            [data.name, data.brandId, data.image, images_json, data.price, data.description, data.featured ? 1 : 0, req.params.id]);
        res.json({ success: true });
    } catch (e) {
        if (e instanceof z.ZodError) res.status(400).json({ error: e.errors });
        else res.status(500).json({ error: e.message });
    }
});
app.delete('/api/products/:id', authenticateToken, async (req, res) => {
    try {
        await run("DELETE FROM products WHERE id=?", [req.params.id]);
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Partners - PROTECTED
app.post('/api/partners', authenticateToken, async (req, res) => {
    try {
        const data = partnerSchema.parse(req.body);
        const result = await run("INSERT INTO partners (name, logo) VALUES (?, ?)", [data.name, data.logo]);
        res.json({ id: result.lastID });
    } catch (e) {
        if (e instanceof z.ZodError) res.status(400).json({ error: e.errors });
        else res.status(500).json({ error: e.message });
    }
});
app.put('/api/partners/:id', authenticateToken, async (req, res) => {
    try {
        const data = partnerSchema.parse(req.body);
        await run("UPDATE partners SET name=?, logo=? WHERE id=?", [data.name, data.logo, req.params.id]);
        res.json({ success: true });
    } catch (e) {
        if (e instanceof z.ZodError) res.status(400).json({ error: e.errors });
        else res.status(500).json({ error: e.message });
    }
});
app.delete('/api/partners/:id', authenticateToken, async (req, res) => {
    try {
        await run("DELETE FROM partners WHERE id=?", [req.params.id]);
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Slides - PROTECTED
app.post('/api/slides', authenticateToken, async (req, res) => {
    try {
        const data = slideSchema.parse(req.body);
        const result = await run("INSERT INTO slides (title, subtitle, image) VALUES (?, ?, ?)", [data.title, data.subtitle, data.image]);
        res.json({ id: result.lastID });
    } catch (e) {
        if (e instanceof z.ZodError) res.status(400).json({ error: e.errors });
        else res.status(500).json({ error: e.message });
    }
});
app.put('/api/slides/:id', authenticateToken, async (req, res) => {
    try {
        const data = slideSchema.parse(req.body);
        await run("UPDATE slides SET title=?, subtitle=?, image=? WHERE id=?", [data.title, data.subtitle, data.image, req.params.id]);
        res.json({ success: true });
    } catch (e) {
        if (e instanceof z.ZodError) res.status(400).json({ error: e.errors });
        else res.status(500).json({ error: e.message });
    }
});
app.delete('/api/slides/:id', authenticateToken, async (req, res) => {
    try {
        await run("DELETE FROM slides WHERE id=?", [req.params.id]);
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});


// Services - PROTECTED WRITE
app.get('/api/services', async (req, res) => {
    try {
        const rows = await query("SELECT * FROM services");
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/services', authenticateToken, async (req, res) => {
    try {
        const data = serviceSchema.parse(req.body);
        const result = await run("INSERT INTO services (name, image, description) VALUES (?, ?, ?)", [data.name, data.image, data.description]);
        res.json({ id: result.lastID });
    } catch (e) {
        if (e instanceof z.ZodError) res.status(400).json({ error: e.errors });
        else res.status(500).json({ error: e.message });
    }
});
app.put('/api/services/:id', authenticateToken, async (req, res) => {
    try {
        const data = serviceSchema.parse(req.body);
        await run("UPDATE services SET name=?, image=?, description=? WHERE id=?", [data.name, data.image, data.description, req.params.id]);
        res.json({ success: true });
    } catch (e) {
        if (e instanceof z.ZodError) res.status(400).json({ error: e.errors });
        else res.status(500).json({ error: e.message });
    }
});
app.delete('/api/services/:id', authenticateToken, async (req, res) => {
    try {
        await run("DELETE FROM services WHERE id=?", [req.params.id]);
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Company Info - PROTECTED
app.post('/api/company', authenticateToken, async (req, res) => {
    const { name, logo, favicon, description, address, email, phone, mapUrl, social } = req.body;
    const social_json = JSON.stringify(social || {});
    // Validation ignored for simplicity on single row, but could add schema
    try {
        await run(`UPDATE company_info SET name=?, logo=?, favicon=?, description=?, address=?, email=?, phone=?, mapUrl=?, social_json=? WHERE id=1`,
            [name, logo, favicon, description, address, email, phone, mapUrl, social_json]);
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Settings - PROTECTED
app.post('/api/settings', authenticateToken, async (req, res) => {
    const { sectionVisibility, footerData } = req.body;
    // We update partially if passed, handling nulls carefully
    try {
        const current = await query("SELECT * FROM settings WHERE id=1");
        const row = current[0];

        const newVis = sectionVisibility ? JSON.stringify(sectionVisibility) : row.sectionVisibility;
        const newFooter = footerData ? JSON.stringify(footerData) : row.footerData;

        await run("UPDATE settings SET sectionVisibility=?, footerData=? WHERE id=1", [newVis, newFooter]);
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- Auth & Admin API ---

app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const admin = await query("SELECT * FROM admin_auth WHERE username = ? AND password = ?", [username, password]);
        if (admin && admin.length > 0) {
            // Generate JWT
            const token = jwt.sign({ username: admin[0].username, id: admin[0].id }, SECRET_KEY, { expiresIn: '12h' });
            res.json({ success: true, token: token });
        } else {
            res.status(401).json({ error: 'Invalid credentials' });
        }
    } catch (e) {
        console.error('Login Error:', e);
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/admin/change-password', authenticateToken, async (req, res) => {
    const { username, newPassword } = req.body;
    // In real app, verify old password too or current session
    try {
        await run("UPDATE admin_auth SET password = ? WHERE username = ?", [newPassword, username]);
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- Pages Content API ---

app.get('/api/pages/:key', async (req, res) => {
    try {
        const rows = await query("SELECT * FROM pages WHERE key = ?", [req.params.key]);
        if (rows.length > 0) res.json(rows[0]);
        else res.status(404).json({ error: 'Page not found' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/pages', authenticateToken, async (req, res) => {
    const { key, title, content } = req.body;
    try {
        await run("INSERT OR REPLACE INTO pages (key, title, content) VALUES (?, ?, ?)", [key, title, content]);
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});


app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

