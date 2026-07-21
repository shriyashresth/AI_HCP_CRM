import { useState, useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { addMessage, setStatus } from "../store/chatSlice";
import { updateInteractionFields, clearHighlights } from "../store/interactionSlice";
import { sendChatMessage } from "../api/client";
import ChatMessage from "./ChatMessage";
import "./AIChatPanel.css";

const FIELD_LABELS = {
  hcp_name: "HCP Name",
  interaction_type: "Type",
  date: "Date",
  time: "Time",
  attendees: "Attendees",
  topics_discussed: "Topics",
  materials_shared: "Materials",
  samples_distributed: "Samples",
  sentiment: "Sentiment",
  outcomes: "Outcomes",
  follow_up_actions: "Follow-ups",
};

const SUGGESTIONS = [
  "Met Dr. X today, positive sentiment",
  "Schedule a follow-up call next week",
  "Show history for Dr. X",
  "Change sentiment to positive",
];

export default function AIChatPanel({ open, onToggle }) {
  const [input, setInput] = useState("");
  const messages = useSelector((s) => s.chat.messages);
  const status = useSelector((s) => s.chat.status);
  const sessionId = useSelector((s) => s.chat.sessionId);
  const form = useSelector((s) => s.interaction.form);
  const dispatch = useDispatch();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (open) messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || status === "loading") return;

    setInput("");
    dispatch(addMessage({ role: "user", content: text }));
    dispatch(setStatus("loading"));

    const history = [...messages, { role: "user", content: text }];

    try {
      const res = await sendChatMessage(sessionId, text, form, history);

      const hasFields = res.extracted_fields && Object.keys(res.extracted_fields).length > 0;
      const hasFollowups = res.ai_suggested_followups && res.ai_suggested_followups.length > 0;

      if (hasFields || hasFollowups) {
        const payload = {
          ...(hasFields ? res.extracted_fields : {}),
          ...(hasFollowups ? { ai_suggested_followups: res.ai_suggested_followups } : {}),
        };
        dispatch(updateInteractionFields(payload));
        setTimeout(() => dispatch(clearHighlights()), 2000);
      }

      const updatedKeys = hasFields ? Object.keys(res.extracted_fields) : [];
      let assistantContent = res.reply;
      if (updatedKeys.length > 0) {
        const labels = updatedKeys.map((k) => FIELD_LABELS[k] || k).join(", ");
        assistantContent += `\n\n✅ Updated: ${labels}`;
      }

      if (res.followup_data) {
        const f = res.followup_data;
        assistantContent += `\n\n📅 Follow-up scheduled: ${f.followup_type || "Task"} with ${f.hcp_name || "HCP"}`;
        if (f.due_date) assistantContent += ` on ${f.due_date}`;
        if (f.task) assistantContent += `\n   Task: ${f.task}`;
        if (f.status) assistantContent += ` (${f.status})`;
      }

      if (res.hcp_history && res.hcp_history.length > 0) {
        assistantContent += `\n\n📋 Interaction history:`;
        res.hcp_history.forEach((h, idx) => {
          assistantContent += `\n${idx + 1}. ${h.date || "No date"} — ${h.interaction_type || "Interaction"}`;
          if (h.topics_discussed) assistantContent += `: ${h.topics_discussed}`;
          if (h.sentiment) assistantContent += ` (${h.sentiment})`;
        });
      } else if (res.hcp_history !== undefined && res.hcp_history !== null && res.hcp_history.length === 0) {
        assistantContent += `\n\nNo interaction history found for this HCP.`;
      }

      dispatch(addMessage({ role: "assistant", content: assistantContent }));
    } catch (err) {
      dispatch(addMessage({ role: "assistant", content: `Error: ${err.message}. Please try again.` }));
    } finally {
      dispatch(setStatus("idle"));
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const unreadCount = messages.filter((m) => m.role === "assistant").length;

  return (
    <>
      {/* Chat window */}
      <div className={`chat-panel ${open ? "chat-panel--open" : ""}`}>
        <div className="chat-header">
          <div className="chat-header-icon">✨</div>
          <div>
            <div className="chat-header-title">AI Assistant</div>
            <div className="chat-header-subtitle">Log interaction via chat</div>
          </div>
          <button className="chat-close-btn" onClick={onToggle} title="Close">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div className="chat-messages">
          {messages.length === 0 && (
            <>
              <div className="chat-placeholder">
                ✨ Describe your HCP interaction here — e.g. &quot;Met Dr. Smith, discussed Product X, positive sentiment&quot;
              </div>
              <div className="chat-suggestions">
                {SUGGESTIONS.map((s, i) => (
                  <button key={i} className="chat-suggestion-chip" onClick={() => setInput(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </>
          )}
          {messages.map((msg, i) => (
            <ChatMessage key={i} role={msg.role} content={msg.content} />
          ))}
          {status === "loading" && (
            <div className="chat-msg assistant">
              <div className="chat-bubble assistant typing">
                <span className="dot"></span>
                <span className="dot"></span>
                <span className="dot"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input-bar">
          <input
            type="text"
            className="chat-input"
            placeholder="Describe interaction..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={status === "loading"}
          />
          <button
            className="chat-send-btn"
            onClick={handleSend}
            disabled={!input.trim() || status === "loading"}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M14.5 1.5L7 9M14.5 1.5L10 14.5L7 9M14.5 1.5L1.5 6L7 9"
                stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Send
          </button>
        </div>
      </div>

      {/* Floating bubble */}
      <button className={`chat-bubble-btn ${open ? "chat-bubble-btn--active" : ""}`} onClick={onToggle} title="AI Assistant">
        {open ? (
          <svg width="22" height="22" viewBox="0 0 14 14" fill="none">
            <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        ) : (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C6.48 2 2 6.48 2 12C2 13.85 2.5 15.58 3.37 17.06L2 22L6.94 20.63C8.42 21.5 10.15 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z" fill="currentColor" opacity="0.2"/>
            <path d="M12 2C6.48 2 2 6.48 2 12C2 13.85 2.5 15.58 3.37 17.06L2 22L6.94 20.63C8.42 21.5 10.15 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
            <circle cx="8" cy="12" r="1.2" fill="currentColor"/>
            <circle cx="12" cy="12" r="1.2" fill="currentColor"/>
            <circle cx="16" cy="12" r="1.2" fill="currentColor"/>
          </svg>
        )}
        {!open && unreadCount > 0 && (
          <span className="chat-bubble-badge">{unreadCount}</span>
        )}
      </button>
    </>
  );
}
