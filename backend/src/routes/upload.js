const express = require('express');
const router = express.Router();
const { uploadDocument, uploadImage } = require('../middleware/upload');
const { chatWithDocument, chatWithImage } = require('../services/geminiService');

router.post('/document', (req, res) => {
  uploadDocument(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    try {
      const { message = 'Summarize this document', history = [] } = req.body;
      let text = '';

      if (req.file.mimetype === 'application/pdf') {
        const pdfParse = require('pdf-parse');
        const data = await pdfParse(req.file.buffer);
        text = data.text;
      } else {
        text = req.file.buffer.toString('utf-8');
      }

      if (!text.trim()) {
        return res.status(400).json({ error: 'Could not extract text from the document' });
      }

      const parsedHistory = typeof history === 'string' ? JSON.parse(history) : history;
      const response = await chatWithDocument(message, text, parsedHistory);

      res.json({
        response,
        role: 'assistant',
        fileName: req.file.originalname,
        extractedTextLength: text.length,
      });
    } catch (error) {
      console.error('Document upload error:', error.message);
      const status = typeof error?.status === 'number' ? error.status : 500;
      res.status(status).json({ error: error.message || 'Failed to process document', retryAfter: error.retryAfter || null });
    }
  });
});

router.post('/image', (req, res) => {
  uploadImage(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    try {
      const { message = 'Describe this image', history = [] } = req.body;
      const imageBase64 = req.file.buffer.toString('base64');
      const mimeType = req.file.mimetype;

      const parsedHistory = typeof history === 'string' ? JSON.parse(history) : history;
      const response = await chatWithImage(message, imageBase64, mimeType, parsedHistory);

      res.json({
        response,
        role: 'assistant',
        fileName: req.file.originalname,
      });
    } catch (error) {
      console.error('Image upload error:', error.message);
      const status = typeof error?.status === 'number' ? error.status : 500;
      res.status(status).json({ error: error.message || 'Failed to analyze image', retryAfter: error.retryAfter || null });
    }
  });
});

module.exports = router;
