import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  hasSeenChatTeaser,
  markChatTeaserSeen,
} from "@/lib/repositories/sessionRepository";

interface ChatMessage {
  from: "bot" | "user";
  text: string;
}

/**
 * NOTE (workshop): this "Eva" support chatbot has intentionally planted chatbot
 * accessibility issues, based on
 * https://www.makethingsaccessible.com/guides/chatbots-and-web-accessibility-addressing-usability-issues-and-embracing-inclusive-design/
 */

const CANNED_REPLIES: { match: RegExp; reply: string }[] = [
  {
    match: /ticket|buy|book|payment|pay/i,
    reply:
      "You can buy tickets from any event's detail page using the Buy Ticket button. Need anything else?",
  },
  {
    match: /refund|cancel/i,
    reply:
      "Refunds are handled by the event organiser. Try contacting them from the event page.",
  },
  {
    match: /login|password|account|sign/i,
    reply:
      "You can sign in from the Login page. Use the demo accounts shown there if you're just exploring.",
  },
  {
    match: /event|when|where|date/i,
    reply:
      "Browse everything on the Events page — you can filter by category and date there.",
  },
];

function getReply(text: string): string {
  const found = CANNED_REPLIES.find((r) => r.match.test(text));
  return (
    found?.reply ??
    "Thanks for your message! One of our virtual assistants will get back to you shortly."
  );
}

export function ChatbotWidget() {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  // The chat never opens by itself. Instead a small teaser bubble sits next to
  // the launcher: it never takes focus, has its own close button, never
  // disappears on a timer and is not a live region (no announcement on load).
  // It is shown once per login; logging in again resets it.
  const [showTeaser, setShowTeaser] = useState(
    () => isAuthenticated && !hasSeenChatTeaser(),
  );
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      from: "bot",
      text: "Hi there! 👋 I'm Eva, your event assistant. How can I help?",
    },
  ]);
  const listRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // Only move focus into the chat when the user opened it themselves, never
  // when it pops up on its own.
  const focusInputOnOpen = useRef(false);

  useEffect(() => {
    if (open && focusInputOnOpen.current) {
      focusInputOnOpen.current = false;
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (showTeaser) {
      markChatTeaserSeen();
    }
  }, [showTeaser]);

  const toggleChat = () => {
    if (!open) {
      focusInputOnOpen.current = true;
    }
    setShowTeaser(false);
    setOpen((v) => !v);
  };

  // The dismiss button disappears with the bubble, so hand focus to the
  // launcher instead of letting it fall back to <body>.
  const dismissTeaser = () => {
    setShowTeaser(false);
    toggleRef.current?.focus();
  };

  const closeChat = () => {
    setOpen(false);
    toggleRef.current?.focus();
  };

  // Keep the transcript scrolled to the newest message.
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  const send = () => {
    const text = draft.trim();
    if (!text) {
      return;
    }
    setMessages((prev) => [...prev, { from: "user", text }]);
    setDraft("");
    // Bot "thinks", then replies; the reply is read out by the role="log"
    // transcript below.
    window.setTimeout(() => {
      setMessages((prev) => [...prev, { from: "bot", text: getReply(text) }]);
    }, 700);
  };

  return (
    <div className="fixed bottom-5 right-5 z-[9999]">
      {open && (
        <div className="mb-3 flex h-96 w-80 flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-brand-600 px-4 py-3 text-white">
            <span className="text-sm font-semibold">Eva — Event Assistant</span>
            <button
              type="button"
              onClick={closeChat}
              aria-label="Close chat"
              className="rounded text-lg leading-none focus-visible:outline-white"
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>

          {/* role="log" is a polite live region: new messages (Eva's
              replies) are read out as they arrive, without moving focus.
              tabIndex lets keyboard users scroll a long transcript. */}
          <div
            ref={listRef}
            role="log"
            aria-label="Conversation with Eva"
            tabIndex={0}
            className="flex-1 space-y-2 overflow-y-auto px-3 py-3"
          >
            {messages.map((m, i) => (
              <div
                key={i}
                className={
                  m.from === "bot"
                    ? "max-w-[80%] rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700"
                    : "ml-auto max-w-[80%] rounded-lg bg-brand-600 px-3 py-2 text-sm text-white"
                }
              >
                <span className="sr-only">
                  {m.from === "bot" ? "Eva: " : "You: "}
                </span>
                {m.text}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 border-t border-slate-200 px-3 py-2">
            <input
              ref={inputRef}
              aria-label="Message Eva"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  send();
                }
              }}
              placeholder="Type a message…"
              className="flex-1 rounded-md border border-slate-500 bg-white px-3 py-2 text-sm text-slate-700 placeholder:text-slate-500"
            />
            <button
              type="button"
              onClick={send}
              aria-label="Send message"
              className="select-none rounded-md bg-brand-600 px-3 py-2 text-white"
            >
              <span aria-hidden="true">➤</span>
            </button>
          </div>
        </div>
      )}

      <div className="relative ml-auto w-14">
        <button
          ref={toggleRef}
          type="button"
          onClick={toggleChat}
          aria-expanded={open}
          aria-label="Chat with Eva, the event assistant"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-2xl text-white shadow-lg hover:bg-brand-700"
        >
          <span aria-hidden="true">💬</span>
        </button>

        {showTeaser && !open && (
          <div className="absolute bottom-2 right-full mr-3 w-56 rounded-lg border border-slate-200 bg-white py-2 pl-3 pr-8 text-sm text-slate-700 shadow-lg">
            <p>Hi, I&apos;m Eva! Questions about events? I can help.</p>
            <button
              type="button"
              onClick={dismissTeaser}
              aria-label="Dismiss chat hint"
              className="absolute right-1 top-1 rounded px-1.5 text-lg leading-none text-slate-600 hover:text-slate-800"
            >
              <span aria-hidden="true">×</span>
            </button>
            <span
              aria-hidden="true"
              className="absolute -right-1.5 bottom-4 h-3 w-3 rotate-45 border-r border-t border-slate-200 bg-white"
            />
          </div>
        )}
      </div>
    </div>
  );
}
