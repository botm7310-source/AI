const $ = (id) => document.getElementById(id);
const sessionId = (() => {
  let id = localStorage.getItem("asad_session");
  if (!id) { id = crypto.randomUUID(); localStorage.setItem("asad_session", id); }
  return id;
})();
const ACCESS_KEY = localStorage.getItem("asad_access_key") || "change-this-access-key";
let busy = false;
let recognition = null;

function toast(text) {
  const el = $("toast"); el.textContent = text; el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}
function escapeHTML(value) {
  return value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function addMessage(role, text, sources=[]) {
  $("welcome").hidden = true;
  const row = document.createElement("article");
  row.className = `message ${role}`;
  const avatar = document.createElement("div"); avatar.className = "avatar";
  avatar.textContent = role === "user" ? "أ" : "A";
  const body = document.createElement("div");
  const bubble = document.createElement("div"); bubble.className = "bubble";
  bubble.textContent = text;
  body.appendChild(bubble);
  if (sources.length) {
    const list = document.createElement("div"); list.className = "message-actions";
    sources.forEach(s => {
      try {
        const url = new URL(s.url);
        if (!["http:", "https:"].includes(url.protocol)) return;
        const a = document.createElement("a"); a.href = url.href; a.target = "_blank"; a.rel = "noopener noreferrer";
        a.textContent = s.title || url.hostname; a.className = "mini-btn"; list.appendChild(a);
      } catch {}
    });
    body.appendChild(list);
  }
  if (role === "assistant") {
    const actions = document.createElement("div"); actions.className = "message-actions";
    const copy = document.createElement("button"); copy.className = "mini-btn"; copy.textContent = "نسخ الإجابة";
    copy.addEventListener("click", async () => { await navigator.clipboard.writeText(text); toast("تم نسخ الإجابة"); });
    const speak = document.createElement("button"); speak.className = "mini-btn"; speak.textContent = "استمع للإجابة";
    speak.addEventListener("click", () => speakText(text));
    actions.append(copy, speak); body.appendChild(actions);
  }
  row.append(avatar, body); $("messages").appendChild(row);
  $("chatArea").scrollTop = $("chatArea").scrollHeight;
}
function speakText(text) {
  if (!("speechSynthesis" in window)) return toast("ميزة القراءة الصوتية غير مدعومة في هذا المتصفح");
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ar-SA"; utterance.rate = 1; speechSynthesis.speak(utterance);
}
async function sendMessage(message) {
  if (busy || !message.trim()) return;
  busy = true; $("sendBtn").disabled = true;
  addMessage("user", message);
  const loading = document.createElement("article"); loading.className = "message assistant";
  loading.innerHTML = '<div class="avatar">A</div><div class="bubble" role="status">أسد يفكر الآن…</div>';
  $("messages").appendChild(loading); $("chatArea").scrollTop = $("chatArea").scrollHeight;
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {"Content-Type":"application/json", "X-App-Key":ACCESS_KEY},
      body: JSON.stringify({session_id:sessionId, message, web:$("webToggle").checked})
    });
    const data = await response.json();
    loading.remove();
    if (!response.ok) throw new Error(data.error || "حدث خطأ في الخادم");
    addMessage("assistant", data.answer, data.sources || []);
  } catch (error) {
    loading.remove(); addMessage("assistant", `عذراً، ${error.message}\nتأكد من تشغيل الخادم وإعداد مفتاح API.`);
  } finally { busy = false; $("sendBtn").disabled = false; $("promptInput").focus(); }
}
$("chatForm").addEventListener("submit", e => {
  e.preventDefault(); const value = $("promptInput").value.trim();
  if (!value) return; $("promptInput").value = ""; $("promptInput").style.height = "auto"; sendMessage(value);
});
$("promptInput").addEventListener("input", e => { e.target.style.height="auto"; e.target.style.height=Math.min(e.target.scrollHeight,130)+"px"; });
$("promptInput").addEventListener("keydown", e => { if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("chatForm").requestSubmit();} });
$("newChatBtn").addEventListener("click", () => {
  localStorage.setItem("asad_session", crypto.randomUUID());
  location.reload();
});
$("clearBtn").addEventListener("click", async () => {
  if (!confirm("مسح ذاكرة ومحادثات هذه الجلسة؟")) return;
  try {
    await fetch("/api/memories",{method:"DELETE",headers:{"Content-Type":"application/json","X-App-Key":ACCESS_KEY},body:JSON.stringify({session_id:sessionId})});
    $("messages").replaceChildren(); $("welcome").hidden=false; toast("تم مسح ذاكرة هذه الجلسة");
  } catch { toast("تعذر مسح الذاكرة"); }
});
document.querySelectorAll(".suggestion").forEach(b=>b.addEventListener("click",()=>sendMessage(b.dataset.prompt)));
$("menuBtn").addEventListener("click",()=>$("sidebar").classList.toggle("open"));

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  recognition = new SpeechRecognition(); recognition.lang="ar-IQ"; recognition.interimResults=false; recognition.maxAlternatives=1;
  recognition.onresult = e => { $("promptInput").value=e.results[0][0].transcript; };
  recognition.onerror = () => toast("تعذر التقاط الصوت؛ تحقق من إذن الميكروفون");
  recognition.onend = () => $("micBtn").classList.remove("listening");
  $("micBtn").addEventListener("click",()=>{
    try { recognition.start(); $("micBtn").classList.add("listening"); toast("تحدث الآن…"); }
    catch { recognition.stop(); }
  });
} else {
  $("micBtn").disabled=true; $("voiceHint").textContent="الإملاء الصوتي غير مدعوم في هذا المتصفح";
  $("micBtn").title="المتصفح لا يدعم التعرف على الصوت";
}
