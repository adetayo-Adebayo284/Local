import { useEffect, useRef, useState } from "react";
import "../AiBot.css";
import { v4 as uuidv4 } from "uuid";
import { FiArrowLeft } from "react-icons/fi";

const USER_IMG = "https://i.pravatar.cc/48?img=32";
const AI_IMG = "https://i.pravatar.cc/48?img=12";
const STORAGE_KEY = "football_ai_chats_v1";

import React from "react";

function formatMessageText(text) {
  if (!text || typeof text !== "string") return "";

  const elements = [];
  let lastIndex = 0;

  // Match ***bold+italic*** first, then **bold**, then *italic*
  const regex = /(\*\*\*[^*]+?\*\*\*|\*\*[^*]+?\*\*|\*[^*]+?\*)/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // Text before match
    if (match.index > lastIndex) {
      elements.push(text.slice(lastIndex, match.index));
    }

    let content = match[0];
    let el = null;

    if (content.startsWith("***") && content.endsWith("***")) {
      content = content.slice(3, -3);
      el = <strong key={match.index}><em>{content}</em></strong>;
    } else if (content.startsWith("**") && content.endsWith("**")) {
      content = content.slice(2, -2);
      el = <strong key={match.index}>{content}</strong>;
    } else if (content.startsWith("*") && content.endsWith("*")) {
      content = content.slice(1, -1);
      el = <em key={match.index}>{content}</em>;
    }

    elements.push(el);
    lastIndex = match.index + match[0].length;
  }

  // Remaining text after last match
  if (lastIndex < text.length) {
    elements.push(text.slice(lastIndex));
  }

  // Handle line breaks
  return elements.flatMap((el, idx) =>
    typeof el === "string"
      ? el.split("\n").map((line, i) => (
          <React.Fragment key={`${idx}-${i}`}>
            {line}
            <br />
          </React.Fragment>
        ))
      : el
  );
}



// Format chat titles nicely
function cleanTitle(name) {
  if (!name) return "Prediction";
  const match = name.match(/Prediction\s+([\d/,: ]+)/);
  if (match) {
    try {
      const date = new Date(match[1]);
      return (
        "Prediction (" +
        date.toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
        }) +
        ")"
      );
    } catch {
      return "Prediction";
    }
  }
  return name;
}

function readStorage() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}
function writeStorage(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
function todayDateISO(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

// 🔹 Helper: limit preview to 3 words max
function shortPreview(text, wordLimit = 3) {
  if (!text) return "";
  const words = text.trim().split(/\s+/);
  if (words.length <= wordLimit) return text;
  return words.slice(0, wordLimit).join(" ") + "...";
}

export default function AiBot() {
  const [store, setStore] = useState(() => readStorage());
  const [currentChatId, setCurrentChatId] = useState(() => {
    const s = readStorage();
    const keys = Object.keys(s);
    return keys.length ? keys[0] : null;
  });
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [dateFilter, setDateFilter] = useState(todayDateISO());
  const [advert] = useState({
    text: "Sponsored: Check our premium predictions",
    id: "adv_1",
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const chatEndRef = useRef(null);

  // ----- NEW STATE for message actions / reply -----
  const [messageMenuOpen, setMessageMenuOpen] = useState(false);
  const [messageMenuPos, setMessageMenuPos] = useState({ x: 0, y: 0 });
  const [selectedMessage, setSelectedMessage] = useState(null); // the message object selected for menu
  const [replyTo, setReplyTo] = useState(null); // { id, text, role }
  const longPressTimerRef = useRef(null);
  // -------------------------------------------------

  // Initial setup
  useEffect(() => {
    const s = readStorage();
    if (!currentChatId) {
      const id = "chat_" + Date.now();
      const newChat = {
        id,
        name: "New Prediction",
        createdAt: new Date().toISOString(),
        messages: [
          {
            id: uuidv4(),
            role: "ai",
            text: "Welcome — ask me about football predictions (teams, fixtures, odds).",
            time: nowTime(),
            date: todayDateISO(),
            img: AI_IMG,
            type: "text",
            status: "read",
          },
        ],
        unread: 0,
      };
      s[id] = newChat;
      writeStorage(s);
      setStore(s);
      setCurrentChatId(id);
    } else {
      setStore(s);
    }
  }, []);

  useEffect(() => writeStorage(store), [store]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentChatId, dateFilter, store]);

  const getChatsList = () => {
    const list = Object.values(store).sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    if (!query.trim()) return list;
    const q = query.toLowerCase();
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.messages?.some((m) => (m.text || "").toLowerCase().includes(q))
    );
  };

  const getCurrentChat = () => (currentChatId ? store[currentChatId] : null);
  const getMessagesForDate = (chat) => (chat?.messages || []).filter((m) => m.date === dateFilter);

  function createNewChat() {
    const id = "chat_" + Date.now();
    const newChat = {
      id,
      name: "Prediction " + new Date().toLocaleString(),
      createdAt: new Date().toISOString(),
      messages: [],
      unread: 0,
    };
    const s = { ...store, [id]: newChat };
    setStore(s);
    setCurrentChatId(id);
  }

  function renameChat(id) {
    const next = prompt("Rename chat", store[id].name);
    if (!next) return;
    const s = { ...store, [id]: { ...store[id], name: next } };
    setStore(s);
  }

  function clearChat(id) {
    if (!confirm("Clear messages in this chat?")) return;
    const s = { ...store, [id]: { ...store[id], messages: [], unread: 0 } };
    setStore(s);
  }

  function deleteChat(id) {
    if (!confirm("Delete this chat?")) return;
    const s = { ...store };
    delete s[id];
    setStore(s);
    const remaining = Object.keys(s);
    setCurrentChatId(remaining.length ? remaining[0] : null);
  }

  function deleteAllChats() {
    if (!confirm("Delete all chats?")) return;
    setStore({});
    setCurrentChatId(null);
  }

  function exportChat(id) {
    const chat = store[id];
    if (!chat) return;
    const blob = new Blob([JSON.stringify(chat, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(chat.name || "chat").replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ----- Modified sendMessage to support replyTo metadata -----
  // const sendAudio = new Audio("../assets/sound.wav"); 
  async function sendMessage({ text = "", file = null, fileMeta = null } = {}) {
    if (!currentChatId || (!text && !file)) return;
    // sendAudio.play();
    const chat = store[currentChatId];
    const userMsg = {
      id: uuidv4(),
      role: "user",
      text: text || (fileMeta ? fileMeta.name : ""),
      file: file ? URL.createObjectURL(file) : null,
      fileMeta: fileMeta || null,
      time: nowTime(),
      date: todayDateISO(),
      img: USER_IMG,
      type: file ? (file.type.startsWith("image/") ? "image" : "file") : "text",
      status: "sending",
      replyTo: replyTo ? { id: replyTo.id, text: replyTo.text, role: replyTo.role } : null,
    };

    const updated = { ...chat, messages: [...(chat.messages || []), userMsg] };
    const s = { ...store, [currentChatId]: updated };
    setStore(s);
    setInput("");
    setReplyTo(null);

    let uploadResult = null;
    if (file) {
      try {
        const form = new FormData();
        form.append("file", file);
        form.append("chatId", currentChatId);
        const resp = await fetch("http://localhost/backend/server/upload.php", { method: "POST", body: form });
        uploadResult = await resp.json();
      } catch (err) {
        console.error("Upload failed", err);
      }
    }

    try {
      const body = {
        message: text || (fileMeta ? fileMeta.name : ""),
        chatId: currentChatId,
        fileUrl: uploadResult?.url || null,
        replyTo: replyTo ? { id: replyTo.id, text: replyTo.text, role: replyTo.role } : null,
      };
      const resp = await fetch("http://localhost/backend/server/chatai.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await resp.json();

      const chatNow = { ...readStorage()[currentChatId] } || store[currentChatId];
      const messages = (chatNow.messages || []).map((m) =>
        m.id === userMsg.id ? { ...m, status: "sent" } : m
      );

      const aiMsg = {
        id: uuidv4(),
        role: "ai",
        text: data.reply || "⚠️ No reply from server",
        time: nowTime(),
        date: todayDateISO(),
        img: AI_IMG,
        type: "text",
        status: "delivered",
      };

      const merged = { ...chatNow, messages: [...messages, aiMsg] };
      merged.messages = merged.messages.map((m) =>
        m.id === userMsg.id ? { ...m, status: "read" } : m
      );

      const s2 = { ...readStorage(), [currentChatId]: merged };
      setStore(s2);
      writeStorage(s2);
    } catch (err) {
      console.error("AI call failed", err);
      const chatNow = { ...store[currentChatId] };
      const messages = (chatNow.messages || []).map((m) =>
        m.id === userMsg.id ? { ...m, status: "sent" } : m
      );
      const s2 = { ...store, [currentChatId]: { ...chatNow, messages } };
      setStore(s2);
    }
  }
  // ---------------------------------------------------------------

  async function handleFileInput(e) {
    const file = e.target.files[0];
    if (!file) return;
    await sendMessage({ file, fileMeta: { name: file.name, size: file.size } });
    e.target.value = "";
  }

  async function onAdvertClick() {
    try {
      await fetch("http://localhost/backend/server/advert.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ advertId: advert.id }),
      });
      alert("Advert clicked (server notified).");
    } catch (err) {
      console.error("Advert click failed", err);
    }
  }
  // ends here 

  function unreadCount(chat) {
    return (chat.messages || []).filter((m) => m.role === "ai" && m.status !== "read").length;
  }

  const chats = getChatsList();
  const currentChat = getCurrentChat();
  const messages = getMessagesForDate(currentChat);

  useEffect(() => {
    function handleClickOutside(e) {
      if (!e.target.closest(".sidebar") && !e.target.closest(".menu-icon")) {
        setMenuOpen(false);
        setDropdownOpen(false);
      }
      if (!e.target.closest(".message-menu") && !e.target.closest(".message-bubble")) {
        setMessageMenuOpen(false);
        setSelectedMessage(null);
      }
    }
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // ----- Message menu & long-press handlers -----
  function openMessageMenuForEvent(msg, e) {
    e.preventDefault?.();
    e.stopPropagation?.();
    const rect = e.target.getBoundingClientRect?.() || { x: e.clientX, y: e.clientY };
    const x = e.clientX || rect.x + 10;
    const y = e.clientY || rect.y + 10;
    setSelectedMessage(msg);
    setMessageMenuPos({ x, y });
    setMessageMenuOpen(true);
  }

  function handleMessageContextMenu(msg, e) {
    openMessageMenuForEvent(msg, e);
  }

  function handleMessageMouseDown(msg, e) {
    clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = setTimeout(() => openMessageMenuForEvent(msg, e), 600);
  }
  function handleMessageMouseUp() {
    clearTimeout(longPressTimerRef.current);
  }
  function handleMessageTouchStart(msg, e) {
    clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = setTimeout(() => openMessageMenuForEvent(msg, e.touches ? e.touches[0] : e), 600);
  }
  function handleMessageTouchEnd() {
    clearTimeout(longPressTimerRef.current);
  }

  function handleReplyToMessage(msg) {
    setReplyTo({ id: msg.id, text: msg.text, role: msg.role });
    setMessageMenuOpen(false);
    document.querySelector(".text-input")?.focus();
  }

  async function handleCopyMessage(msg) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(msg.text || "");
      } else {
        const ta = document.createElement("textarea");
        ta.value = msg.text || "";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setMessageMenuOpen(false);
      alert("Copied to clipboard");
    } catch (err) {
      console.error("Copy failed", err);
    }
  }

  function handleDeleteMessage(msg) {
    if (!currentChatId) return;
    if (!confirm("Delete this message?")) return;
    const chat = store[currentChatId];
    const newMsgs = (chat.messages || []).filter((m) => m.id !== msg.id);
    const s = { ...store, [currentChatId]: { ...chat, messages: newMsgs } };
    setStore(s);
    setMessageMenuOpen(false);
  }
  // ------------------------------------------------

  useEffect(() => {
    if (!input && replyTo) setReplyTo(null);
  }, [input]);

  
  
  return (
    <div className={`bot-container app-dark ${menuOpen ? "menu-open" : ""}`}>
      {/* Sidebar */}
      <aside className={`sidebar ${menuOpen ? "show" : ""}`}>
        <div className="sidebar-top">
          <div className="flex justify-between heder-side-bar">
            <div className="brand">Football AI</div>
            <button className="cursor-pointer brand" onClick={() => setMenuOpen(false)}>✕</button>
          </div>
          <div className="advert" onClick={onAdvertClick}>{advert.text}</div>

          <div className="sidebar-controls">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search chats or messages"
              className="search"
            />
            <div className="flex sidebar-actions ">
              {/* <button onClick={createNewChat} title="New chat">＋</button> */}
              <button className="menu-toggle" onClick={() => setDropdownOpen(!dropdownOpen)}>☰</button>
            </div>
          </div>

          <div className={`dropdown ${dropdownOpen ? "show" : ""}`}>
            <div className="dropdown-header">
              <span>Options</span>
              <button className="dropdown-close" onClick={() => setDropdownOpen(false)}>✕</button>
            </div>
            <button onClick={createNewChat}>New Chat</button>
            <button onClick={deleteAllChats}>Delete All Chats</button>
          </div>
        </div>

        <div className="chat-list">
          {chats.map((c) => (
            <div
              key={c.id}
              className={`chat-item ${c.id === currentChatId ? "active" : ""}`}
            >
              <img src={AI_IMG} alt="ai" className="sidebar-avatar" />
              <div
                className="chat-meta"
                onClick={() => {
                  setCurrentChatId(c.id);
                  const s = readStorage();
                  const chat = s[c.id];
                  if (chat) {
                    chat.messages = (chat.messages || []).map((m) =>
                      m.role === "ai" ? { ...m, status: "read" } : m
                    );
                    chat.unread = 0;
                    s[c.id] = chat;
                    setStore(s);
                    writeStorage(s);
                    setMenuOpen(false);
                    setDropdownOpen(false);
                  }
                }}
              >
                <div className="overflow-x-scroll w-34 no-scrollbar header-title text-nowrap">
                  {currentChat ? cleanTitle(currentChat.name) : "No chat selected"}
                </div>
                <div className="chat-last">
                  {c.messages?.length
                    ? shortPreview(c.messages[c.messages.length - 1].text)
                    : "No messages"}
                </div>
              </div>
              <div className="chat-right">
                <div className="chat-time-small">
                  {c.messages?.length ? c.messages[c.messages.length - 1].time : ""}
                </div>
                {unreadCount(c) > 0 && <div className="badge">{unreadCount(c)}</div>}
                <div className=" chat-actions">
                  <button className="hover:var(--color-a)" onClick={() => renameChat(c.id)} title="Rename">✎</button>
                  &nbsp;&nbsp;
                  <button onClick={() => deleteChat(c.id)} title="Delete">🗑️</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="chat-main">
        <header className="!px-5 chat-main-header">
          <div className="left">
            <span className="back-icon"
              onClick={() => {window.history.back()}}
            >
              <FiArrowLeft className="w-6 h-6 text-white" />
            </span>
            <img src={AI_IMG} alt="ai" className="header-avatar" />
            <div>
              <div className="overflow-x-scroll max-w-35 no-scrollbar header-title text-nowrap">
                {currentChat ? cleanTitle(currentChat.name) : "No chat selected"}
              </div>
              <div className="header-sub">Football Prediction Assistant</div>
            </div>
          </div>
          <div className="right">
            <span className="menu-icon" onClick={() => setMenuOpen(!menuOpen)}>☰</span>
          </div>
        </header>

        <section className="messages-area">
          <div className="messages-scroll">
            {messages.length === 0 && <div className="no-messages">No messages for this date.</div>}
            {messages.map((m) => (
              <div
                key={m.id}
                className={`message-row ${m.role === "user" ? "right" : "left"}`}
              >
                {m.role === "ai" && <img src={m.img || AI_IMG} className="w-8 h-8 rounded-full msg-avatar " alt="ai" />}
                <div
                  className={`message-bubble ${m.type === "image" ? "image" : ""}`}
                  onContextMenu={(e) => handleMessageContextMenu(m, e)}
                  onMouseDown={(e) => handleMessageMouseDown(m, e)}
                  onMouseUp={handleMessageMouseUp}
                  onMouseLeave={handleMessageMouseUp}
                  onTouchStart={(e) => handleMessageTouchStart(m, e)}
                  onTouchEnd={handleMessageTouchEnd}
                >
                  {m.replyTo && (
                    <div className="msg-reply-quote">
                      <div className="reply-role !text-accent-green">{m.replyTo.role === "user" ? "You" : "AI Assistance"}</div>
                      <div className="reply-text">{shortPreview(m.replyTo.text, 6)}</div>
                    </div>
                  )}

                  {m.type === "image" && m.file && <img src={m.file} alt={m.text} className="msg-image" />}
                  {/* <div className="msg-text">{m.text}</div> */}
                  <div className="msg-text">{formatMessageText(m.text)}</div>
                  {m.file && m.type !== "image" && <div className="msg-file">{m.fileMeta?.name}</div>}
                  <div className="msg-meta">
                    <span className="msg-time">{m.time}</span>
                    {m.role === "user" && (
                      <span className={"msg-status " + (m.status || "")}>
                        &nbsp;&nbsp;
                        {m.status === "sending" ? (
                          <span className="sending-spinner">⌛</span>
                        ) : m.status === "sent" ? (
                          "✓"
                        ) : m.status === "read" ? (
                          "✓✓"
                        ) : (
                          "✓"
                        )}
                      </span>
                    )}
                  </div>
                </div>
                {m.role === "user" && <img src={m.img || USER_IMG} className="w-8 h-8 rounded-full msg-avatar" alt="user" />}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {replyTo && (
            <div className="composer-reply-preview">
              <div className="reply-preview-content">
                <div className="reply-header">
                  <div className="reply-role-mini !text-accent-green">{replyTo.role === "user" ? "You" : "AI Assistance"}</div>
                  <button className="reply-cancel-btn" title="Cancel reply" onClick={() => setReplyTo(null)}>✕</button>
                </div>
                <div className="reply-text-mini">{shortPreview(replyTo.text, 12)}</div>
              </div>
            </div>
          )}

          <div className="composer">
            <label className="attach-btn" title="Attach">
              📎
              <input type="file" style={{ display: "none" }} onChange={handleFileInput} />
            </label>
            <label className="camera-btn" title="Camera">
              📷
              <input
                type="file"
                accept="image/*"
                capture="environment"
                style={{ display: "none" }}
                onClick={(e) => (e.target.value = null)} // allow re-capture same photo
                onChange={async (e) => {
                  const file = e.target.files[0];
                  if (!file) return;
                  await sendMessage({ file, fileMeta: { name: file.name, size: file.size } });
                }}
              />
            </label>

            <textarea
              className="flex justify-center align-middle text-input no-scrollbar"
              placeholder="Message Ai..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault(); // Prevent newline
                  sendMessage({ text: input });
                }
              }}
              rows={1} // reduced height
              style={{
                resize: "none", // prevent manual resizing
                lineHeight: "1.2rem", // tighter line spacing
                padding: "6px 10px", // reduce vertical padding
                minHeight: "30px", // optional minimum height
              }}
            />


            <button className="send-btn" onClick={() => sendMessage({ text: input })}>Send</button>
            <button className="clear-chat-btn" onClick={() => currentChatId && clearChat(currentChatId)}>🗑️</button>
          </div>
        </section>
      </main>

      {messageMenuOpen && selectedMessage && (
        <div
          className="message-menu"
          style={{
            position: "fixed",
            left: messageMenuPos.x,
            top: messageMenuPos.y,
            zIndex: 9999,
            transform: "translate(-10px, 10px)",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            background: "var(--bg-elevated, #111317)",
            borderRadius: "8px",
            padding: "6px",
          }}
        >
          <button className="message-menu-item" onClick={() => handleReplyToMessage(selectedMessage)} style={{ display: "block", width: "100%", textAlign: "left", padding: "6px 10px" }}>Reply</button>
          <button className="message-menu-item" onClick={() => handleCopyMessage(selectedMessage)} style={{ display: "block", width: "100%", textAlign: "left", padding: "6px 10px" }}>Copy</button>
          <button className="message-menu-item danger" onClick={() => handleDeleteMessage(selectedMessage)} style={{ display: "block", width: "100%", textAlign: "left", padding: "6px 10px" }}>Delete</button>
        </div>
      )}
    </div>
  );
}
