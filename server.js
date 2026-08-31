const express = require('express');
const session = require('express-session');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;
const dbPath = path.join(__dirname, 'ganesh.db');
const uploadDir = path.join(__dirname, 'uploads');
const db = new sqlite3.Database(dbPath);
const ADMIN_EMAIL = 'muni477@gmail.com';
const ADMIN_PASSWORD = 'GaneshUtsav2026';

fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9_.-]/g, '');
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}-${safeName}`);
  }
});

const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
      return;
    }
    cb(new Error('Only image files are allowed.'));
  }
});

app.use(express.json());
app.use('/uploads', express.static(uploadDir));

// Bypass Localtunnel browser warning - add headers for direct access
app.use((req, res, next) => {
  res.header('X-Frame-Options', 'SAMEORIGIN');
  res.header('Access-Control-Allow-Origin', '*');
  next();
});

app.use(express.static(__dirname));
app.use(
  session({
    secret: 'sd-colony-ganesh-utsav-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 60 * 60 * 1000
    }
  })
);

const defaultDonors = [
  { name: 'Ramesh Rao', flatNumber: 'A-101', category: 'General Donation', amount: 50000, purpose: 'Festival Stage & Decorations' },
  { name: 'Sushma Devi', flatNumber: 'B-204', category: 'General Donation', amount: 12000, purpose: 'Community Food & Prasad' },
  { name: 'Venkatesh Reddy', flatNumber: 'C-310', category: 'General Donation', amount: 8000, purpose: 'Aarti and Lighting Support' },
  { name: 'Anjali & Family', flatNumber: 'D-115', category: 'General Donation', amount: 2500, purpose: 'Volunteer Support & Festival Kits' }
];

const defaultCommittee = [
  { name: 'M Pandu Ranga Reddy', role: 'President', phone: '+91 98765 43210' },
  { name: 'P Naveen Kumar', role: 'Vice President', phone: '+91 99887 66554' },
  { name: 'M Munishwar Reddy', role: 'Secretary', phone: '+91 97000 11223' },
  { name: 'M Venkatesh', role: 'Treasurer', phone: '+91 95000 77889' },
  { name: 'V Eshwar', role: 'Joint Secretary', phone: '+91 98888 33445' },
  { name: 'T Vijay', role: 'Joint Secretary', phone: '+91 98480 12345' },
  { name: 'B Rajashekhar Reddy', role: 'Joint Secretary', phone: '+91 98123 45678' }
];

const defaultExpenses = [
  { item: 'Decorations', amount: 25000 },
  { item: 'Prasad & Food', amount: 18000 },
  { item: 'Lighting', amount: 12000 }
];

const defaultEvents = [
  { name: 'Ganesh Sthapana', date: '2026-09-14', time: '06:00', location: 'Community Hall' },
  { name: 'Cultural Evening', date: '2026-09-15', time: '18:30', location: 'Main Stage' },
  { name: 'Visarjan', date: '2026-09-17', time: '17:00', location: 'Temple Road' }
];

const defaultGallery = [
  { url: 'https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?auto=format&fit=crop&w=900&q=80' },
  { url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80' },
  { url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80' }
];

const defaultRegistrations = [
  { name: 'Ravi Kumar', phone: '9988776655', email: 'ravi@example.com', address: 'SD Colony', familyMembers: '4', event: 'Ganesh Sthapana' },
  { name: 'Bhavya Reddy', phone: '9900112233', email: 'bhavya@example.com', address: 'Nagar', familyMembers: '3', event: 'Cultural Night' },
  { name: 'Vasanth Rao', phone: '9876543210', email: 'vasanth@example.com', address: 'Market Road', familyMembers: '5', event: 'Community Lunch' }
];

const ensureColumn = (tableName, columnName, columnDefinition, callback) => {
  db.all(`PRAGMA table_info(${tableName})`, (err, columns) => {
    if (err) {
      if (callback) callback(err);
      return;
    }

    const hasColumn = Array.isArray(columns) && columns.some((column) => column.name === columnName);
    if (!hasColumn) {
      db.run(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDefinition}`, callback || (() => {}));
      return;
    }

    if (callback) callback(null);
  });
};

const initDb = () => {
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS donors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      flatNumber TEXT NOT NULL,
      category TEXT DEFAULT 'General Donation',
      amount INTEGER NOT NULL,
      purpose TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS committee (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      phone TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT,
      email TEXT,
      address TEXT,
      familyMembers TEXT,
      event TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item TEXT NOT NULL,
      amount INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      location TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS gallery (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      url TEXT NOT NULL,
      fileName TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    ensureColumn('gallery', 'fileName', 'TEXT');
    ensureColumn('donors', 'flatNumber', 'TEXT DEFAULT "N/A"');
    ensureColumn('donors', 'category', 'TEXT DEFAULT "General Donation"');

    db.get('SELECT COUNT(*) AS count FROM donors', (err, row) => {
      if (err) return;
      if (row.count === 0) {
        db.prepare('INSERT INTO donors (name, flatNumber, category, amount, purpose) VALUES (?, ?, ?, ?, ?)').run(defaultDonors[0].name, defaultDonors[0].flatNumber, defaultDonors[0].category, defaultDonors[0].amount, defaultDonors[0].purpose);
        db.prepare('INSERT INTO donors (name, flatNumber, category, amount, purpose) VALUES (?, ?, ?, ?, ?)').run(defaultDonors[1].name, defaultDonors[1].flatNumber, defaultDonors[1].category, defaultDonors[1].amount, defaultDonors[1].purpose);
        db.prepare('INSERT INTO donors (name, flatNumber, category, amount, purpose) VALUES (?, ?, ?, ?, ?)').run(defaultDonors[2].name, defaultDonors[2].flatNumber, defaultDonors[2].category, defaultDonors[2].amount, defaultDonors[2].purpose);
        db.prepare('INSERT INTO donors (name, flatNumber, category, amount, purpose) VALUES (?, ?, ?, ?, ?)').run(defaultDonors[3].name, defaultDonors[3].flatNumber, defaultDonors[3].category, defaultDonors[3].amount, defaultDonors[3].purpose);
      } else {
        db.run("UPDATE donors SET flatNumber = COALESCE(flatNumber, 'N/A') WHERE flatNumber IS NULL OR trim(flatNumber) = ''");
        db.run("UPDATE donors SET category = COALESCE(category, 'General Donation') WHERE category IS NULL OR trim(category) = ''");
      }
    });

    db.get('SELECT COUNT(*) AS count FROM committee', (err, row) => {
      if (err) return;

      if (row.count === 0) {
        const stmt = db.prepare('INSERT INTO committee (name, role, phone) VALUES (?, ?, ?)');
        defaultCommittee.forEach((member) => stmt.run(member.name, member.role, member.phone || 'N/A'));
        stmt.finalize();
      }
    });

    db.get('SELECT COUNT(*) AS count FROM registrations', (err, row) => {
      if (err) return;
      if (row.count === 0) {
        defaultRegistrations.forEach((record) => {
          db.prepare('INSERT INTO registrations (name, phone, email, address, familyMembers, event) VALUES (?, ?, ?, ?, ?, ?)')
            .run(record.name, record.phone, record.email, record.address, record.familyMembers, record.event);
        });
      }
    });

    db.get('SELECT COUNT(*) AS count FROM expenses', (err, row) => {
      if (err) return;
      if (row.count === 0) {
        defaultExpenses.forEach((expense) => {
          db.prepare('INSERT INTO expenses (item, amount) VALUES (?, ?)').run(expense.item, expense.amount);
        });
      }
    });

    db.get('SELECT COUNT(*) AS count FROM events', (err, row) => {
      if (err) return;
      if (row.count === 0) {
        defaultEvents.forEach((event) => {
          db.prepare('INSERT INTO events (name, date, time, location) VALUES (?, ?, ?, ?)')
            .run(event.name, event.date, event.time, event.location);
        });
      }
    });

    db.get('SELECT COUNT(*) AS count FROM gallery', (err, row) => {
      if (err) return;
      if (row.count === 0) {
        defaultGallery.forEach((item) => {
          db.prepare('INSERT INTO gallery (url) VALUES (?)').run(item.url);
        });
      }
    });
  });
};

const fetchData = (callback) => {
  db.all('SELECT * FROM donors ORDER BY flatNumber COLLATE NOCASE ASC', (donorErr, donors) => {
    if (donorErr) return callback(donorErr);
    db.all('SELECT * FROM committee ORDER BY id DESC', (committeeErr, committee) => {
      if (committeeErr) return callback(committeeErr);
      db.all('SELECT * FROM registrations ORDER BY id DESC', (registrationsErr, registrations) => {
        if (registrationsErr) return callback(registrationsErr);
        db.all('SELECT * FROM expenses ORDER BY id DESC', (expensesErr, expenses) => {
          if (expensesErr) return callback(expensesErr);
          db.all('SELECT * FROM events ORDER BY id DESC', (eventsErr, events) => {
            if (eventsErr) return callback(eventsErr);
            db.all('SELECT * FROM gallery ORDER BY id DESC', (galleryErr, gallery) => {
              if (galleryErr) return callback(galleryErr);
              callback(null, { donors, committee, registrations, expenses, events, gallery });
            });
          });
        });
      });
    });
  });
};

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/session', (req, res) => {
  res.json({
    admin: !!req.session.isAdmin,
    email: req.session.adminEmail || null
  });
});

app.post('/api/login', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '').trim();

  if (email === ADMIN_EMAIL.toLowerCase() && password === ADMIN_PASSWORD) {
    req.session.isAdmin = true;
    req.session.adminEmail = email;
    return res.json({ success: true, message: 'Admin login successful.' });
  }

  return res.status(401).json({ success: false, message: 'Invalid email or password.' });
});

app.post('/api/logout', (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({ message: 'Unable to logout.' });
    }
    res.json({ success: true, message: 'Logged out successfully.' });
  });
});

app.get('/api/data', (_req, res) => {
  fetchData((err, data) => {
    if (err) {
      return res.status(500).json({ message: 'Unable to load data', error: err.message });
    }
    res.json(data);
  });
});

app.post('/api/donors', (req, res) => {
  const { name, flatNumber, amount, purpose } = req.body || {};

  if (!name || !flatNumber || !purpose || Number(amount) <= 0) {
    return res.status(400).json({ message: 'Please provide a valid donor name, flat number, purpose, and amount.' });
  }

  db.run(
    'INSERT INTO donors (name, flatNumber, category, amount, purpose) VALUES (?, ?, ?, ?, ?)',
    [String(name).trim(), String(flatNumber).trim(), 'General Donation', Number(amount), String(purpose).trim()],
    function insertDonor(err) {
      if (err) {
        return res.status(500).json({ message: 'Unable to add donor.', error: err.message });
      }
      fetchData((fetchErr, data) => {
        if (fetchErr) {
          return res.status(500).json({ message: 'Donor added, but unable to reload data.', error: fetchErr.message });
        }
        res.status(201).json({ message: 'Donor added successfully.', donor: { id: this.lastID }, data });
      });
    }
  );
});

app.delete('/api/donors/:id', (req, res) => {
  db.run('DELETE FROM donors WHERE id = ?', [req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ message: 'Unable to delete donor.', error: err.message });
    }
    fetchData((fetchErr, data) => {
      if (fetchErr) {
        return res.status(500).json({ message: 'Donor deleted, but unable to reload data.', error: fetchErr.message });
      }
      res.json({ message: 'Donor deleted successfully.', data });
    });
  });
});

app.post('/api/committee', (req, res) => {
  const { name, role, phone } = req.body || {};

  if (!name || !role) {
    return res.status(400).json({ message: 'Please provide a valid member name and role.' });
  }

  db.run('INSERT INTO committee (name, role, phone) VALUES (?, ?, ?)', [String(name).trim(), String(role).trim(), String(phone || 'N/A').trim()], function insertMember(err) {
    if (err) {
      return res.status(500).json({ message: 'Unable to add committee member.', error: err.message });
    }
    fetchData((fetchErr, data) => {
      if (fetchErr) {
        return res.status(500).json({ message: 'Member added, but unable to reload data.', error: fetchErr.message });
      }
      res.status(201).json({ message: 'Committee member added successfully.', member: { id: this.lastID }, data });
    });
  });
});

app.delete('/api/committee/:id', (req, res) => {
  db.run('DELETE FROM committee WHERE id = ?', [req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ message: 'Unable to delete committee member.', error: err.message });
    }
    fetchData((fetchErr, data) => {
      if (fetchErr) {
        return res.status(500).json({ message: 'Member deleted, but unable to reload data.', error: fetchErr.message });
      }
      res.json({ message: 'Committee member deleted successfully.', data });
    });
  });
});

app.post('/api/registrations', (req, res) => {
  const { name, phone, email, address, familyMembers, event } = req.body || {};

  if (!name || !phone || !email || !address || !familyMembers || !event) {
    return res.status(400).json({ message: 'Please fill all registration details.' });
  }

  db.run(
    'INSERT INTO registrations (name, phone, email, address, familyMembers, event) VALUES (?, ?, ?, ?, ?, ?)',
    [String(name).trim(), String(phone).trim(), String(email).trim(), String(address).trim(), String(familyMembers).trim(), String(event).trim()],
    function createRegistration(err) {
      if (err) {
        return res.status(500).json({ message: 'Unable to submit registration.', error: err.message });
      }
      fetchData((fetchErr, data) => {
        if (fetchErr) {
          return res.status(500).json({ message: 'Registration saved, but unable to reload data.', error: fetchErr.message });
        }
        res.status(201).json({ message: 'Registration saved successfully.', data });
      });
    }
  );
});

app.post('/api/expenses', (req, res) => {
  const { item, amount } = req.body || {};
  if (!item || Number(amount) <= 0) {
    return res.status(400).json({ message: 'Please provide a valid expense item and amount.' });
  }

  db.run('INSERT INTO expenses (item, amount) VALUES (?, ?)', [String(item).trim(), Number(amount)], function insertExpense(err) {
    if (err) {
      return res.status(500).json({ message: 'Unable to add expense.', error: err.message });
    }
    fetchData((fetchErr, data) => {
      if (fetchErr) {
        return res.status(500).json({ message: 'Expense saved, but unable to reload data.', error: fetchErr.message });
      }
      res.status(201).json({ message: 'Expense added successfully.', data });
    });
  });
});

app.delete('/api/expenses/:id', (req, res) => {
  db.run('DELETE FROM expenses WHERE id = ?', [req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ message: 'Unable to delete expense.', error: err.message });
    }
    fetchData((fetchErr, data) => {
      if (fetchErr) {
        return res.status(500).json({ message: 'Expense deleted, but unable to reload data.', error: fetchErr.message });
      }
      res.json({ message: 'Expense deleted successfully.', data });
    });
  });
});

app.post('/api/events', (req, res) => {
  const { name, date, time, location } = req.body || {};
  if (!name || !date || !time || !location) {
    return res.status(400).json({ message: 'Please provide a valid event.' });
  }

  db.run('INSERT INTO events (name, date, time, location) VALUES (?, ?, ?, ?)', [String(name).trim(), String(date), String(time), String(location).trim()], function insertEvent(err) {
    if (err) {
      return res.status(500).json({ message: 'Unable to add event.', error: err.message });
    }
    fetchData((fetchErr, data) => {
      if (fetchErr) {
        return res.status(500).json({ message: 'Event saved, but unable to reload data.', error: fetchErr.message });
      }
      res.status(201).json({ message: 'Event added successfully.', data });
    });
  });
});

app.delete('/api/events/:id', (req, res) => {
  db.run('DELETE FROM events WHERE id = ?', [req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ message: 'Unable to delete event.', error: err.message });
    }
    fetchData((fetchErr, data) => {
      if (fetchErr) {
        return res.status(500).json({ message: 'Event deleted, but unable to reload data.', error: fetchErr.message });
      }
      res.json({ message: 'Event deleted successfully.', data });
    });
  });
});

app.post('/api/gallery', upload.single('galleryImage'), (req, res) => {
  const uploadedFile = req.file;

  if (!uploadedFile) {
    return res.status(400).json({ message: 'Please choose a valid image file to upload.' });
  }

  const url = `/uploads/${uploadedFile.filename}`;
  const fileName = uploadedFile.originalname || 'festival-image';

  db.run('INSERT INTO gallery (url, fileName) VALUES (?, ?)', [url, fileName], function insertGallery(err) {
    if (err) {
      return res.status(500).json({ message: 'Unable to add image.', error: err.message });
    }
    fetchData((fetchErr, data) => {
      if (fetchErr) {
        return res.status(500).json({ message: 'Image saved, but unable to reload data.', error: fetchErr.message });
      }
      res.status(201).json({ message: 'Image added successfully.', data });
    });
  });
});

app.delete('/api/gallery/:id', (req, res) => {
  db.run('DELETE FROM gallery WHERE id = ?', [req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ message: 'Unable to delete image.', error: err.message });
    }
    fetchData((fetchErr, data) => {
      if (fetchErr) {
        return res.status(500).json({ message: 'Image deleted, but unable to reload data.', error: fetchErr.message });
      }
      res.json({ message: 'Image deleted successfully.', data });
    });
  });
});

app.post('/api/reset-data', (_req, res) => {
  db.serialize(() => {
    db.run('DELETE FROM donors');
    db.run('DELETE FROM registrations');
    db.run('DELETE FROM expenses');
    db.run('DELETE FROM events');
    db.run('DELETE FROM gallery');
    db.run('DELETE FROM committee');
    db.run('INSERT INTO committee (name, role) VALUES (?, ?)', ['S. Kumar', 'President']);
    db.run('INSERT INTO committee (name, role) VALUES (?, ?)', ['R. Krishna', 'Secretary']);
    db.run('INSERT INTO committee (name, role) VALUES (?, ?)', ['40 Members', 'Volunteer Team']);
  });
  res.json({ success: true, message: 'Financial and festival data has been cleared successfully.' });
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

initDb();

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Network access: http://0.0.0.0:${PORT}`);
});
