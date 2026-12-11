const axios = require('axios');
exports.chat = async (req, res) => {
  try {
    if (!req.body.question || typeof req.body.question !== 'string' || req.body.question.length > 1000)
      return res.status(400).json({ message: 'Question is required (maximum 1000 characters)' });
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/chat`, {
      question: req.body.question,
      user_id: String(req.user._id)
    }, { timeout: 20000 });
    res.json(response.data);
  } catch {
    res.status(503).json({ message: 'The AI assistant is temporarily unavailable. Please try again later.' });
  }
};
