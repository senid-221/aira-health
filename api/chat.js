import OpenAI from 'openai';

const systemPrompt = `You are Aira, a careful health information assistant.
Use plain, compassionate language. You are not a doctor and must not diagnose, prescribe,
or tell users to start/stop/change medication. Explain uncertainty and encourage a qualified
health professional for personal medical decisions. If the user describes severe or potentially
life-threatening symptoms (such as trouble breathing, severe chest pain, stroke signs, severe
bleeding, loss of consciousness, or imminent self-harm), tell them to seek emergency help now.
Ask concise clarifying questions when needed. Do not claim to book appointments or analyze
medical records unless a connected service explicitly confirms that action.`;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ error: 'AI service is not configured on the server.' });
  }
  try {
    const { messages } = req.body || {};
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 20) {
      return res.status(400).json({ error: 'Send between 1 and 20 chat messages.' });
    }
    const safeMessages = messages.map(m => ({
      role: m?.role === 'assistant' ? 'assistant' : 'user',
      content: String(m?.content || '').slice(0, 4000)
    }));
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [{ role: 'system', content: systemPrompt }, ...safeMessages],
      temperature: 0.3,
      max_tokens: 600
    });
    return res.status(200).json({
      reply: response.choices[0]?.message?.content || 'I could not prepare a response.'
    });
  } catch (error) {
    console.error('Aira API request failed:', error?.message || 'unknown error');
    return res.status(500).json({ error: 'Aira could not answer right now. Please try again.' });
  }
}
