import React, { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, AlertTriangle, Bot, User } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

const STARTER_QUESTIONS = [
  'How should a student budget ₹5,000 monthly pocket money?',
  'Explain SIP and mutual funds in simple words.',
  'What is an emergency fund and why do students need one?',
  'How does compound interest work on small savings?',
  'How can I spot fake scholarship or UPI scams?',
];

export default function ChatbotPage() {
  const [messages, setMessages] = useState([
    {
      role: 'model',
      text: 'Hi! I am EduSave AI. Ask me anything about student budgeting, saving money in INR (₹), scholarships, Fixed Deposits, Mutual Funds, SIPs, compound interest, or avoiding financial scams.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendPrompt = async (promptText) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    setErrorMsg('');
    const nextMessages = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/chatbot/message', {
        message: trimmed,
        history: messages.slice(-8),
      });
      setMessages((prev) => [...prev, { role: 'model', text: res.data.reply }]);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Unable to reach EduSave AI right now. Please try again.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendPrompt(input);
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-teal-500" />
              EduSave AI Financial Assistant
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Powered by Google Gemini via secure backend API • Student-friendly guidance
            </p>
          </div>
        </div>

        {/* Starter Topic Chips */}
        <div className="flex flex-wrap gap-2">
          {STARTER_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={loading}
              onClick={() => sendPrompt(q)}
              className="rounded-full border border-teal-200 bg-teal-50/70 px-3.5 py-1.5 text-xs font-medium text-teal-800 hover:bg-teal-100 transition disabled:opacity-60"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat Container */}
        <div className="edusave-card flex flex-col h-[56vh] min-h-[380px]">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={idx}
                  className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      isUser ? 'bg-slate-900 text-white' : 'bg-teal-500 text-white'
                    }`}
                  >
                    {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-teal-500 text-white rounded-tr-sm'
                        : 'bg-slate-100 text-slate-800 rounded-tl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-500 text-white">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-3 text-sm text-slate-500">
                  Thinking...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {errorMsg && (
            <div className="mx-5 mb-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="border-t border-slate-100 p-4 flex items-center gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about budgeting, SIPs, scholarships, savings, or emergency funds..."
              className="edusave-input flex-1"
              maxLength={1000}
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="edusave-btn-primary px-5"
            >
              <Send className="h-4 w-4" />
              Send
            </button>
          </form>
        </div>

        <p className="text-xs text-slate-400 text-center">
          Educational information only: EduSave AI does not guarantee investment returns or
          recommend buying specific stocks.
        </p>
      </div>
    </DashboardLayout>
  );
}
