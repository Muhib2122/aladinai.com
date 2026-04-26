# 🧞 Aladdin AI v3.0

**Aladdin AI v3.0** is an Enterprise-grade, ChatGPT-style AI web application powered by **Groq Cloud (Llama-3.3-70b)** and **Pollinations AI** for high-quality image generation.

## ✨ Key Features
- **Modern UI**: Clean dark theme with a sidebar, responsive design, and smooth animations using `motion`.
- **High-Performance AI**: Powered by Groq's high-speed inference engine with `llama-3.3-70b-versatile`.
- **Photorealistic Images**: Integrated with Pollinations AI for photorealistic, high-detail image generation via simple natural language prompts.
- **Secure Auth**: Professional Login/OTP system using **EmailJS**.
- **Chat Persistence**: Conversations are saved locally to `localStorage`.
- **Markdown Support**: Renders code blocks, tables, and formatted text effectively.
- **Enterprise Design**: Branding featuring the Genie emoji (🧞) and premium typography.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Groq API Key (Included in `.env.example`)
- EmailJS Service credentials

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/aladdin-ai-v3.git
   cd aladdin-ai-v3
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy the keys from `.env.example` to your deployment environment or a `.env` file.
   - `GROQ_API_KEY`: Provided in the source code.
   - `VITE_EMAILJS_SERVICE_ID`: `service_d7q8v4o`
   - `VITE_EMAILJS_TEMPLATE_ID`: `template_9nrhdsl`
   - `VITE_EMAILJS_PUBLIC_KEY`: `5IDeLAjB6gy610xIB`

4. **Run the application**:
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`.

## 🛠 Tech Stack
- **Frontend**: React 19, Tailwind CSS 4, Motion/React, Lucide Icons.
- **Backend**: Node.js, Express (API Proxy for Groq).
- **Inference**: Groq Cloud SDK.
- **Auth**: EmailJS Browser SDK.
- **Styling**: Tailwind CSS + Custom Dark Theme.

## 🧞 Branding & Design
The "Genie" aesthetic is carried throughout the app using the 🧞 emoji. The UI is designed for maximum clarity and technical precision, following "Enterprise-grade" standards.

## 📦 Deployment
This app is ready for deployment on platforms like:
- **Cloud Run / Docker**: Use the provided `package.json` scripts.
- **Vercel / Netlify**: Note that this is a full-stack App (Express + Vite). Ensure your platform supports Node.js serverless functions or use a dedicated Node.js host.

## 📜 License
Apache-2.0
