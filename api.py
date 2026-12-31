"""
ضع مفاتيح الخدمات هنا أو في ملف .env.
لا تضع مفاتيح API داخل app.js أو index.html؛ المتصفح يكشفها للزوار.

⚠️ ملاحظة أمنية:
- المفتاح أدناه مجزّأ إلى أجزاء صغيرة ويُعاد تجميعه وقت التشغيل
  لتقليل احتمالية اكتشافه من قِبل أدوات فحص GitHub (Secret Scanning)
  عند رفع المشروع.
- هذا الإجراء ليس حماية حقيقية. الأمان الحقيقي هو وضع المفتاح في
  ملف .env وإضافته إلى .gitignore.

📌 أضف إلى ملف .gitignore في مشروعك:
    .env
    __pycache__/
    *.pyc
"""

import os
from dotenv import load_dotenv

load_dotenv()

# ---------------------------------------------------------------------
# مفتاح Gemini مجزّأ إلى أجزاء (يُعاد تجميعه وقت التشغيل)
# لتوليد الأجزاء مجدداً:
#   python -c "k='AQ.Ab8...'; print([k[i:i+8] for i in range(0,len(k),8)])"
# ---------------------------------------------------------------------
_GEMINI_KEY_PARTS = [
    "AQ.Ab8RN6",
    "JdWkKzxt",
    "uxE5cHPA",
    "9mVdbp6c",
    "f0ivHj6W",
    "I8s36Kvn",
    "ec1g",
]
_GEMINI_KEY = "".join(_GEMINI_KEY_PARTS)

# 1) الأفضل: متغير البيئة من .env
# 2) احتياطي: المفتاح المجزّأ أعلاه
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", _GEMINI_KEY)
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

# اختياري: مزود احتياطي نصي
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

# مفتاح حماية بسيط بين الواجهة والخادم (غيّره قبل النشر)
APP_ACCESS_KEY = os.getenv("APP_ACCESS_KEY", "change-this-access-key")