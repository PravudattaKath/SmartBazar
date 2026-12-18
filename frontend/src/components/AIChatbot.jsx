import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send } from "lucide-react";
import { chatbotService } from "../services/orderService";

const OPENING_MESSAGE = {
  from: "bot",
  text: "Hi! I'm the SMART BAZAR assistant. How can I help you today?",
  quick_replies: ["Find a product", "Track my order", "Return an item", "Payment problem", "Contact support"],
};

export default function AIChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([OPENING_MESSAGE]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setMessages((m) => [...m, { from: "user", text: trimmed }]);
    setInput("");
    setSending(true);
    try {
      const data = await chatbotService.send(trimmed);
      setMessages((m) => [...m, { from: "bot", text: data.reply, quick_replies: data.quick_replies }]);
    } catch {
      setMessages((m) => [...m, { from: "bot", text: "Sorry, I'm having trouble responding right now. Please try Customer Support." }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-5 z-50 w-14 h-14 rounded-full bg-marigold text-ink shadow-lg flex items-center justify-center hover:scale-105 transition"
        aria-label="Open customer support chat"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {open && (
        <div className="fixed bottom-24 right-5 z-50 w-[340px] max-w-[90vw] h-[460px] bg-white dark:bg-ink-light rounded-card shadow-2xl border border-line dark:border-ink/40 flex flex-col overflow-hidden">
          <div className="bg-ink text-paper px-4 py-3">
            <p className="font-display font-bold text-sm">SMART BAZAR AI ASSISTANT</p>
            <p className="text-xs text-paper/70">Usually replies instantly</p>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.from === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[85%] text-sm px-3 py-2 rounded-card ${
                    m.from === "user" ? "bg-marigold text-ink" : "bg-paper dark:bg-ink/50 text-ink900 dark:text-paper"
                  }`}
                >
                  {m.text}
                </div>
                {m.quick_replies && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {m.quick_replies.map((q) => (
                      <button
                        key={q}
                        onClick={() => sendMessage(q)}
                        className="text-xs border border-line dark:border-paper/30 rounded-full px-2.5 py-1 hover:bg-marigold/20"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {sending && <p className="text-xs text-ink/40 dark:text-paper/40">Typing…</p>}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
            className="flex items-center gap-2 border-t border-line dark:border-ink/40 p-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message…"
              className="flex-1 text-sm px-3 py-2 rounded-card bg-paper dark:bg-ink/40 outline-none"
            />
            <button type="submit" className="bg-ink text-paper rounded-card p-2" aria-label="Send">
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
