const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database("./books.sqlite");

db.run("CREATE TABLE IF NOT EXISTS books (id INTEGER PRIMARY KEY, name TEXT, createdAt DATETIME DEFAULT CURRENT_TIMESTAMP)");

//create
app.post("/books", (req, res) => {
  const { name } = req.body;
  db.run("INSERT INTO books (name, createdAt) VALUES (?, CURRENT_TIMESTAMP)", [name], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, name, createdAt: new Date().toISOString()});
  });
});

//read
app.get("/books", (req, res) => {
  db.all("SELECT * FROM books", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

//update
app.put("/books/:id", (req, res) => {
  const { name } = req.body;
  db.run("UPDATE books SET name = ? WHERE id = ?", [name, req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ updated: this.changes });
  });
});

//delete
app.delete("/books/:id", (req, res) => {
  db.run("DELETE FROM books WHERE id = ?", [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});


//delete all
app.delete("/books", (req, res) => {
  db.run("DELETE FROM books", [], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});


app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));