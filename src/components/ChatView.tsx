import React, { useEffect, useRef, useState } from 'react';
import { Bot, CalendarPlus, Send, Trash2, User } from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { useLanguage } from '../i18n/LanguageContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { ChatMessage, UserProfile } from '../types';

interface ChatViewProps {
  user: UserProfile | null;
  authReady: boolean;
  onBookShortcut?: () => void;
}

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function renderFormattedMessage(text: string): React.ReactNode {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-start">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        if (/^[*•-]\s+/.test(trimmed)) {
          return (
            <div key={idx} className="flex items-start gap-2 ps-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-60" />
              <span>{renderInlineBold(trimmed.replace(/^[*•-]\s+/, ''))}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInlineBold(trimmed)}</p>;
      })}
    </div>
  );
}

export const ChatView: React.FC<ChatViewProps> = ({ user, authReady, onBookShortcut }) => {
  const { lang, isRTL, t } = useLanguage();
  const [historyMessages, setHistoryMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const welcomeMessage: ChatMessage = {
    id: 'welcome',
    role: 'assistant',
    text: t.chat.welcome,
  };

  const messages = [welcomeMessage, ...historyMessages];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [historyMessages, loading]);

  useEffect(() => {
    if (!authReady || !user) {
      setHistoryMessages([]);
      return;
    }

    let cancelled = false;
    const loadHistory = async () => {
      const path = 'chatMessages';
      try {
        const q = query(
          collection(db, path),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'asc'),
          limit(40)
        );
        const snap = await getDocs(q);
        if (cancelled) return;
        if (!snap.empty) {
          const loaded: ChatMessage[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              role: data.role === 'user' ? 'user' : 'assistant',
              text: String(data.text ?? ''),
            };
          });
          setHistoryMessages(loaded);
        }
      } catch (err) {
        if (!cancelled) {
          console.warn('Could not load chat history:', err);
        }
      }
    };
    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `local_u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const nextHistory = [...historyMessages, userMsg];
    setHistoryMessages(nextHistory);
    setInput('');
    setLoading(true);

    if (user) {
      try {
        await addDoc(collection(db, 'chatMessages'), {
          userId: user.uid,
          role: 'user',
          text: trimmed.slice(0, 4000),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        if (err instanceof Error && err.message.includes('permission')) {
          handleFirestoreError(err, OperationType.CREATE, 'chatMessages');
        }
      }
    }

    try {
      const historyPayload = nextHistory
        .slice(-10)
        .map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload.slice(0, -1),
          lang,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || t.chat.errorFallback);
      }

      const replyText = String(data.reply ?? '').trim();
      const assistantMsg: ChatMessage = {
        id: `local_a_${Date.now()}`,
        role: 'assistant',
        text: replyText,
      };
      setHistoryMessages((prev) => [...prev, assistantMsg]);

      if (user && replyText) {
        try {
          await addDoc(collection(db, 'chatMessages'), {
            userId: user.uid,
            role: 'assistant',
            text: replyText.slice(0, 4000),
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          if (err instanceof Error && err.message.includes('permission')) {
            handleFirestoreError(err, OperationType.CREATE, 'chatMessages');
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.chat.errorFallback);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = async () => {
    setHistoryMessages([]);
    setError(null);
    if (!user) return;
    try {
      const q = query(
        collection(db, 'chatMessages'),
        where('userId', '==', user.uid),
        limit(40)
      );
      const snap = await getDocs(q);
      await Promise.all(snap.docs.map((d) => deleteDoc(doc(db, 'chatMessages', d.id))));
    } catch (err) {
      console.warn('Could not clear saved chat messages:', err);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <section className="mx-auto max-w-4xl flex flex-col h-[calc(100vh-11rem)] md:h-[calc(100vh-9rem)] min-h-[480px] rounded-3xl bg-white dark:bg-[#121E1D] border border-[#DCE7E4] dark:border-[#243836] overflow-hidden">
      {/* Chat Header */}
      <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#ECF2F0] dark:border-[#1E302E] bg-white dark:bg-[#121E1D]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#E6F4F1] dark:bg-[#13312E] text-[#0F766E] dark:text-[#5EEAD4]">
            <Bot className="w-5 h-5" />
          </div>
          <div className="min-w-0 text-start">
            <h2 className="text-base font-bold text-[#0F2624] dark:text-[#ECF4F3] truncate">{t.chat.title}</h2>
            <p className="text-xs text-[#4E6562] dark:text-[#9AB2AF] truncate">{t.chat.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onBookShortcut && (
            <button
              type="button"
              onClick={onBookShortcut}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-[#E6F4F1] dark:bg-[#13312E] px-3 py-2 text-xs font-semibold text-[#0F766E] dark:text-[#5EEAD4] hover:bg-[#0F766E] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <CalendarPlus className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{t.chat.bookShortcut}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleClearChat}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-[#4E6562] dark:text-[#9AB2AF] hover:bg-[#ECF2F0] dark:hover:bg-[#1A2B29] hover:text-[#0F2624] dark:hover:text-[#ECF4F3] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{t.chat.clearChat}</span>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F6F9F8] dark:bg-[#0B1413]/60 dark:bg-[#0E1918]/70">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                  isUser ? 'bg-[#0F2624] text-white' : 'bg-[#E6F4F1] dark:bg-[#13312E] text-[#0F766E] dark:text-[#5EEAD4]'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed text-start ${
                  isUser
                    ? 'bg-[#0F766E] text-white whitespace-pre-wrap'
                    : 'bg-white dark:bg-[#121E1D] text-[#0F2624] dark:text-[#ECF4F3] border border-[#DCE7E4] dark:border-[#243836]'
                }`}
              >
                {isUser ? msg.text : renderFormattedMessage(msg.text)}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E6F4F1] dark:bg-[#13312E] text-[#0F766E] dark:text-[#5EEAD4]">
              <Bot className="w-4 h-4" />
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#121E1D] border border-[#DCE7E4] dark:border-[#243836] px-4 py-3 text-sm text-[#4E6562] dark:text-[#9AB2AF]">
              {t.chat.loading}
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-[#FEF3C7] dark:bg-[#422006]/40 border border-[#F59E0B]/30 px-4 py-3 text-sm text-[#92400E] dark:text-[#FCD34D] text-start">
            {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Quick suggestions */}
      {historyMessages.length === 0 && (
        <div className="px-5 py-2.5 bg-white dark:bg-[#121E1D] border-t border-[#ECF2F0] dark:border-[#1E302E] flex gap-2 overflow-x-auto">
          {t.chat.quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="min-h-[38px] shrink-0 rounded-xl border border-[#DCE7E4] dark:border-[#243836] bg-[#F6F9F8] dark:bg-[#0B1413] px-3.5 py-1.5 text-xs font-medium text-[#0F2624] dark:text-[#ECF4F3] hover:border-[#0F766E]/50 dark:hover:border-[#2DD4BF]/50 hover:bg-[#E6F4F1] dark:bg-[#13312E]/50 dark:bg-[#13312E]/50 transition-colors cursor-pointer whitespace-nowrap"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="p-4 bg-white dark:bg-[#121E1D] border-t border-[#ECF2F0] dark:border-[#1E302E] flex items-center gap-3"
      >
        <input
          type="text"
          value={input}
          maxLength={2000}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.chat.inputPlaceholder}
          className="flex-1 min-h-[48px] rounded-xl border border-[#DCE7E4] dark:border-[#243836] bg-[#F6F9F8] dark:bg-[#0B1413] px-4 text-sm text-[#0F2624] dark:text-[#ECF4F3] text-start focus:border-[#0F766E] focus:bg-white dark:focus:bg-[#121E1D] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label={t.chat.sendAria}
          className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl bg-[#0F766E] text-white hover:bg-[#0B5D57] disabled:opacity-50 transition-colors cursor-pointer shrink-0"
        >
          <Send className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
        </button>
      </form>
    </section>
  );
};
