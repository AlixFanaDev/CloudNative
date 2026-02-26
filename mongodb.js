const express = require("express");

const MongoClient = require("mongodb").MongoClient;

const app = express();
const port = 3004;

const mongoUrl = "mongodb://localhost:27017";
const dbname = "gestion_hotel";
const collname = "suite";

let client;
let mycollection;

app.use(express.json());
// create connection
async function myconnection() {
  client = new MongoClient(mongoUrl);
  await client.connect();
  const db = client.db(dbname);
  mycollection = db.collection(collname);
}

app.get("/connect", async (req, res) => {
  try {
    await myconnection();
    res.send("connected successfully ...");
    client.close();
  } catch (error) {
    res.send("error connecting to server");
  }
});

// add suite
app.post("/addsuite", async (req, res) => {
  try {
    await myconnection();
    const suites = await mycollection.find().toArray();
    const suite = req.body;
    const idExist = suites.find((s) => s.idSuite === suite.idSuite);
    if (idExist) {
      res.status(500).json({ message: "suite has already exist" });
    } else {
      const operation = await mycollection.insertOne(suite);
      if (operation.acknowledged == true) {
        res.status(201).json({ message: "suite has been add successfuly" });
      } else {
        res.status(500).json({ message: "add suite has failed" });
      }
    }
  } catch (error) {
    console.log("error posting data:", error);
    res.status(500).json({ message: "error posting data" });
  } finally {
    client.close();
  }
});

// verify suite disponible

app.get("/suite/:id/disponible", async (req, res) => {
  try {
    await myconnection();
    const id = req.params.id;
    const operation = await mycollection.findOne(
      { idSuite: id },
      { disponible: 1 },
    );
    if (operation.disponible == "true") {
      res.status(200).json({ message: "suite disponible" });
    } else {
      res.status(404).json({ message: "suite indisponible" });
    }
  } catch (error) {
    console.log("error getting data:", error);
    res.status(500).json({ message: "suite has not been found" });
  } finally {
    client.close();
  }
});

// update suite disponible

app.put("/suite/:id/disponible", async (req, res) => {
  try {
    await myconnection();
    const id = req.params.id;
    const disponible = req.body.disponible;
    const operation = await mycollection.updateOne(
      { idSuite: id },
      { $set: { disponible: disponible } },
    );
    if (operation.modifiedCount == 1) {
      res.status(200).json({ message: "suite has been updated successfuly" });
    } else {
      res.status(500).json({ message: "update suite has been failed" });
    }
  } catch (error) {
    console.log("error updating data:", error);
    res.status(500).json({ message: "error updating data" });
  } finally {
    client.close();
  }
});

app.delete("/deletesuite/:id", async (req, res) => {
  try {
    await myconnection();
    const id = req.params.id;
    const operation = await mycollection.deleteOne({ idSuite: id });
    if (operation.deletedCount == 1) {
      res.status(200).json({ message: "suite has been deleted successfuly" });
    } else {
      res.status(500).json({ message: "delete suite has been failed" });
    }
  } catch (error) {
    console.log("error deleting data:", error);
    res.status(500).json({ message: "error deleting data" });
  } finally {
    client.close();
  }
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
