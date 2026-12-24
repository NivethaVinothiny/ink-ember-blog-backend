const router = require('express').Router();
const { Message } = require('../models');
const { asyncHandler } = require('../utils/http');
const { validate, v } = require('../utils/validate');
const { cleanText } = require('../utils/content');

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const b = req.body || {};
    validate(b, { name: v.text('Name', 2, 80), email: v.email, subject: v.optionalText('Subject', 120), message: v.text('Message', 10, 3000) });
    await Message.create({ name: cleanText(b.name), email: b.email.trim(), subject: cleanText(b.subject), message: cleanText(b.message) });
    res.status(201).json({ message: 'Thanks – your message has been sent.' });
  })
);

module.exports = router;
