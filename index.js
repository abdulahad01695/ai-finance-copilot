require('dotenv').config();

const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('./middleware/authMiddleware');
const authRoutes = require('./routes/authRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

const app = express();
const prisma = new PrismaClient();

// Middleware
app.use((req, res, next) => {
    console.log(`${req.method} request aayi hai ${req.url} pe`);
    next();
});

app.use(express.json());

// Mount routes
app.use('/', authRoutes);
app.use('/', transactionRoutes);
app.use('/', uploadRoutes);

// Home Route
app.get('/', (req, res) => {
    res.send('Hello bhai, server chal raha hai.');
});

// Protected route — profile
app.get('/profile', authMiddleware, async (req, res) => {
    const user = await prisma.user.findUnique({
        where: { id: req.userId },
        select: {
            id: true,
            email: true,
            name: true,
            createdAt: true,
        },
    });
    res.json(user);
});

// Crash Test
app.get('/crash-test', (req, res) => {
    throw new Error('Kuch galat ho gaya');
});

// 404 Handler
app.use((req, res) => {
    res.status(404).send('Ye wala route exist nahi karta.');
});

// Error Handler
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).send('Server me kuch problem hai.');
});

// Start Server
app.listen(3000, () => {
    console.log('Server chal raha hai port 3000 par.');
});