"use client";
import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send } from "lucide-react";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([{ role: "bot", text: "Halo! Ada yang bisa saya bantu terkait Nusa Indo Tech?" }]);
  const [isLoading, setIsLoading] = useState(false);

  // 1. Ref untuk mendeteksi seluruh area chatbot (Tombol + Jendela Chat)
  const chatbotRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Session ID tetap (ID statis)
  const [sessionId] = useState(() => `session-${Math.random().toString(36).substr(2, 9)}`);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // 2. LOGIKA CLIK OUTSIDE: Menutup chatbot jika klik di luar area chatbotRef
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Jika chatbot terbuka DAN yang diklik bukan bagian dari chatbotRef
      if (isOpen && chatbotRef.current && !chatbotRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    // Pasang listener klik ke seluruh halaman
    document.addEventListener("mousedown", handleClickOutside);
    
    return () => {
      // Bersihkan listener saat komponen dilepas (unmount)
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch("http://localhost:5678/webhook/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: input,
          sessionId: sessionId 
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) throw new Error("Server Response Error");

      const data = await response.json();
      setMessages((prev) => [...prev, { role: "bot", text: data.response || "Maaf, saya sedang gangguan." }]);
    } catch (error: any) {
      if (error.name === "AbortError") {
        setMessages((prev) => [...prev, { role: "bot", text: "Maaf, AI butuh waktu lebih lama. Silakan coba lagi." }]);
      } else {
        setMessages((prev) => [...prev, { role: "bot", text: "Gagal terhubung ke server." }]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    /* 3. Pasang ref={chatbotRef} di sini untuk memantau klik */
    <div ref={chatbotRef} className="fixed bottom-6 right-6 z-[60]">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="bg-yellow-500 hover:bg-yellow-600 text-white p-4 rounded-full shadow-lg transition-all"
      >
        {isOpen ? <X size={28} /> : <MessageCircle size={28} />}
      </button>

      {isOpen && (
        <div className="absolute bottom-16 right-0 w-80 md:w-96 bg-white border border-gray-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          <div className="bg-[#1d1d1f] p-5 text-white font-bold text-lg">Nusa Indo AI Assistant</div>
          
          <div className="h-96 overflow-y-auto p-4 space-y-4 bg-gray-50 flex flex-col">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] p-4 rounded-2xl text-base ${
                  msg.role === "user" ? "bg-yellow-500 text-white" : "bg-white border border-gray-200 text-gray-800"
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 p-3 rounded-2xl text-sm text-gray-400 animate-pulse">
                  Bot sedang mengetik...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-gray-100 flex gap-2 bg-white">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Tanya layanan kami..."
              className="flex-1 bg-gray-100 rounded-full px-5 py-3 text-base focus:outline-none"
            />
            <button onClick={handleSend} className="text-yellow-500 p-2 hover:scale-110 transition-transform">
              <Send size={24} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}