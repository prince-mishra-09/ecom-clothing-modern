import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../../context/StoreContext';
import { askAiStylist, isLiveAiConfigured } from '../../services/aiStylist';
import { formatINR } from '../../services/filterEngine';

const SUGGESTIONS = [
  'Black boxy hoodie under ₹2,500',
  'Waffle archive full sleeve',
  'Baggy sweatpants',
  'Reset everything',
];

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export const AiStylistWidget: React.FC = () => {
  const {
    aiOpen,
    setAiOpen,
    aiMessages,
    addAiMessage,
    filters,
    products,
    applyAiPreferences,
    aiFilterState,
    clearAiFilters,
    navigateProduct,
  } = useStore();

  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const liveMode = isLiveAiConfigured();

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    if (win.SpeechRecognition || win.webkitSpeechRecognition) setVoiceSupported(true);
  }, []);

  useEffect(() => {
    if (aiOpen) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages, thinking, aiOpen]);

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || thinking) return;
    setInput('');
    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user' as const,
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    addAiMessage(userMsg);
    setThinking(true);
    try {
      const history = [...aiMessages, userMsg].map((m) => ({ role: m.role, content: m.content }));
      const res = await askAiStylist(text, filters, products, history);
      const hasFilters =
        Boolean(res.extracted.reset) ||
        Boolean(res.extracted.categories?.length) ||
        Boolean(res.extracted.colors?.length) ||
        Boolean(res.extracted.fit?.length) ||
        Boolean(res.extracted.occasions?.length) ||
        res.extracted.maxPrice !== undefined;
      if (hasFilters) applyAiPreferences(res.extracted, true);
      addAiMessage({
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        appliedFilters: res.extracted,
        matchedProductIds: res.matchedProducts.map((p) => p.id),
        isDemo: res.isDemo,
      });
    } finally {
      setThinking(false);
    }
  };

  const toggleVoice = () => {
    if (!voiceSupported) return;
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechAPI = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechAPI) return;
    const rec = new SpeechAPI();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      const t = e.results?.[0]?.[0]?.transcript;
      if (t) setInput(t);
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  return (
    <AnimatePresence>
      {aiOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAiOpen(false)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px]"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="WYBE AI Style Engine"
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 36 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed inset-x-0 bottom-0 z-50 flex h-[86vh] flex-col rounded-t-[26px] border border-[#F5F2EB]/14 bg-[#141413] text-[#F5F2EB] shadow-2xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:top-5 sm:h-auto sm:w-[410px] sm:rounded-[26px]"
          >
            <div className="flex items-center justify-between border-b border-[#F5F2EB]/10 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C8F169] text-[#111111]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold uppercase">WYBE AI Stylist</h2>
                  <p className="text-[11px] text-[#A6A39B]">
                    {liveMode ? 'Live Gemini AI Connected' : 'Local Style Filter Mode'}
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => setAiOpen(false)} aria-label="Close AI Stylist">
                <X className="h-5 w-5 text-[#A6A39B]" />
              </button>
            </div>

            {aiFilterState.active && (
              <div className="flex items-center justify-between border-b border-[#F5F2EB]/8 bg-[#1B1B1B] px-5 py-2 text-[11px]">
                <span className="text-[#C8F169]">Live AI filter active</span>
                <button
                  type="button"
                  onClick={clearAiFilters}
                  className="inline-flex items-center gap-1 font-bold text-[#F5F2EB] hover:text-[#C8F169]"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
              {aiMessages.map((msg) => {
                const isUser = msg.role === 'user';
                const cards = (msg.matchedProductIds || [])
                  .map((id) => products.find((p) => p.id === id))
                  .filter((p): p is NonNullable<typeof p> => Boolean(p));
                return (
                  <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed ${
                        isUser
                          ? 'bg-[#C8F169] text-[#111111] font-medium'
                          : 'border border-[#F5F2EB]/10 bg-[#1B1B1B] text-[#F5F2EB]'
                      }`}
                    >
                      {msg.content}
                    </div>
                    {!isUser && cards.length > 0 && (
                      <div className="mt-2 grid w-full grid-cols-2 gap-2">
                        {cards.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setAiOpen(false);
                              navigateProduct(item.slug);
                            }}
                            className="flex items-center gap-2 rounded-xl border border-[#F5F2EB]/10 bg-[#1B1B1B] p-2 text-left hover:border-[#C8F169]"
                          >
                            <img src={item.image} alt={item.name} className="h-11 w-9 rounded object-cover" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[10.5px] font-bold uppercase text-[#F5F2EB]">{item.name}</p>
                              <p className="text-[11px] font-bold text-[#C8F169]">{formatINR(item.price)}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              {thinking && <p className="text-[12px] text-[#C8F169]">Scanning the WYBE drop...</p>}
              <div ref={endRef} />
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar border-t border-[#F5F2EB]/8 px-5 py-2.5">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleSend(s)}
                  className="shrink-0 rounded-full border border-[#F5F2EB]/14 bg-[#1B1B1B] px-3 py-1 text-[11px] text-[#D8D0C2] hover:border-[#C8F169]"
                >
                  {s}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2 border-t border-[#F5F2EB]/10 px-4 py-3.5"
            >
              {voiceSupported && (
                <button
                  type="button"
                  onClick={toggleVoice}
                  aria-label="Voice input"
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${
                    listening
                      ? 'border-[#C8F169] bg-[#C8F169] text-[#111111]'
                      : 'border-[#F5F2EB]/14 bg-[#1B1B1B] text-[#F5F2EB]'
                  }`}
                >
                  {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
              )}
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask for hoodies, waffle, colour, budget..."
                className="flex-1 rounded-full border border-[#F5F2EB]/14 bg-[#1B1B1B] px-4 py-2.5 text-[13px] text-[#F5F2EB] placeholder:text-[#A6A39B]/60 focus:border-[#C8F169] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || thinking}
                aria-label="Send"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C8F169] text-[#111111] disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
