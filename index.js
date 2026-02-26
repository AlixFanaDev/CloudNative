const express = require("express");
const mysql = require("mysql2");
const axios = require("axios");

const app = express();
const port = 3000;

app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "hotel",
});

db.connect((err) => {
  if (err) {
    console.error("Error connecting to database: ", err);
    return;
  }
  console.log("Connected to database!");
});

// GET all suites
app.get("/suite", (req, res) => {
  const sql = "SELECT * FROM suite";
  db.query(sql, (err, result) => {
    if (err) {
      console.error("Error querying suites: ", err);
      res.status(500).send("Internal Server Error");
      return;
    }
    res.json({message : "suites found successfully", result});
  });
});

// // GET a specific suite by id
// app.get("/suite/:id", (req, res) => {
//   const { id } = req.params;
  
//     const sql = "SELECT * FROM suite WHERE idSuite = ?";
//     db.query(sql, [id], (err, result) => {
//       if (err) {
//         console.error("Error querying suite: ", err);
//         res.status(500).send("Internal Server Error");
//       return;
//     }
//     if (result.affectedRows === 0) {
//       res.status(404).json({ message: "suite not found" });
//       return;
//     }
//     res.json({message : "suite found successfully", result});
//   });
// });

// GET availability of a specific suite
app.get("/suite/:id/disponibilite", (req, res) => {
  const { id } = req.params;
  const sql =
    "SELECT disponibilite FROM suite WHERE idSuite = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("Error checking availability: ", err);
      res.status(500).send("Internal Server Error");
      return;
    }
    if(result.affectedRows === 0){
      res.status(404).json({ message: "suite not found" });
      return;
    }
    console.log(result)
    if (result[0].disponibilite === 0) {
      return res.json({disponibilite: false})
    }else {
      return res.json({disponibilite: true})
    }
  });
});

// PUT update availability of a suite
app.put("/suite/:id/disponibilite", (req, res) => {
  const { id } = req.params;
  const { disponibilite } = req.body;
    const sql = "UPDATE suite SET disponibilite = ? WHERE idSuite = ?";
    db.query(sql, [disponibilite, id], (err, result) => {
    if (err) {
      console.error("Error updating availability: ", err);
      res.status(500).send("Internal Server Error");
      return;
    }
    if (result.affectedRows === 0) {
      res.status(404).json({ message: "suite not found" });
      return;
    }
    res.json({message : "availability updated successfully", result});
  });
});

// POST add a new suite
app.post("/suite", (req, res) => {
  const { designation, etage, capacite, disponibilite } = req.body;
  const sql =
    "INSERT INTO suite (designation, etage, capacite, disponibilite) VALUES (?, ?, ?, ?)";
  db.query(sql, [designation, etage, capacite, disponibilite], (err, result) => {
    if (err) {
      console.error("Error adding suite: ", err);
      res.status(500).send("Internal Server Error");
      return;
    }
    res.json({ message: "suite added successfully", idSuite: result.insertId });
  });
});

// DELETE a suite
app.delete("/suite/:id", (req, res) => {
  const { id } = req.params;

    const sql = "DELETE FROM suite WHERE idSuite = ?";
    db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("Error deleting suite: ", err);
      res.status(500).send("Internal Server Error");
      return;
    }
    if (result.affectedRows === 0) {
      res.status(404).json({ message: "suite not found" });
      return;
    }
    res.json({ message: "suite deleted successfully" });
  });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
