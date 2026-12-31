"""
ضع مفاتيح الخدمات هنا أو في ملف .env.
لا تضع مفاتيح API داخل app.js أو index.html؛ المتصفح يكشفها للزوار.
"""
import os
from dotenv import load_dotenv

load_dotenv()

# ضع مفتاح Gemini في .env أو استبدل القيمة التالية بمفتاحك محلياً.
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "AQ.Ab8RN6JdWkKzxtuxE5cHPA9mVdbp6cf0ivHj6WI8s36Kvnec1g")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

# اختياري: مزود احتياطي نصي
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

# مفتاح حماية بسيط بين الواجهة والخادم (غيّره قبل النشر)
APP_ACCESS_KEY = os.getenv("APP_ACCESS_KEY", "change-this-access-key")
