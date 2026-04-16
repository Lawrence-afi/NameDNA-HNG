import express from "express";
import axios from "axios";
import getGender from "./services/getGender.js";
import getAge from "./services/getAge.js";
import getNationality from "./services/getNationality.js";
import cors from "cors";
import pg from "pg";
import { initDB } from "./db/init.js";
import { v7 as uuidv7 } from "uuid";
import pool from "./db/init.js";

const id = uuidv7();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

await initDB()

await pool.connect();

app.post("/api/profiles", async (req, res) => {
  try {
    let { name } = req.body;

    if (!name) {
      return res
        .status(400)
        .json({ status: "error", message: "Name is required" });
    }

    if (typeof name !== "string" || name.trim() === "") {
      return res.status(422).json({
        status: "error",
        message: "Unprocessable Entity: Invalid type",
      });
    }

    let check = await pool.query(
      `
  SELECT * FROM profile
  WHERE name = $1
  LIMIT 1;
`,
      [name],
    );

    if (check.rows.length > 0) {
      return res.status(200).json({
        status: "success",
        data: { ...check.rows[0] },
      });
    }

    let gender = await getGender(name);

    if (gender.count === 0 || gender.gender === null) {
      return res.status(502).json({
        status: "error",
        message: "Genderize returned an invalid response",
      });
    }
    let age = await getAge(name);

    if (age.age === null) {
      return res.status(502).json({
        status: "error",
        message: "Agify returned an invalid response",
      });
    }
    let nationality = await getNationality(name);

    if (nationality.country.length == 0) {
      return res.status(502).json({
        status: "error",
        message: "Nationalize returned an invalid response",
      });
    }

    console.log(gender);
    console.log(age);
    console.log(nationality);

    let age_group;

    if (age.age <= 12) {
      age_group = "child";
    } else if (age.age <= 19) {
      age_group = "teenager";
    } else if (age.age <= 69) {
      age_group = "adult";
    } else if (age.age >= 60) {
      age_group = "senior";
    }

    const query = `
  INSERT INTO profile (
    id,
    name,
    gender,
    gender_probability,
    sample_size,
    age,
    age_group,
    country_id,
    country_probability,
    created_at
  )
  VALUES (
    $1, $2, $3, $4, $5,
    $6, $7, $8, $9, $10
  )
  RETURNING *;
`;

    const values = [
      uuidv7(),
      name,
      gender.gender,
      gender.probability,
      gender.count,
      age.age,
      age_group,
      nationality.country[0].country_id,
      nationality.country[0].probability,
      new Date().toISOString(),
    ];

    const result = await pool.query(query, values);

    return res.json({
      status: "success",
      data: {
        ...result.rows[0],
      },
    });
  } catch (err) {
    if (err.message.includes("API failed")) {
      return res.status(502).json({
        status: "error",
        message: err.message.replace(
          " API failed",
          " returned an invalid response",
        ),
      });
    }
    return res.status(500).json({
      status: "error",
      message: err.message,
    });
  }
});

app.get("/api/profiles/:id", async (req, res) => {
  try {
    let { id } = req.params;
    console.log(id);
    let query = await pool.query(`SELECT * FROM profile WHERE id = $1`, [id]);

    if (query.rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Profile not found",
      });
    }

    return res.json({
      status: "success",
      data: { ...query.rows[0] },
    });
  } catch (err) {
    return res.status(500).json({
      status: "error",
      message: err.message,
    });
  }
});

app.get("/api/profiles", async (req, res) => {
  try {
    let conditions = [];
    let values = [];

    if (req.query.gender) {
      conditions.push("LOWER(gender) = LOWER($" + (values.length + 1) + ")");
      values.push(req.query.gender);
    }

    if (req.query.country_id) {
      conditions.push(
        "LOWER(country_id) = LOWER($" + (values.length + 1) + ")",
      );
      values.push(req.query.country_id);
    }

    if (req.query.age_group) {
      conditions.push("LOWER(age_group) = LOWER($" + (values.length + 1) + ")");
      values.push(req.query.age_group);
    }

    let sql = "SELECT id,name,gender,age,age_group,country_id FROM profile";

    if (conditions.length > 0) {
      sql += " WHERE " + conditions.join(" AND ");
    }

    let query = await pool.query(sql, values);
    return res.json({
      status: "success",
      data: [...query.rows],
    });
  } catch (err) {
    return res.status(500).json({
      status: "error",
      message: err.message,
    });
  }
});

app.delete("/api/profiles/:id", async (req, res) => {
  try {
    let { id } = req.params;

    let check = await pool.query(`SELECT * FROM profile WHERE id = $1`, [id]);

    if (check.rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Profile not found",
      });
    }

    let query = await pool.query(` DELETE FROM profile WHERE id = $1;`, [id]);

    return res.status(204).send();
  } catch (err) {
    return res.status(500).json({
      status: "error",
      message: err.message,
    });
  }
});

app.listen(3000);
