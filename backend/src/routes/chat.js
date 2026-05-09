const express = require('express');
const router = express.Router();
const { chatWithText } = require('../services/geminiService');

router.post('/', async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const parsedHistory = typeof history === 'string' ? JSON.parse(history) : history;
    const response = await chatWithText(message, parsedHistory);
    res.json({ response, role: 'assistant' });
  } catch (err) {
    console.error('Chat error:', err.message);
    const status = typeof err?.status === 'number' ? err.status : 500;
    res.status(status).json({
      error: err.message || 'Failed to get response from Gemini',
      retryAfter: err.retryAfter || null,
    });
  }
});

router.post('/reset', (req, res) => {
  res.json({ message: 'Conversation reset successfully' });
});

module.exports = router;
