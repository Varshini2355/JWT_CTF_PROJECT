const express = require('express');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

// Secrets (intentionally weak)
const SECRET = "12345";
const SECRET2 = "secret123";

// Home
app.get('/', (req, res) => {
  res.send(`
    <h1>JWT Multi-Level CTF</h1>
    <p>Start with /login</p>
    <p>Find all 6 flags!</p>
  `);
});

// Login
app.post('/login', (req, res) => {
  const { username } = req.body;

  const token = jwt.sign(
    { username: username, role: "user" },
    SECRET,
    { algorithm: "HS256", expiresIn: "10s" }
  );

  res.json({ token });
});


// ================= LEVEL 1 =================
// Payload tampering
app.get('/level1', (req, res) => {
  try {
    const token = req.headers.authorization.split(" ")[1];
    const decoded = jwt.verify(token, SECRET);

    if (decoded.role === "admin") {
      res.send("FLAG{jwt_payload_tampered_successfully}");
    } else {
      res.send("Access denied");
    }
  } catch {
    res.send("Invalid token");
  }
});


// ================= LEVEL 2 =================
// Weak secret guessing
app.get('/level2', (req, res) => {
  try {
    const token = req.headers.authorization.split(" ")[1];
    const decoded = jwt.verify(token, SECRET2);

    if (decoded.role === "admin") {
      res.send("FLAG{weak_secret_cracked_12345}");
    } else {
      res.send("Try harder...");
    }
  } catch {
    res.send("Invalid token");
  }
});


// ================= LEVEL 3 =================
// Algorithm confusion
app.get('/level3', (req, res) => {
  try {
    const token = req.headers.authorization.split(" ")[1];

    const decoded = jwt.verify(token, SECRET, {
      algorithms: ["HS256", "none"]
    });

    if (decoded.role === "admin") {
      res.send("FLAG{algorithm_confusion_exploited}");
    } else {
      res.send("Access denied");
    }
  } catch {
    res.send("Invalid token");
  }
});


// ================= LEVEL 4 =================
// Expiry bypass
app.get('/level4', (req, res) => {
  try {
    const token = req.headers.authorization.split(" ")[1];

    const decoded = jwt.verify(token, SECRET, {
      ignoreExpiration: true
    });

    if (decoded.role === "admin") {
      res.send("FLAG{token_expiry_bypassed_time_broken}");
    } else {
      res.send("Token expired or invalid");
    }
  } catch {
    res.send("Error");
  }
});


// ================= LEVEL 5 =================
// Hidden endpoint
app.get('/super-secret-admin-portal', (req, res) => {
  res.send("FLAG{hidden_endpoint_discovered_robot_leak}");
});

app.get('/robots.txt', (req, res) => {
  res.send("Disallow: /super-secret-admin-portal");
});


// ================= LEVEL 6 =================
// Decode vs verify flaw
app.get('/level6', (req, res) => {
  try {
    const token = req.headers.authorization.split(" ")[1];
    const decoded = jwt.decode(token); // intentionally insecure

    if (decoded.role === "admin") {
      res.send("FLAG{decode_without_verify_pwned}");
    } else {
      res.send("Not admin");
    }
  } catch {
    res.send("Error");
  }
});


// ================= HINTS =================
app.get('/hint1', (req, res) => {
  res.send("Tokens can be modified...");
});

app.get('/hint2', (req, res) => {
  res.send("Try common secrets like passwords...");
});

app.get('/hint3', (req, res) => {
  res.send("Time may not always matter...");
});


// Start server
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});