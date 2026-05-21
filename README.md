# MFA Tools — AI Support Chatbot 🤖

A premium AI-powered support chatbot for [mfatools.one](https://mfatools.one) built with Node.js, Express, and Groq AI (Llama 3.3 70B). Features a stunning glassmorphism widget that matches the MFA Tools brand aesthetic.

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)
![Groq](https://img.shields.io/badge/Groq_AI-Llama_3.3-ff5f1f)

## ✨ Features

- 🧠 **AI-Powered** — Uses Groq's Llama 3.3 70B for fast, intelligent responses
- 🎨 **Premium Design** — Glassmorphism widget with dark theme & orange accents
- 📱 **Mobile Responsive** — Full-screen on phones, floating widget on desktop
- 💬 **Context-Aware** — Tracks conversation history (last 10 messages)
- ⚡ **Fast** — Groq delivers responses in milliseconds
- 🔒 **Secure** — API key stays server-side, never exposed to browser
- 📦 **Zero Dependencies** — Widget is pure vanilla JS (no React/Vue needed)
- ♿ **Accessible** — ARIA labels, keyboard navigation, reduced motion support

## 📁 Project Structure

```
mfa-support-bot/
├── server.js                 # Express backend (Groq API proxy)
├── package.json              # Dependencies
├── .gitignore
├── README.md
└── public/
    ├── index.html            # Demo page
    ├── chatbot-widget.css    # Widget styles (glassmorphism)
    └── chatbot-widget.js     # Widget logic (vanilla JS IIFE)
```

## 🚀 Deployment Guide

### ⚙️ Environment Variable (Required)

Before deploying, you need to set **one environment variable** on your cloud host:

| Variable | Value |
|----------|-------|
| `GROQ_API_KEY` | Your Groq API key (get one at [console.groq.com](https://console.groq.com)) |

> `PORT` is auto-set by most cloud hosts — no need to configure it.

---

### Deploy on Railway (Recommended)

1. Fork or clone this repo
2. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub Repo**
3. Select this repository
4. Go to **Variables** tab → Add: `GROQ_API_KEY` = `your_groq_api_key_here`
5. Railway auto-detects Node.js — click **Deploy**
6. Get your public URL from **Settings** → **Networking** → **Generate Domain**

### Deploy on Render

1. Go to [render.com](https://render.com) → **New** → **Web Service**
2. Connect your GitHub repo
3. Configure:
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Environment:** Node
4. Click **Create Web Service**
5. Your bot will be live at `your-app.onrender.com`

### Deploy on Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the project directory
3. Follow the prompts
4. Your bot is live!

### Deploy on VPS (DigitalOcean, AWS, etc.)

```bash
# Clone the repo
git clone https://github.com/TheMalikFaheem/mfa-support-bot.git
cd mfa-support-bot

# Install dependencies
npm install

# Start the server
node server.js

# Or use PM2 for production
npm install -g pm2
pm2 start server.js --name mfa-chatbot
```

## 🔗 Embed on Your Website

Once deployed, add these two lines before `</body>` on every page of mfatools.one:

```html
<link rel="stylesheet" href="https://YOUR-DEPLOYED-URL/chatbot-widget.css">
<script src="https://YOUR-DEPLOYED-URL/chatbot-widget.js"></script>
```

> **Note:** If hosting widget files separately from the API, update `apiEndpoint` in `chatbot-widget.js` to your full API URL (e.g., `https://your-bot.up.railway.app/api/chat`).

## 🛠️ API Reference

### `POST /api/chat`

**Request:**
```json
{
  "message": "How much is Kanwa Pro?",
  "history": [
    { "role": "user", "content": "Hello" },
    { "role": "assistant", "content": "Hi! How can I help?" }
  ]
}
```

**Response:**
```json
{
  "reply": "Kanwa Pro Lifetime is just $6 (40% off from $10)! It includes lifetime access on your own email, 100% private access, one year warranty, and an official invoice. To buy, contact us via WhatsApp at +447490916612 📱"
}
```

## 🎮 Widget JavaScript API

```js
// Open the chatbot
window.MFAChatbot.open();

// Close the chatbot
window.MFAChatbot.close();

// Toggle open/close
window.MFAChatbot.toggle();

// Toggle sound notifications
window.MFAChatbot.toggleSound();
```

## 📄 License

© 2023-2026 MFA Tools Global. All rights reserved.
