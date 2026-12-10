import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import OpenAI from 'openai';
import { createClient } from '@supabase/supabase-js';

const app = express();
const port = Number(process.env.PORT || 8787);
const allowedOrigin = process.env.ALLOWED_ORIGIN || 'http://localhost:5173';

app.use(helmet());
app.use(cors({ origin: allowedOrigin }));
app.use(express.json({ limit: '32kb' }));
app.use('/api/', rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: true, legacyHeaders: false }));

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const supabase = process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false }
    })
  : null;

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(openai), databaseConfigured: Boolean(supabase) });
});

const systemPrompt = `You are Aira, a careful health information assistant.
Use plain, compassionate language. You are not a doctor and must not diagnose, prescribe,
or tell users to start/stop/change medication. Explain uncertainty and encourage a qualified
health professional for personal medical decisions. If the user describes severe or potentially
life-threatening symptoms (such as trouble breathing, severe chest pain, stroke signs, severe
bleeding, loss of consciousness, or imminent self-harm), tell them to seek emergency help now.
Ask concise clarifying questions when needed. Do not claim to book appointments or analyze
medical records unless a connected service explicitly confirms that action.`;

app.post('/api/chat', async (req, res) => {
  try {
    if (!openai) return res.status(503).json({ error: 'AI service is not configured on the server.' });
    const { messages } = req.body || {};
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 20) {
      return res.status(400).json({ error: 'Send between 1 and 20 chat messages.' });
    }
    const safeMessages = messages.map(m => ({
      role: m?.role === 'assistant' ? 'assistant' : 'user',
      content: String(m?.content || '').slice(0, 4000)
    }));
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [{ role: 'system', content: systemPrompt }, ...safeMessages],
      temperature: 0.3,
      max_tokens: 600
    });
    res.json({ reply: response.choices[0]?.message?.content || 'I could not prepare a response.' });
  } catch (error) {
    console.error('Chat request failed:', error?.message || 'unknown error');
    res.status(500).json({ error: 'Aira could not answer right now. Please try again.' });
  }
});

// No health data is written to the database by default.
// Add authenticated, consent-based persistence only after user identity and access policies are configured.
app.listen(port, () => console.log(`Aira API listening on port ${port}`));