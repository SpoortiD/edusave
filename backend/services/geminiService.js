const { GoogleGenAI } = require('@google/genai');

const SYSTEM_INSTRUCTION = `You are EduSave AI, a friendly, clear, student-focused financial education assistant for Indian students (using INR ₹).
You help students understand:
- Saving money and building emergency funds
- Budgeting, tracking income and expenses
- Scholarships and education funding awareness
- Banking basics and Fixed Deposits (FDs)
- Investment basics: Stocks, Mutual Funds, SIP (Systematic Investment Plan), and Compound Interest
- Avoiding financial scams

Strict safety & accuracy rules:
1. Keep explanations simple, structured, and beginner-friendly for college/PUC students.
2. NEVER invent financial statistics, scholarship deadlines, or government policy rules—if uncertain, say so clearly and advise checking official sources.
3. NEVER guarantee investment returns (e.g., never promise fixed % returns from stocks or mutual funds).
4. NEVER give personalized instructions to buy or sell specific stocks or securities. Explain concepts and educational principles only.
5. Keep responses concise (around 3-6 short bullet points or 1-2 brief paragraphs) unless the student asks for more detail.`;

async function generateFinancialReply({ message, history = [] }) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    const error = new Error(
      'Gemini API key is not configured yet. Please add GEMINI_API_KEY to backend/.env and restart the backend server.'
    );
    error.statusCode = 503;
    error.code = 'MISSING_API_KEY';
    throw error;
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();

  const recentHistory = Array.isArray(history) ? history.slice(-8) : [];
  const contents = [
    ...recentHistory
      .filter((m) => m && (m.role === 'user' || m.role === 'model') && typeof m.text === 'string' && m.text.trim())
      .map((m) => ({
        role: m.role,
        parts: [{ text: m.text.trim() }],
      })),
    {
      role: 'user',
      parts: [{ text: message.trim() }],
    },
  ];

  try {
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.6,
        maxOutputTokens: 700,
      },
    });

    const replyText = response?.text?.trim();
    if (!replyText) {
      const error = new Error('The AI assistant returned an empty response. Please try rephrasing your question.');
      error.statusCode = 502;
      throw error;
    }

    return replyText;
  } catch (err) {
    const rawMsg = err?.message || String(err);
    const status = err?.status || err?.statusCode;

    if (status === 429 || /quota|rate limit|resource_exhausted/i.test(rawMsg)) {
      const quotaError = new Error(
        'Gemini API quota limit reached right now. Please wait a minute and try again.'
      );
      quotaError.statusCode = 429;
      throw quotaError;
    }

    if (status === 401 || status === 403 || /api key|permission|invalid/i.test(rawMsg)) {
      const keyError = new Error(
        'Gemini API authentication failed. Please check that GEMINI_API_KEY in backend/.env is valid.'
      );
      keyError.statusCode = 502;
      throw keyError;
    }

    if (err.statusCode) throw err;

    const wrapped = new Error('Unable to reach the AI assistant right now. Please try again shortly.');
    wrapped.statusCode = 502;
    throw wrapped;
  }
}

module.exports = { generateFinancialReply };
