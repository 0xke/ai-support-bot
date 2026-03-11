"use client";

import { useState, useRef, useEffect, useCallback, type FormEvent, type KeyboardEvent } from "react";
import { Send, Bot, User, Sparkles, RotateCcw, Copy, Check } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const SUGGESTIONS = [
  "How do I reset my password?",
  "What are your pricing plans?",
  "How do I cancel my subscription?",
  "I need help with my order #12345",
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, scrollToBottom]);

  const sendMessage = async (content: string) => {
    if (!content.trim() || loading) return;

    const userMessage: Message = {
      role: "user",
      content: content.trim(),
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map(({ role, content }) => ({ role, content })),
        }),
      });

      if (!res.ok) throw new Error("API request failed");

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.content,
          timestamp: new Date(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleCopy = async (text: string, index: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleNewChat = () => {
    setMessages([]);
    setInput("");
    textareaRef.current?.focus();
  };

  const formatTime = (date: Date) =>
    date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="flex flex-col h-dvh max-w-3xl mx-auto">
      {/* Header */}
      <header
        className="flex items-center justify-between px-5 py-4 border-b"
        style={{ borderColor: "var(--border-color)" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ background: "var(--accent-glow)" }}
          >
            <Sparkles className="w-5 h-5" style={{ color: "var(--accent)" }} />
          </div>
          <div>
            <h1 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              NovaCare AI
            </h1>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Customer Support Assistant
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            onClick={handleNewChat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer"
            style={{
              color: "var(--text-secondary)",
              border: "1px solid var(--border-color)",
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            New chat
          </button>
        )}
      </header>

      {/* Messages area */}
      <main className="flex-1 overflow-y-auto px-5 py-6">
        {messages.length === 0 ? (
          /* Welcome screen */
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5"
              style={{ background: "var(--accent-glow)" }}
            >
              <Bot className="w-7 h-7" style={{ color: "var(--accent)" }} />
            </div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: "var(--text-primary)" }}>
              How can I help you today?
            </h2>
            <p className="text-sm mb-8 max-w-md" style={{ color: "var(--text-secondary)" }}>
              I&apos;m NovaCare AI, your customer support assistant. Ask me about pricing, features,
              account issues, or anything else.
            </p>
            <div className="grid grid-cols-2 gap-3 w-full max-w-lg">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="text-left text-sm px-4 py-3 rounded-xl transition-colors cursor-pointer"
                  style={{
                    background: "var(--bg-secondary)",
                    border: "1px solid var(--border-color)",
                    color: "var(--text-primary)",
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Conversation */
          <div className="space-y-6">
            {messages.map((msg, i) => (
              <div key={i} className="message-enter flex gap-3">
                {/* Avatar */}
                <div
                  className="w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center mt-0.5"
                  style={{
                    background:
                      msg.role === "assistant"
                        ? "var(--accent-glow)"
                        : "var(--bg-tertiary)",
                  }}
                >
                  {msg.role === "assistant" ? (
                    <Bot className="w-4 h-4" style={{ color: "var(--accent)" }} />
                  ) : (
                    <User className="w-4 h-4" style={{ color: "var(--text-secondary)" }} />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  {/* Name + timestamp */}
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="text-xs font-semibold"
                      style={{
                        color:
                          msg.role === "assistant"
                            ? "var(--accent)"
                            : "var(--text-primary)",
                      }}
                    >
                      {msg.role === "assistant" ? "NovaCare AI" : "You"}
                    </span>
                    <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
                      {formatTime(msg.timestamp)}
                    </span>
                  </div>

                  {/* Content */}
                  <p
                    className="text-sm leading-relaxed"
                    style={{
                      color: "var(--text-primary)",
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {msg.content}
                  </p>

                  {/* Copy button for assistant */}
                  {msg.role === "assistant" && (
                    <button
                      onClick={() => handleCopy(msg.content, i)}
                      className="flex items-center gap-1 mt-2 text-xs transition-colors cursor-pointer"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {copiedIndex === i ? (
                        <>
                          <Check className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
                          <span style={{ color: "var(--accent)" }}>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}

            {/* Loading dots */}
            {loading && (
              <div className="message-enter flex gap-3">
                <div
                  className="w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center mt-0.5"
                  style={{ background: "var(--accent-glow)" }}
                >
                  <Bot className="w-4 h-4" style={{ color: "var(--accent)" }} />
                </div>
                <div className="flex items-center pt-2">
                  <div className="dot-loading flex gap-1.5">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      {/* Input area */}
      <footer className="px-5 pb-4 pt-2">
        <form
          onSubmit={handleSubmit}
          className="relative rounded-xl overflow-hidden"
          style={{
            background: "var(--bg-secondary)",
            border: "1px solid var(--border-color)",
            boxShadow: "0 -4px 20px rgba(0, 0, 0, 0.2)",
          }}
        >
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            rows={1}
            className="w-full resize-none bg-transparent px-4 py-3 pr-14 text-sm outline-none placeholder:opacity-50"
            style={{
              color: "var(--text-primary)",
            }}
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="absolute right-2 bottom-2 w-8 h-8 rounded-lg flex items-center justify-center transition-opacity cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ background: "var(--accent)" }}
          >
            <Send className="w-4 h-4 text-white" />
          </button>
        </form>
        <p className="text-center text-xs mt-3" style={{ color: "var(--text-secondary)" }}>
          Powered by DeepSeek API — AI responses may not always be accurate
        </p>
      </footer>
    </div>
  );
}
