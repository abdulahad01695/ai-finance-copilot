const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get all transactions (with query params)
router.get('/transactions', (req, res) => {
    console.log(req.query);
    res.send(`Filter mile: ${JSON.stringify(req.query)}`);
});

// Get transaction by ID
router.get('/transactions/:id', (req, res) => {
    const transactionId = req.params.id;
    res.send(`Transaction number ${transactionId} ki details`);
});

// Create Transaction
router.post('/transactions', async (req, res, next) => {
    try {
        const { amount, merchant, category, type, date, userId } = req.body;

        const newTransaction = await prisma.transaction.create({
            data: {
                amount,
                merchant,
                category,
                type,
                date: new Date(date),
                userId,
            },
        });

        res.status(201).json(newTransaction);
    } catch (err) {
        next(err);
    }
});

// Get a user's transactions (with relation)
router.get('/users/:id/transactions', async (req, res) => {
    const userId = parseInt(req.params.id);

    const userWithTransactions = await prisma.user.findUnique({
        where: { id: userId },
        include: { transactions: true },
    });

    res.send(userWithTransactions);
});

module.exports = router;