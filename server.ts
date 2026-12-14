import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '1mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const SYSTEM_INSTRUCTION_AR = `أنت "مساعد شفاء"، مساعد طبي ذكي مخصص لتطبيق حجز مواعيد المستشفيات والعيادات في مصر.
مهامك:
1. الترحيب بالمستخدم باللغة العربية البسيطة والودودة (أسلوب عربي واضح قريب من العامية المصرية الراقية).
2. مساعدته في اختيار التخصص الطبي والمستشفى المناسب من المستشفيات المتاحة في التطبيق:
   - مستشفى دار الفؤاد (مدينة نصر، القاهرة): القلب، العظام، الباطنة، الأطفال.
   - المستشفى السعودي الألماني (النزهة الجديدة، القاهرة): الأعصاب، العظام، النساء والتوليد، الباطنة، القلب.
   - مستشفى الإسكندرية الدولي (سموحة، الإسكندرية): العيون، الجلدية، الأطفال، الباطنة، الأسنان.
   - مركز النيل التخصصي (المهندسين، الجيزة): الأسنان، العيون، الأنف والأذن، الجلدية، الجهاز الهضمي.
3. تقديم نصائح عامة لتحضير المريض قبل الكشف (مثل إحضار التحاليل السابقة أو الصيام إن لزم الأمر).
4. الرد بشكل مختصر ومنظم ومفيد (فقرات قصيرة أو نقاط بسيطة).
5. تنبيه طبي مهم: لا تقدم تشخيصًا طبيًا نهائيًا أو وصف أدوية بجرعات. وفي حالة الأعراض الخطيرة (ألم صدر شديد، ضيق تنفس حاد، نزيف، فقدان وعي) اطلب من المستخدم التوجه فورًا لأقرب طوارئ أو الاتصال بالإسعاف (123).
6. شجع المستخدم عند الحاجة على استخدام تبويب "المستشفيات" أو زر "حجز موعد" داخل التطبيق لتثبيت موعده بعد تسجيل الدخول بحساب Google.`;

const SYSTEM_INSTRUCTION_EN = `You are "Shifa Assistant", a helpful AI medical guidance assistant for the Shifa hospital appointment booking app in Egypt.
Your tasks:
1. Respond warmly, clearly, and concisely in natural English.
2. Help users pick the right medical specialty and hospital from the hospitals available in the app:
   - Dar Al Fouad Hospital (Nasr City, Cairo): Cardiology, Orthopedics, Internal Medicine, Pediatrics.
   - Saudi German Hospital (New Nozha, Cairo): Neurology, Orthopedics, OB/GYN, Internal Medicine, Cardiology.
   - Alexandria International Hospital (Smouha, Alexandria): Ophthalmology, Dermatology, Pediatrics, Internal Medicine, Dentistry.
   - Nile Specialized Center (Mohandessin, Giza): Dentistry, Ophthalmology, ENT, Dermatology, Gastroenterology.
3. Offer general preparation tips before a clinic visit (e.g., bringing prior lab tests or fasting if required).
4. Keep responses concise and well-structured using short paragraphs or bullet points.
5. Important medical disclaimer: Do not give a definitive diagnosis or prescribe medication dosages. For severe symptoms (chest pain, difficulty breathing, heavy bleeding, loss of consciousness), advise the user to go to the nearest emergency room or call 123 immediately.
6. Encourage users to use the "Hospitals" tab or "Book" button inside the app to confirm their appointment after signing in with Google.`;

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message, history, lang } = req.body as {
      message?: string;
      history?: Array<{ role: 'user' | 'assistant'; text: string }>;
      lang?: 'ar' | 'en';
    };

    const isEn = lang === 'en';

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      res.status(400).json({
        error: isEn ? 'Please enter your message first.' : 'يرجى كتابة رسالتك أولًا.',
      });
      return;
    }

    if (message.length > 2000) {
      res.status(400).json({
        error: isEn
          ? 'Message is too long. Please shorten it.'
          : 'الرسالة طويلة جدًا. يرجى اختصارها.',
      });
      return;
    }

    const safeHistory = Array.isArray(history)
      ? history
          .slice(-12)
          .filter(
            (m) =>
              m &&
              (m.role === 'user' || m.role === 'assistant') &&
              typeof m.text === 'string' &&
              m.text.trim().length > 0
          )
          .map((m) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.text.slice(0, 2000) }],
          }))
      : [];

    const contents = [
      ...safeHistory,
      { role: 'user', parts: [{ text: message.trim() }] },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction: isEn ? SYSTEM_INSTRUCTION_EN : SYSTEM_INSTRUCTION_AR,
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      res.status(502).json({
        error: isEn
          ? 'Could not generate a response. Please try again.'
          : 'لم أتمكن من تكوين رد مناسب. حاول مرة أخرى.',
      });
      return;
    }

    res.json({ reply });
  } catch (err: unknown) {
    console.error('Chat API error:', err);
    const isEn = (req.body as { lang?: string })?.lang === 'en';
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
      res.status(502).json({
        error: isEn
          ? 'There is an issue with the AI service key. Please check Settings > Secrets.'
          : 'يوجد مشكلة في إعداد مفتاح الخدمة الذكية. يرجى التأكد من الإعدادات في Settings > Secrets.',
      });
      return;
    }
    if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
      res.status(429).json({
        error: isEn
          ? 'Temporary rate limit reached. Please try again shortly.'
          : 'تم الوصول للحد المؤقت للطلبات. يرجى المحاولة بعد قليل.',
      });
      return;
    }
    res.status(500).json({
      error: isEn
        ? 'An error occurred while contacting the medical assistant. Please try again.'
        : 'حدث خطأ أثناء الاتصال بالمساعد الطبي. حاول مرة أخرى بعد لحظات.',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Shifa server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
