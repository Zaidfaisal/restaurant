const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, './')));

// Database Setup
const db = new sqlite3.Database('orders.db', (err) => {
    if (err) console.error(err.message);
    console.log('Connected to orders database.');
});

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT,
        customer_phone TEXT,
        customer_address TEXT,
        items TEXT,
        total REAL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
});

// API Endpoints
app.post('/api/orders', (req, res) => {
    const { customer, items, total } = req.body;
    const itemsJson = JSON.stringify(items);

    const query = `INSERT INTO orders (customer_name, customer_phone, customer_address, items, total) VALUES (?, ?, ?, ?, ?)`;
    db.run(query, [customer.name, customer.phone, customer.address, itemsJson, total], function (err) {
        if (err) {
            console.error(err.message);
            return res.status(500).json({ error: 'Failed to save order' });
        }
        res.status(201).json({ id: this.lastID, message: 'Order placed successfully' });
    });
});

app.get('/api/orders', (req, res) => {
    db.all(`SELECT * FROM orders ORDER BY timestamp DESC`, [], (err, rows) => {
        if (err) {
            console.error(err.message);
            return res.status(500).json({ error: 'Failed to fetch orders' });
        }
        res.json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
