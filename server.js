const express = require("express");
const path = require("path");
const { Pool } = require("pg");

const app = express();
const PORT = 3000;

const pool = new Pool({
  connectionString:
    "postgresql://neondb_owner:[tucontraseña]@ep-bold-moon-an88jgeu-pooler.c-6.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require",
  ssl: {
    rejectUnauthorized: false,
  },
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/js", express.static(path.join(__dirname, "js")));

app.get("/api/products", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM products");
    res.json({
      fields: result.fields.map((field) => field.name),
      rows: result.rows,
    });
  } catch (error) {
    res.status(500).json({
      error: "No se pudo consultar la tabla products",
      details: error.message,
    });
  }
});

app.post("/api/products", async (req, res) => {
  const { url, image, title, price, description } = req.body || {};

  if (!title || price === undefined) {
    return res.status(400).json({
      error: "title y price son obligatorios",
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO products (url, image, title, price, description)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [url || null, image || null, title, price, description || null],
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({
      error: "No se pudo crear el producto",
      details: error.message,
    });
  }
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
