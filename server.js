const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

app.use(cors());
app.use(express.json());

const pool = new Pool({
    user: "rugydgi",
    host: "localhost",
    database: "travel_agency",
    password: "",
    port: 5432
});

// =====================
// GET TOURS
// =====================

app.get("/tours", async (req, res) => {

    try {

        const result = await pool.query(
            "SELECT * FROM tours ORDER BY id"
        );

        res.json(result.rows);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Failed to load tours"
        });
    }
});

// =====================
// ADD TOUR
// =====================

app.post("/tours", async (req, res) => {

    const {
        destination,
        country,
        days,
        price,
        seats,
        status
    } = req.body;

    try {

        const result = await pool.query(
            `
            INSERT INTO tours
            (
                destination,
                country,
                days,
                price,
                seats,
                status
            )

            VALUES ($1, $2, $3, $4, $5, $6)

            RETURNING *
            `,
            [
                destination,
                country,
                days,
                price,
                seats,
                status
            ]
        );

        res.json(result.rows[0]);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Failed to add tour"
        });
    }
});

// =====================
// DELETE TOUR
// =====================

app.delete("/tours/:id", async (req, res) => {

    const { id } = req.params;

    try {

        await pool.query(
            "DELETE FROM tours WHERE id = $1",
            [id]
        );

        res.json({
            success: true
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Failed to delete tour"
        });
    }
});

// =====================
// UPDATE TOUR
// =====================

app.put("/tours/:id", async (req, res) => {

    const { id } = req.params;

    const {
        destination,
        country,
        days,
        price,
        seats,
        status
    } = req.body;

    try {

        const result = await pool.query(
            `
            UPDATE tours

            SET
                destination = $1,
                country = $2,
                days = $3,
                price = $4,
                seats = $5,
                status = $6

            WHERE id = $7

            RETURNING *
            `,
            [
                destination,
                country,
                days,
                price,
                seats,
                status,
                id
            ]
        );

        res.json(result.rows[0]);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Failed to update tour"
        });
    }
});
// =====================
// CLIENTS
// =====================

app.get("/clients", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM clients ORDER BY id");
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: "Failed to load clients" });
    }
});

app.post("/clients", async (req, res) => {
    const { name, email, phone } = req.body;

    try {
        const result = await pool.query(
            "INSERT INTO clients (name, email, phone) VALUES ($1, $2, $3) RETURNING *",
            [name, email, phone]
        );

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: "Failed to add client" });
    }
});

app.put("/clients/:id", async (req, res) => {
    const { id } = req.params;
    const { name, email, phone } = req.body;

    try {
        const result = await pool.query(
            "UPDATE clients SET name = $1, email = $2, phone = $3 WHERE id = $4 RETURNING *",
            [name, email, phone, id]
        );

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: "Failed to update client" });
    }
});

app.delete("/clients/:id", async (req, res) => {
    const { id } = req.params;

    try {
        await pool.query("DELETE FROM clients WHERE id = $1", [id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete client" });
    }
});

// =====================
// BOOKINGS
// =====================

app.get("/bookings", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM bookings ORDER BY id");
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: "Failed to load bookings" });
    }
});

app.post("/bookings", async (req, res) => {
    const {
        client,
        tour,
        startDate,
        endDate,
        people,
        requests,
        total
    } = req.body;

    try {
        const result = await pool.query(
            `
            INSERT INTO bookings
            (client, tour, start_date, end_date, people, requests, total)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *
            `,
            [client, tour, startDate, endDate, people, requests, total]
        );

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: "Failed to add booking" });
    }
});

// DELETE BOOKING
app.delete("/bookings/:id", async (req, res) => {
    const { id } = req.params;

    try {
        await pool.query(
            "DELETE FROM bookings WHERE id = $1",
            [id]
        );

        res.json({ success: true });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Failed to delete booking"
        });
    }
});
app.post("/login", async (req, res) => {
    const { username, password } = req.body;

    try {
        const result = await pool.query(
            "SELECT * FROM users WHERE username = $1 AND password = $2",
            [username, password]
        );

        if (result.rows.length > 0) {
            res.json({ success: true });
        } else {
            res.json({ success: false });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false });
    }
});
app.listen(3000, () => {
    console.log("Server started on port 3000");
});