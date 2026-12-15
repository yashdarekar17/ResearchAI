const express = require('express');
const app = express();
const { pool } = require('../db')
app.use(express.json());
const bcrypt = require('bcryptjs');


const register = async (req, res) => {
    try {
        const { email, name, password } = req.body;
        const hash = await bcrypt.hash(password, 10);
        const result = await pool.query(
            `INSERT INTO users (name , email, password) 
        VALUES ($1, $2 , $3) RETURNING id, name, email`, [name, email, hash]
        );

        const user = result.rows[0];
        res.status(201).json({
            message: "User registered successfully",
            user: user,
        })
    } catch (err) {
        res.status(500).json({ message: "internal server error" })
    }
}

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const existinguser = await pool.query(
            `SELECT * FROM users WHERE email = $1`,
            [email]
        )

        const user = existinguser.rows[0];
        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const camparepassword = await bcrypt.compare(password, user.password)
        if (!camparepassword) {
            return res.status(401).json({ message: 'Invalid email or password' })
        }

        res.status(200).json({
            message: "login successfully",
            user: {
                id: user.id,
                email: user.email,
            }
        })
    } catch (err) {
        res.status(500).json({ message: "internal server error" })
    }

}


module.exports = { login, register }