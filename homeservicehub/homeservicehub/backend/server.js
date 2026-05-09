const express = require('express');
const cors    = require('cors');
const bcrypt  = require('bcrypt');
const jwt     = require('jsonwebtoken');
const db      = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// ── Auth Middleware ───────────────────────────────────────────
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// ── REGISTER ─────────────────────────────────────────────────
app.post('/api/register', async (req, res) => {
  const {
    firstName, lastName, userName, email,
    phoneNumber, payment, password, role,
    locationId, serviceId, aboutMe, radius
  } = req.body;
  try {
    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.execute(
      `INSERT INTO User (FirstName, LastName, UserName, Email, PhoneNumber, Payment, PasswordHash)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [firstName, lastName, userName, email, phoneNumber, payment, hash]
    );
    const userId = result.insertId;
    if (role === 'client') {
      await db.execute(
        `INSERT INTO Client (ClientID, Location) VALUES (?, ?)`,
        [userId, locationId || 1]
      );
    } else if (role === 'provider') {
      await db.execute(
        `INSERT INTO ServiceProvider (ServiceProviderID, ServiceProvided, AboutMe, Rating, Location, Radius)
         VALUES (?, ?, ?, 5, ?, ?)`,
        [userId, serviceId, aboutMe || '', locationId || 1, radius || 20]
      );
    }
    res.json({ message: 'Registered successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── LOGIN ─────────────────────────────────────────────────────
app.post('/api/login', async (req, res) => {
  const { userName, password } = req.body;
  try {
    const [rows] = await db.execute(
      `SELECT * FROM User WHERE UserName = ?`, [userName]
    );
    if (rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
    const user  = rows[0];
    const match = await bcrypt.compare(password, user.PasswordHash);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    const [providerRows] = await db.execute(
      `SELECT * FROM ServiceProvider WHERE ServiceProviderID = ?`, [user.UserID]
    );
    const role  = providerRows.length > 0 ? 'provider' : 'client';
    const token = jwt.sign(
      { userId: user.UserID, userName: user.UserName, role },
      process.env.JWT_SECRET,
      { expiresIn: '4h' }
    );
    res.json({ token, role, firstName: user.FirstName, userId: user.UserID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET SERVICES ──────────────────────────────────────────────
app.get('/api/services', async (req, res) => {
  try {
    const [rows] = await db.execute(`SELECT * FROM Services`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── SEARCH PROVIDERS ──────────────────────────────────────────
app.get('/api/providers', async (req, res) => {
  const { serviceId, city } = req.query;
  try {
    let sql = `
      SELECT sp.ServiceProviderID, u.FirstName, u.LastName,
             sp.AboutMe, sp.Rating, sp.Radius,
             l.City, l.ZipCode, s.ServiceDescription
      FROM ServiceProvider sp
      JOIN User u     ON sp.ServiceProviderID = u.UserID
      JOIN Location l ON sp.Location = l.LocationID
      JOIN Services s ON sp.ServiceProvided = s.ServiceID
      WHERE 1=1`;
    const params = [];
    if (serviceId) { sql += ` AND sp.ServiceProvided = ?`; params.push(serviceId); }
    if (city)      { sql += ` AND l.City = ?`;             params.push(city); }
    const [rows] = await db.execute(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── SUBMIT SERVICE REQUEST ────────────────────────────────────
app.post('/api/request', authMiddleware, async (req, res) => {
  const { serviceId, whenDate, description } = req.body;
  const { userId } = req.user;
  try {
    const [clientRows] = await db.execute(
      `SELECT ClientID FROM Client WHERE ClientID = ?`, [userId]
    );
    if (clientRows.length === 0)
      return res.status(403).json({ error: 'Not a client account' });
    const [result] = await db.execute(
      `INSERT INTO ServiceRequest (ClientID, ServiceID, When_Date, Description)
       VALUES (?, ?, ?, ?)`,
      [userId, serviceId, whenDate, description]
    );
    res.json({ message: 'Request submitted', requestId: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET CLIENT REQUESTS ───────────────────────────────────────
app.get('/api/my-requests', authMiddleware, async (req, res) => {
  const { userId } = req.user;
  try {
    const [rows] = await db.execute(`
      SELECT sr.RequestID, s.ServiceDescription, sr.When_Date, sr.Description,
             CASE WHEN b.RequestID IS NOT NULL THEN 'Booked' ELSE 'Pending' END AS Status,
             u.FirstName AS ProviderFirstName, u.LastName AS ProviderLastName
      FROM ServiceRequest sr
      JOIN Services s    ON sr.ServiceID = s.ServiceID
      LEFT JOIN Booking b ON sr.RequestID = b.RequestID
      LEFT JOIN ServiceProvider sp ON b.ServiceProviderID = sp.ServiceProviderID
      LEFT JOIN User u ON sp.ServiceProviderID = u.UserID
      WHERE sr.ClientID = ?
      ORDER BY sr.When_Date DESC`, [userId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET OPEN REQUESTS FOR PROVIDER ────────────────────────────
app.get('/api/open-requests', authMiddleware, async (req, res) => {
  const { userId } = req.user;
  try {
    const [provRows] = await db.execute(
      `SELECT ServiceProvided FROM ServiceProvider WHERE ServiceProviderID = ?`, [userId]
    );
    if (provRows.length === 0)
      return res.status(403).json({ error: 'Not a provider account' });
    const serviceId = provRows[0].ServiceProvided;
    const [rows] = await db.execute(`
      SELECT sr.RequestID, sr.When_Date, sr.Description,
             u.FirstName, u.LastName, s.ServiceDescription
      FROM ServiceRequest sr
      JOIN Client c   ON sr.ClientID = c.ClientID
      JOIN User u     ON c.ClientID = u.UserID
      JOIN Services s ON sr.ServiceID = s.ServiceID
      LEFT JOIN Booking b ON sr.RequestID = b.RequestID
      WHERE b.RequestID IS NULL AND sr.ServiceID = ?
      ORDER BY sr.When_Date ASC`, [serviceId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── ACCEPT BOOKING ────────────────────────────────────────────
app.post('/api/booking', authMiddleware, async (req, res) => {
  const { requestId, whenDate } = req.body;
  const { userId } = req.user;
  try {
    await db.execute(
      `INSERT INTO Booking (RequestID, ServiceProviderID, When_Date) VALUES (?, ?, ?)`,
      [requestId, userId, whenDate]
    );
    res.json({ message: 'Booking confirmed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE BOOKING ────────────────────────────────────────────
app.delete('/api/booking/:requestId', authMiddleware, async (req, res) => {
  const { requestId } = req.params;
  const { userId }    = req.user;
  try {
    await db.execute(
      `DELETE FROM Booking WHERE RequestID = ? AND ServiceProviderID = ?`,
      [requestId, userId]
    );
    res.json({ message: 'Booking cancelled' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── SUBMIT REVIEW ─────────────────────────────────────────────
app.post('/api/review', authMiddleware, async (req, res) => {
  const { serviceId, whenDate, rating, comment } = req.body;
  try {
    await db.execute(
      `INSERT INTO ServiceHistory (ServiceID, When_Date, Rating, Comment) VALUES (?, ?, ?, ?)`,
      [serviceId, whenDate, rating, comment]
    );
    res.json({ message: 'Review submitted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET SERVICE HISTORY ───────────────────────────────────────
app.get('/api/history', authMiddleware, async (req, res) => {
  const { userId } = req.user;
  try {
    const [rows] = await db.execute(`
      SELECT sh.ServiceDoneID, s.ServiceDescription, sh.When_Date, sh.Rating, sh.Comment
      FROM Client c
      JOIN ServiceHistory sh ON c.ServiceHistory = sh.ServiceDoneID
      JOIN Services s        ON sh.ServiceID = s.ServiceID
      WHERE c.ClientID = ?`, [userId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── UPDATE PROVIDER RATING ────────────────────────────────────
app.put('/api/provider/rating', authMiddleware, async (req, res) => {
  const { providerId, rating } = req.body;
  try {
    await db.execute(
      `UPDATE ServiceProvider SET Rating = ? WHERE ServiceProviderID = ?`,
      [rating, providerId]
    );
    res.json({ message: 'Rating updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`HomeServiceHub backend running on port ${PORT}`));
