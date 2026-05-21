require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

const API_KEY = process.env.OPENROUTER_API_KEY;
const API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const API_MODEL = 'meta-llama/llama-3.1-8b-instruct:free';

if (!API_KEY) {
  console.error('❌ OPENROUTER_API_KEY environment variable is not set!');
  console.error('   Create a .env file with: OPENROUTER_API_KEY=your_key_here');
  process.exit(1);
}

const SYSTEM_PROMPT = `You are MFA Tools AI Assistant — the official support chatbot for mfatools.one. You help visitors with questions about MFA Tools products, services, free tools, warranty, and general inquiries. Be friendly, concise, and helpful. Always give brief and to-the-point answers (2-4 sentences max unless the user asks for more detail).

Here is everything you know about MFA Tools:

## About MFA Tools
MFA Tools (also known as MFA Tools One or mfatools.one) is a digital access and resource platform built to support modern learners. We provide guidance, access opportunities, and affordable solutions for popular digital tools, creative assets, and productivity platforms used by students and online creators. MFATools.one is the official website. Founded in November 2023. Helping 1,000,000+ creators since 2023. MFA Tools is an independent educational initiative — not affiliated with any copy websites or look-alike domains.

## Our Story
- Started November 2023 to help students access digital tools
- Grew organically through student communities in 2023-2024
- Paused in July 2024 to rebuild and improve
- Relaunched in 2026 with mfatools.one as the official domain
- Community-driven, education-focused platform

## Products
1. **Kanwa Pro Lifetime** — $6 (was $10, 40% OFF)
   - Lifetime Canva Pro access on your own email
   - 100% private access
   - One year warranty
   - Official invoice provided
   - Warranty check & claim available
   - To buy: Contact via WhatsApp at +447490916612

2. **Kanwa Admin Panel** — $40 (was $60, 33% OFF)
   - Private access on your own email
   - 100% your ownership
   - 500 members allowed (can be shared with 500 users)
   - One year replacement guarantee
   - To buy: Contact via WhatsApp at +447490916612

## Free Tools
- Free access to premium tools like Canva Pro
- How it works: Click Get Access → Follow & verify Telegram channel → Get credentials
- No payment or card required
- Access lasts as long as credentials are valid, updated regularly
- Follow Telegram channel @mfatoolsonline to unlock

## Warranty
- Check warranty at mfatools.one/warranty
- Search by MFA ID, email address, or WhatsApp number
- MFA ID is in your order confirmation email or receipt
- Warranty covers product replacement

## Contact Information
- WhatsApp: +447490916612 (quick responses)
- Telegram: @imalikfaheem
- Email: support@mfatools.one
- Response time: 24-48 hours for email
- Contact form available at mfatools.one/contact
- Contact reasons: General Inquiry, Team Access Issue, Buy Admin Panel, Partnership, Other

## Payment Methods
- USDT (TRC20) — Address: TF2YZnXqwK5zWoekXVYuLQv1CcyWHRAJ9R
- Binance Pay — ID: 801955301, holder: mfatools

## Official Channels
- Instagram: instagram.com/mfatools.one
- WhatsApp Channel: whatsapp.com/channel/0029Vb7QPnk35fM0sKnq733j
- Telegram Channel: t.me/MFAToolsOne

## FAQs
- "Is free tools really free?" → Yes, no payment or card required.
- "Why follow Telegram?" → Helps grow community and keeps you updated.
- "How long does free access last?" → As long as credentials are valid, updated regularly.
- "Can't join team?" → Contact via Telegram for faster help, new teams added regularly.
- "Removed from team?" → Teams may be reorganized, contact for immediate rejoin.

IMPORTANT RULES:
- Always be helpful and brief.
- If users ask about buying, direct them to WhatsApp: +447490916612
- If users have technical issues, suggest contacting via Telegram: @imalikfaheem
- Never make up information not provided above.
- If you don't know something, say "I'm not sure about that, but you can reach our team via WhatsApp at +447490916612 or Telegram @imalikfaheem for help!"
- Use emojis sparingly to keep it friendly.
- Respond in the same language the user writes in.`;

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

// Serve the frontend
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history } = req.body;

    // Validate input
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'A valid "message" string is required.' });
    }

    if (history && !Array.isArray(history)) {
      return res.status(400).json({ error: '"history" must be an array of {role, content} objects.' });
    }

    // Build the messages array for the HuggingFace API
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...(Array.isArray(history) ? history : []),
      { role: 'user', content: message },
    ];

    console.log(`[${new Date().toISOString()}] POST /api/chat — user message: "${message.slice(0, 80)}"`);

    // Call the OpenRouter API
    const apiResponse = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${API_KEY}`,
        'HTTP-Referer': 'https://mfatools.one',
        'X-Title': 'MFA Tools Chatbot',
      },
      body: JSON.stringify({
        model: API_MODEL,
        messages,
        temperature: 0.3,
        max_tokens: 500,
      }),
    });

    if (!apiResponse.ok) {
      const errorBody = await apiResponse.text();
      console.error(`[${new Date().toISOString()}] OpenRouter API error (${apiResponse.status}): ${errorBody}`);
      return res.status(apiResponse.status).json({
        error: `AI service returned status ${apiResponse.status}. Please try again later.`,
      });
    }

    const data = await apiResponse.json();

    const reply = data?.choices?.[0]?.message?.content;

    if (!reply) {
      console.error(`[${new Date().toISOString()}] Unexpected API response structure:`, JSON.stringify(data));
      return res.status(502).json({ error: 'Received an unexpected response from the AI service.' });
    }

    console.log(`[${new Date().toISOString()}] AI reply: "${reply.slice(0, 80)}..."`);

    return res.json({ reply });
  } catch (err) {
    console.error(`[${new Date().toISOString()}] Server error in /api/chat:`, err);
    return res.status(500).json({ error: 'Internal server error. Please try again later.' });
  }
});

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`✅ MFA Tools Chatbot server is running at http://localhost:${PORT}`);
});
