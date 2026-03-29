import { useState, useRef, useEffect } from "react";
import {
  BotIcon,
  CryptoIcon,
  CodeIcon,
  SendIcon,
  SparkleIcon,
  LinkIcon,
} from "./component/icon";

import ReactMarkdown from "react-markdown";

type Tab = "chatbot" | "crypto" | "refactor";
const RAGAPP = "http://127.0.0.1:8080";
const CRYPTOAGENT = "http://127.0.0.1:8000";

const tabs = [
  {
    id: "chatbot" as Tab,
    label: "ChatBot AI",
    shortLabel: "ChatBot",
    icon: <BotIcon />,
    color: "#6366f1",
    bg: "#eef2ff",
    desc: "RAG-powered assistant that retrieves context from your indexed pages and answers questions accurately.",
    tech: "RAG Pipeline",
  },
  {
    id: "crypto" as Tab,
    label: "Crypto Analyst",
    shortLabel: "Crypto",
    icon: <CryptoIcon />,
    color: "#f59e0b",
    bg: "#fffbeb",
    desc: "LangChain agent that fetches live market data, analyses trends, and provides actionable insights.",
    tech: "LangChain Agent",
  },
  {
    id: "refactor" as Tab,
    label: "Code Refactor",
    shortLabel: "Refactor",
    icon: <CodeIcon />,
    color: "#10b981",
    bg: "#ecfdf5",
    desc: "LangGraph agent that reviews your Python code, suggests improvements, and rewrites it cleanly.",
    tech: "LangGraph",
  },
];

type Message = { role: "user" | "ai"; text: string; isIndex?: boolean };

const placeholders: Record<Tab, string> = {
  chatbot: "Ask a question or type / for commands…",
  crypto: "e.g. What is the BTC trend this week?",
  refactor: "",
};

// ── Backend integration placeholders ─────────────────────────────────────────
async function callChatbotAPI(message: string): Promise<string> {
  // TODO: replace with real RAG backend call
  // Example:
  const res = await fetch(`${RAGAPP}/ai/question`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: "123", question: message }),
  });
  if (!res.ok) return "Internal server Error";
  const data = await res.json();
  return data.answer;
}

async function indexURL(url: string) {
  const res = await fetch(`${RAGAPP}/ai/index`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: "123", url: url }),
  });
  if (!res.ok) return "Indexing Failed";
  const data = await res.json();
  return data.message;
}

async function callCryptoAPI(message: string) {
  const res = await fetch(`${CRYPTOAGENT}/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: 123, question: message }),
  });
  const data = await res.json();
  console.log(data);
  return <ReactMarkdown>{data.answer}</ReactMarkdown>;
}
// ─────────────────────────────────────────────────────────────────────────────

function ChatPanel({ tab }: { tab: Tab }) {
  const [msgs, setMsgs] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSlash, setShowSlash] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const cfg = tabs.find((t) => t.id === tab)!;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, loading]);

  const handleInput = (val: string) => {
    setInput(val);
    setShowSlash(val === "/");
  };

  const pickCommand = () => {
    setInput("/index  ");
    setShowSlash(false);
  };

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setShowSlash(false);

    const isIndex = text.startsWith("/index");
    setMsgs((p) => [...p, { role: "user", text, isIndex }]);
    setLoading(true);

    let reply = "";
    if (tab === "chatbot") {
      if (isIndex) {
        const url = text.replace(/^\/index\s*/i, "").trim();
        reply = url
          ? await indexURL(url)
          : "⚠️ Please provide a URL after /index — e.g. /index  https://example.com";
      } else {
        reply = await callChatbotAPI(text);
      }
    } else if (tab === "crypto") {
      reply = await callCryptoAPI(text);
    }

    setMsgs((p) => [...p, { role: "ai", text: reply }]);
    setLoading(false);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setShowSlash(false);
      return;
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Empty state */}
      {msgs.length === 0 && tab !== "refactor" && (
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "40px 24px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: cfg.bg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: cfg.color,
              marginBottom: 16,
            }}
          >
            {cfg.icon}
          </div>
          <p
            style={{
              fontSize: 16,
              fontWeight: 600,
              color: "#111827",
              margin: "0 0 6px",
            }}
          >
            {cfg.label}
          </p>
          <p
            style={{
              fontSize: 13.5,
              color: "#6b7280",
              maxWidth: 320,
              lineHeight: 1.65,
              margin: "0 0 20px",
            }}
          >
            {cfg.desc}
          </p>
          <span
            style={{
              fontSize: 11,
              fontWeight: 500,
              padding: "4px 10px",
              borderRadius: 20,
              background: cfg.bg,
              color: cfg.color,
              border: `1px solid ${cfg.color}22`,
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            <SparkleIcon />
            {cfg.tech}
          </span>
        </div>
      )}

      {/* Coming soon — refactor */}
      {tab === "refactor" && (
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "40px 24px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 20,
              background: "#ecfdf5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 20,
            }}
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#10b981"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" strokeDasharray="4 2" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <p
            style={{
              fontSize: 17,
              fontWeight: 600,
              color: "#111827",
              margin: "0 0 8px",
              letterSpacing: "-0.2px",
            }}
          >
            Coming Soon
          </p>
          <p
            style={{
              fontSize: 13.5,
              color: "#6b7280",
              maxWidth: 300,
              lineHeight: 1.65,
              margin: "0 0 20px",
            }}
          >
            The Python refactoring agent is in active development — built on
            LangGraph for multi-step reasoning and automated code improvement.
          </p>
          <div
            style={{
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {["LangGraph", "AST Analysis", "Auto-refactor", "Type hints"].map(
              (tag) => (
                <span
                  key={tag}
                  style={{
                    fontSize: 11.5,
                    fontWeight: 500,
                    padding: "4px 10px",
                    borderRadius: 20,
                    background: "#ecfdf5",
                    color: "#059669",
                    border: "1px solid #a7f3d0",
                  }}
                >
                  {tag}
                </span>
              )
            )}
          </div>
          <p style={{ fontSize: 12, color: "#9ca3af", marginTop: 24 }}>
            Stay tuned — updates dropping soon.
          </p>
        </div>
      )}

      {/* Messages */}
      {msgs.length > 0 && tab !== "refactor" && (
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "20px 24px",
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          {msgs.map((m, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: m.role === "user" ? "flex-end" : "flex-start",
              }}
            >
              {m.role === "ai" && (
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    background: cfg.bg,
                    color: cfg.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 8,
                    flexShrink: 0,
                    marginTop: 2,
                  }}
                >
                  {cfg.icon}
                </div>
              )}
              <div
                style={{
                  maxWidth: "72%",
                  padding: "10px 14px",
                  borderRadius:
                    m.role === "user"
                      ? "14px 14px 4px 14px"
                      : "14px 14px 14px 4px",
                  background:
                    m.role === "user"
                      ? m.isIndex
                        ? "#4f46e5"
                        : cfg.color
                      : "#f8fafc",
                  color: m.role === "user" ? "#fff" : "#1f2937",
                  fontSize: 13.5,
                  lineHeight: 1.65,
                  border: m.role === "ai" ? "1px solid #e5e7eb" : "none",
                  whiteSpace: "pre-wrap",
                }}
              >
                {m.isIndex && m.role === "user" && (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      fontSize: 11,
                      fontWeight: 600,
                      background: "rgba(255,255,255,0.2)",
                      borderRadius: 6,
                      padding: "2px 7px",
                      marginBottom: 5,
                      marginRight: 6,
                    }}
                  >
                    <LinkIcon /> /index
                  </span>
                )}
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: cfg.bg,
                  color: cfg.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {cfg.icon}
              </div>
              <div
                style={{
                  display: "flex",
                  gap: 4,
                  padding: "10px 14px",
                  borderRadius: "14px 14px 14px 4px",
                  background: "#f8fafc",
                  border: "1px solid #e5e7eb",
                }}
              >
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: cfg.color,
                      display: "block",
                      animation: "bounce 1s ease infinite",
                      animationDelay: `${i * 0.15}s`,
                    }}
                  />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      )}

      {/* Input area */}
      {tab !== "refactor" && (
        <div
          style={{
            padding: "12px 20px 16px",
            borderTop: "1px solid #f1f5f9",
            background: "#fff",
            position: "relative",
          }}
        >
          {/* Slash command popup */}
          {showSlash && (
            <div
              style={{
                position: "absolute",
                bottom: "100%",
                left: 20,
                marginBottom: 6,
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: 12,
                boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
                overflow: "hidden",
                minWidth: 260,
                zIndex: 20,
              }}
            >
              <div
                style={{
                  padding: "8px 12px 6px",
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#9ca3af",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                }}
              >
                Commands
              </div>
              <button
                onClick={pickCommand}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 14px",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "#f5f3ff")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "none")
                }
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    background: "#eef2ff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <LinkIcon />
                </div>
                <div>
                  <p
                    style={{
                      fontSize: 13.5,
                      fontWeight: 600,
                      color: "#111827",
                      margin: "0 0 2px",
                    }}
                  >
                    /index
                  </p>
                  <p style={{ fontSize: 12, color: "#6b7280", margin: 0 }}>
                    Scrape a URL and embed it into the vector database
                  </p>
                </div>
              </button>
              <div
                style={{
                  padding: "6px 14px 8px",
                  fontSize: 11,
                  color: "#9ca3af",
                }}
              >
                Press Esc to dismiss
              </div>
            </div>
          )}

          <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
            <textarea
              rows={1}
              placeholder={placeholders[tab]}
              value={input}
              onChange={(e) => handleInput(e.target.value)}
              onKeyDown={handleKey}
              style={{
                flex: 1,
                padding: "10px 14px",
                borderRadius: 12,
                border: `1px solid ${showSlash ? cfg.color : "#e5e7eb"}`,
                fontSize: 13.5,
                color: "#111827",
                resize: "none",
                outline: "none",
                lineHeight: 1.55,
                background: "#fafafa",
                transition: "border-color .15s",
                fontFamily: "inherit",
              }}
            />
            <button
              onClick={send}
              disabled={!input.trim() || loading}
              style={{
                padding: "10px 14px",
                borderRadius: 12,
                border: "none",
                background: !input.trim() || loading ? "#e5e7eb" : cfg.color,
                color: !input.trim() || loading ? "#9ca3af" : "#fff",
                cursor: !input.trim() || loading ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                transition: "background .15s",
              }}
            >
              <SendIcon />
            </button>
          </div>
          <p style={{ fontSize: 11, color: "#9ca3af", marginTop: 7 }}>
            {tab === "chatbot"
              ? "Press Enter to send · type / to see available commands"
              : "Press Enter to send · Shift+Enter for new line"}
          </p>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState<Tab>("chatbot");
  const cfg = tabs.find((t) => t.id === active)!;

  return (
    <>
      <style>{`
        @keyframes bounce { 0%,60%,100%{transform:translateY(0);opacity:.4} 30%{transform:translateY(-4px);opacity:1} }
        *{box-sizing:border-box;margin:0;padding:0;}
        body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;}
        textarea:focus{border-color:${cfg.color} !important;box-shadow:0 0 0 3px ${cfg.color}1a;}
      `}</style>

      <div
        style={{
          minHeight: "100vh",
          background: "#f8fafc",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Nav */}
        <nav
          style={{
            background: "#fff",
            borderBottom: "1px solid #e5e7eb",
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: 58,
            position: "sticky",
            top: 0,
            zIndex: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 10,
                background: "#6366f1",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
              }}
            >
              <SparkleIcon />
            </div>
            <span
              style={{
                fontWeight: 600,
                fontSize: 16,
                color: "#111827",
                letterSpacing: "-0.2px",
              }}
            >
              AI Studio
            </span>
          </div>

          <div style={{ display: "flex", gap: 4 }}>
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setActive(t.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 7,
                  padding: "7px 14px",
                  borderRadius: 10,
                  border: "none",
                  cursor: "pointer",
                  fontSize: 13.5,
                  fontWeight: active === t.id ? 600 : 400,
                  background: active === t.id ? t.bg : "transparent",
                  color: active === t.id ? t.color : "#6b7280",
                  transition: "all .15s",
                }}
              >
                <span
                  style={{
                    display: "flex",
                    color: active === t.id ? t.color : "#9ca3af",
                  }}
                >
                  {t.icon}
                </span>
                {t.shortLabel}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span
              style={{
                fontSize: 12,
                fontWeight: 500,
                padding: "4px 10px",
                borderRadius: 20,
                background: cfg.bg,
                color: cfg.color,
                border: `1px solid ${cfg.color}33`,
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <SparkleIcon />
              {cfg.tech}
            </span>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: "#e0e7ff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13,
                fontWeight: 600,
                color: "#6366f1",
              }}
            >
              A
            </div>
          </div>
        </nav>

        {/* Main */}
        <main
          style={{
            flex: 1,
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
            padding: "28px 20px",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 760,
              background: "#fff",
              borderRadius: 20,
              border: "1px solid #e5e7eb",
              overflow: "hidden",
              boxShadow: "0 1px 8px rgba(0,0,0,0.05)",
              height: "calc(100vh - 130px)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Chat header */}
            <div
              style={{
                padding: "16px 24px",
                borderBottom: "1px solid #f1f5f9",
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  background: cfg.bg,
                  color: cfg.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {cfg.icon}
              </div>
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>
                  {cfg.label}
                </p>
                <p style={{ fontSize: 12, color: "#9ca3af" }}>
                  Powered by {cfg.tech}
                </p>
              </div>
              <div
                style={{
                  marginLeft: "auto",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                {active === "refactor" ? (
                  <>
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: "#f59e0b",
                        display: "block",
                      }}
                    />
                    <span style={{ fontSize: 12, color: "#6b7280" }}>
                      In development
                    </span>
                  </>
                ) : (
                  <>
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: "#22c55e",
                        display: "block",
                      }}
                    />
                    <span style={{ fontSize: 12, color: "#6b7280" }}>
                      Online
                    </span>
                  </>
                )}
              </div>
            </div>

            <div
              style={{
                flex: 1,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <ChatPanel key={active} tab={active} />
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
