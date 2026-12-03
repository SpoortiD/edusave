const { generateFinancialReply } = require('../services/geminiService');

// POST /api/chatbot/message
const sendMessage = async (req, res, next) => {
  try {
    const { message, history } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      res.status(400);
      throw new Error('Please enter a question for the financial assistant.');
    }

    if (message.trim().length > 1000) {
      res.status(400);
      throw new Error('Message is too long. Please keep questions under 1000 characters.');
    }

    const reply = await generateFinancialReply({
      message: message.trim(),
      history,
    });

    res.json({
      success: true,
      reply,
    });
  } catch (err) {
    if (err.statusCode) res.status(err.statusCode);
    next(err);
  }
};

module.exports = { sendMessage };
