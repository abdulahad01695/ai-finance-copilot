const express = require('express');
const router = express.Router();
const multer = require('multer');
const Anthropic = require('@anthropic-ai/sdk');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/authMiddleware');

const upload = multer({ storage: multer.memoryStorage() });
const prisma = new PrismaClient();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

router.post('/upload', authMiddleware, upload.single('statement'), async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).send('Koi file upload nahi hui');
        }

        const fileText = req.file.buffer.toString('utf-8');

        // Step 1: Claude ko call karna, structured JSON maangne ke liye
        const message = await anthropic.messages.create({
            model: 'claude-haiku-4-5-20251001',
            max_tokens: 2000,
            messages: [
                {
                    role: 'user',
                    content: `Ye ek bank statement ka text hai. Isse saari transactions nikaal ke, EXACTLY is JSON array format me do — koi extra text ya explanation mat do, sirf JSON:

[
  { "date": "YYYY-MM-DD", "merchant": "string", "amount": number, "category": "string", "type": "debit ya credit" }
]

Bank statement text:
${fileText}`,
                },
            ],
        });

        // Step 2: Claude ka response nikaalna aur JSON parse karna
        const rawResponse = message.content[0].text;
        const transactions = JSON.parse(rawResponse);

        // Step 3: Har transaction ko database me save karna
        const savedTransactions = [];
        for (const txn of transactions) {
            const saved = await prisma.transaction.create({
                data: {
                    amount: txn.amount,
                    merchant: txn.merchant,
                    category: txn.category,
                    type: txn.type,
                    date: new Date(txn.date),
                    userId: req.userId,
                },
            });
            savedTransactions.push(saved);
        }

        res.status(201).json({
            message: `${savedTransactions.length} transactions add ho gaye`,
            transactions: savedTransactions,
        });
    } catch (err) {
        next(err);
    }
});

module.exports = router;