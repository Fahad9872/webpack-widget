import React, { useState, useRef, useEffect, useCallback } from "react";
// We use HashRouter for compatibility in restricted environments.
import {
  HashRouter,
  Routes,
  Route,
  useNavigate,
  useLocation,
} from "react-router-dom";
import axios from "axios";

// --- CONFIGURATION BLOCK ---
// Base URL for API calls
const API_BASE_URL = "https://cs-new-staging-backend-int.powerpush.ai";
const CLIENT_ID_V1 = "f7c035bb-1094-480d-9caa-7e7fa5906eda";
const CUSTOMER_DATA = {
  contactNumber: "8153831635",
  customerId: "09e931e8-12a8-42cc-b0cb-f27e03da3760",
  email: "8153831635@gmail.com",
  location: "Sultanpur, Uttar Pradesh",
  name: "Test Hardik",
};
const TICKET_DATA = {
  orderId: "16381847",
  status: "OPEN",
};
// --- END CONFIGURATION BLOCK ---

// --- Custom Styles for Full-Screen Chat ---
const chatStyles = `
    .chat-page {
        height: 100vh; /* Full screen height */
        width: 100vw; /* Full screen width */
        display: flex;
        flex-direction: row;
        background-color: #f4f7f9; /* Light background for the whole page */
        overflow: hidden;
    }

    .sidebar-info {
        width: 300px; /* Fixed width for a sidebar */
        background-color: #2c3e50; /* Darker, unique color */
        color: white;
        padding: 20px;
        display: flex;
        flex-direction: column;
        border-right: 1px solid #34495e;
    }

    .chat-container {
      /* This is the main chat column */
      flex: 1; 
      display: flex;
      flex-direction: column;
      background-color: white;
      border: none; /* No border for full screen */
      box-shadow: none; /* No box-shadow for full screen */
      overflow: hidden;
    }

    .testing-area-container {
        width: 100%;
        max-width: none;
        background-color: white;
        border: 1px solid #fca5a5; 
        border-radius: 8px;
        padding: 15px;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        margin-top: 20px;
    }

    .testing-area-title {
        font-weight: 700;
        color: #ef4444; 
        margin-bottom: 15px;
        font-size: 1rem;
        border-bottom: 1px dashed #fca5a5;
        padding-bottom: 5px;
    }

    .raw-input-field {
        width: 100%;
        padding: 0.75rem;
        border: 1px solid #f87171;
        border-radius: 0.375rem;
        resize: vertical;
        min-height: 100px;
        font-family: monospace;
        font-size: 0.8rem;
        outline: none;
        margin-bottom: 10px;
        transition: border-color 0.3s;
    }
    .raw-input-field:focus {
        border-color: #dc2626;
        box-shadow: 0 0 0 2px rgba(220, 38, 38, 0.2);
    }

    .raw-send-button {
        width: 100%;
        padding: 0.75rem 1rem;
        background-color: #ef4444;
        color: white;
        border-radius: 0.375rem;
        border: none;
        cursor: pointer;
        transition: background-color 0.2s ease;
        font-weight: 600;
    }
    .raw-send-button:hover:not(:disabled) {
        background-color: #dc2626;
    }
    .raw-send-button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
    
    .header-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 1.5rem;
      background-color: #4a69bd; /* Primary Blue Header */
      color: white;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      z-index: 10;
    }
    .header-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: #ffffff;
    }
    .status-badge {
      font-size: 0.8rem;
      font-weight: 500;
      padding: 4px 8px;
      border-radius: 12px;
      background-color: #38b2ac; /* Teal for active */
    }
    .status-badge-connecting {
      background-color: #f6ad55; /* Orange for connecting */
    }
    .status-badge-ended {
      background-color: #e53e3e; /* Red for ended */
    }

    .breadcrumb-link {
      color: #9ca3af;
      cursor: pointer;
      margin-right: 0.5rem;
    }
    .breadcrumb-link:hover {
      color: #4b5563;
    }
    .breadcrumb-current {
      color: #4b5563;
    }

    .messages-area {
      flex: 1;
      overflow-y: auto;
      padding: 2rem 1.5rem;
      display: flex;
      flex-direction: column;
      background-color: #f9f9f9; /* Light grey for chat background */
    }

    .msg-line {
      display: flex;
      width: 100%;
      margin-bottom: 1rem;
    }

    .justify-start {
      justify-content: flex-start;
    }

    .justify-end {
      justify-content: flex-end;
    }

    .bubble {
      max-width: 60%; /* Wider bubbles for full-screen */
      padding: 0.75rem 1rem;
      border-radius: 18px; /* More rounded bubbles */
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
      line-height: 1.4;
    }

    /* User is the sender (msgSendby === 1) */
    .user-bubble {
      background-color: #4a69bd; /* Primary Blue */
      color: white;
      border-bottom-right-radius: 4px; /* Tweak corner for sender */
    }

    /* Agent/System is the sender (msgSendby !== 1) */
    .agent-bubble {
      background-color: #ffffff; /* White bubble */
      color: #1f2937;
      border: 1px solid #e5e7eb;
      border-bottom-left-radius: 4px; /* Tweak corner for receiver */
    }

    .msg-text {
      font-size: 0.95rem;
      word-break: break-word;
      margin-bottom: 0.35rem;
    }

    .msg-time {
      font-size: 0.7rem;
      color: inherit; /* Inherit color from bubble */
      opacity: 0.7;
      text-align: right;
      margin-top: 0.25rem;
    }
    .user-bubble .msg-time {
      color: #ffffff;
    }


    .input-area {
      display: flex;
      align-items: center;
      padding: 1.5rem;
      background-color: white;
      border-top: 1px solid #e5e7eb;
      box-shadow: 0 -2px 5px rgba(0, 0, 0, 0.05);
    }

    .input-field {
      flex: 1;
      padding: 1rem 1.25rem;
      border: 1px solid #d1d5db;
      border-radius: 25px; /* Rounded input field */
      outline: none;
      font-size: 1rem;
      margin-right: 10px;
    }
    .input-field:focus {
      border-color: #4a69bd;
      box-shadow: 0 0 0 2px rgba(74, 105, 189, 0.2);
    }

    .send-button {
      padding: 1rem;
      min-width: 100px;
      background-color: #4a69bd;
      color: white;
      border-radius: 25px;
      border: none;
      cursor: pointer;
      transition: background-color 0.2s ease, transform 0.1s ease;
      font-weight: 600;
    }

    .send-button:hover:not(:disabled) {
      background-color: #3e5a9c;
      transform: translateY(-1px);
    }
    .send-button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
`;

// --- Placeholder Icon for Minimizing Chat (FiX replacement) ---
// Changed XIcon to a simple ArrowLeft for a full-screen app-style back button
const ArrowLeftIcon = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-6 h-6"
  >
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);
// Home Icon SVG
const HomeIcon = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
    <polyline points="9 22 9 12 15 12 15 22"></polyline>
  </svg>
);
// End Chat Icon (e.g., Circle with line through it)
const EndChatIcon = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
  </svg>
);

// --- Full Chat Widget Component (Refactored Agentchat) ---
const CHAT_API_URL = `${API_BASE_URL}/api/v2/chat/token`;
const WS_URL = "wss://cs-new-staging-backend-int.powerpush.ai/ws";
const USER_ID = "1001023998"; // Hardcoded user ID from Agentchat
const USER_ROLE = "user"; // Hardcoded user role from Agentchat

const ChatWidget = ({ conversationId, onMinimize }) => {
  const navigate = useNavigate();
  const socketRef = useRef(null);
  const [authOk, setAuthOk] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [token, setToken] = useState(null);
  const [rawMessage, setRawMessage] = useState(""); // For testing raw payloads
  const [isConversationActive, setIsConversationActive] = useState(true); // NEW STATE for enabling/disabling input

  // The conversation ID is fixed to the initial ticket ID provided by AppContent
  console.log(conversationId);

  const conversation = conversationId;
  const messagesEndRef = useRef(null);

  // Hardcoded flag for showing the input field (matching original Agentchat logic)
  const chathide = true;

  // Scroll bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // STEP 1: Fetch JWT Token
  const fetchToken = useCallback(async () => {
    try {
      const res = await fetch(CHAT_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: USER_ID,
          clientId: CLIENT_ID_V1,
          role: USER_ROLE,
        }),
      });

      if (!res.ok) throw new Error("Failed to fetch token");
      const data = await res.json();

      if (data?.data) {
        setToken(data.data);
        return data.data;
      } else {
        throw new Error("Token not found in response");
      }
    } catch (err) {
      console.error("❌ Token Error:", err);
      return null;
    }
  }, []);

  // --- NEW: Function to send the conversation.end message ---
  const endConversation = useCallback((conversationId) => {
    const ws = socketRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      const message = JSON.stringify({
        type: "conversation.end",
        conversationId: conversationId,
      });
      ws.send(message);
      console.log(`📤 Requesting to end conversation: ${conversationId}`);
    } else {
      console.warn("⚠️ WebSocket not open to send conversation end message.");
    }
  }, []);

  // STEP 2: WebSocket connection and message handling
  useEffect(() => {
    if (!token || !conversation) return;

    // Use socketRef.current for direct WebSocket operations
    let ws = new WebSocket(WS_URL);
    socketRef.current = ws;

    ws.onopen = () => {
      console.log("✅ WebSocket Connected");

      const authMsg = {
        type: "auth.init",
        token: token,
      };
      ws.send(JSON.stringify(authMsg));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log("📩 Parsed:", data);

        switch (data.type) {
          case "auth.ok":
            setAuthOk(true);
            const subscribeMsg = {
              type: "subscribe.conversation",
              conversationId: conversation,
            };
            ws.send(JSON.stringify(subscribeMsg));
            break;

          case "auth.error":
            console.error("❌ Auth error:", data);
            ws.close();
            break;

          case "error":
            console.error("⚠️ Error event:", data);
            if (data.message === "jwt expired") {
              console.warn("⚠️ Session expired. Fetching new token...");
              ws.close();
              setAuthOk(false);
              setToken(null);
            }
            break;

          case "message.commit":
            // console.log("📩 New message from server:", data);
            const newMsg = {
              id: data.conversationId,
              // Fallback to data.body if data.body.message is missing
              message: data.body?.message || data.body || "",
              sender: data.sender?.id,
              msgtime: data.body?.ts_server || new Date().toISOString(),
              msgSendby: data.msgType, // 1 for agent/self, 0 for customer/other
            };
            setMessages((prev) => [...prev, newMsg]);
            break;

          // --- NEW Conversation End Handlers ---
          case "conversation.end.ok":
            console.log(
              `🛑 Conversation End Acknowledged for CID: ${data.cid}`
            );
            break;

          case "conversation.ended":
            // Server broadcast that the conversation is closed
            setIsConversationActive(false);
            console.log(
              `❌ Conversation Ended: ${data.conversationId} by ${data.endedBy}`
            );
            break;
          // --- END NEW Handlers ---

          case "subscribe.ok":
          case "message.ack":
            // Logged in console, no state update needed
            break;

          default:
            console.log("ℹ️ Unknown event type:", data);
        }
      } catch (err) {
        console.error("⚠️ Message parse error:", err);
      }
    };

    ws.onerror = (err) => {
      console.error("⚠️ WebSocket Error:", err);
    };

    ws.onclose = () => {
      console.log("❌ WebSocket Disconnected.");
      setAuthOk(false);
    };

    return () => {
      ws.close();
    };
  }, [token, conversation]);

  // Effect to trigger initial token fetch and subsequent re-fetches upon token clear
  useEffect(() => {
    if (!token) {
      fetchToken();
    }
  }, [token, fetchToken]);

  // STEP 3: Send standard message
  const handleSendMessage = () => {
    if (
      !authOk ||
      !socketRef.current ||
      socketRef.current.readyState !== WebSocket.OPEN ||
      !newMessage.trim() ||
      !isConversationActive
    ) {
      console.warn(
        "Cannot send message. Connection not ready, message empty, or conversation inactive."
      );
      return;
    }

    const uniqueMsgId = crypto.randomUUID();
    const currentUtcTime = new Date().toISOString();

    const sendMsg = {
      type: "message.send",
      conversationId: conversation,
      clientMsgId: uniqueMsgId,
      msgType: 1, // 1 is typically used for agent/self send
      sender: { id: USER_ID, role: USER_ROLE }, // Required by some backends
      body: {
        msgTime: currentUtcTime,
        message: newMessage,
      },
    };

    socketRef.current.send(JSON.stringify(sendMsg));
    setNewMessage("");
  };

  // STEP 4: Send raw message (for testing)
  const handleSendRawMessage = () => {
    if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
      console.error("WebSocket not connected for raw send!");
      return;
    }
    if (!rawMessage.trim()) {
      console.warn("Raw message payload cannot be empty.");
      return;
    }

    try {
      socketRef.current.send(rawMessage);
      console.log("📤 Sent raw message payload:", rawMessage);
      setRawMessage("");
    } catch (error) {
      console.error("❌ Failed to send raw message:", error);
    }
  };

  // Format time
  const formatTime = (isoTime) => {
    try {
      const date = new Date(isoTime);
      return isNaN(date.getTime())
        ? ""
        : date.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          });
    } catch {
      return "";
    }
  };

  // Status display based on connection and conversation state
  let statusText;
  let statusClass;
  if (!isConversationActive) {
    statusText = "Conversation Ended";
    statusClass = "status-badge-ended";
  } else if (!authOk) {
    statusText = "Connecting...";
    statusClass = "status-badge-connecting";
  } else {
    statusText = "Active";
    statusClass = ""; // Use default active class
  }

  return (
    // Fixed positioning wrapper (Full Screen)
    <div className="fixed inset-0 z-50">
      <style>{chatStyles}</style> {/* Injecting custom CSS */}
      <div className="chat-page">
        {/* NEW: Sidebar Info (Customer/Ticket Data) */}
        <div className="sidebar-info">
          <h2 className="text-xl font-bold mb-5">Customer & Ticket Info</h2>
          <div className="space-y-3 text-sm flex-1 overflow-y-auto">
            <h3 className="font-semibold text-indigo-300 border-b border-indigo-500 pb-1">
              Customer Details
            </h3>
            <p>
              <span className="font-medium">Name:</span> {CUSTOMER_DATA.name}
            </p>
            <p>
              <span className="font-medium">Customer ID:</span>{" "}
              {CUSTOMER_DATA.customerId}
            </p>
            <p>
              <span className="font-medium">Email:</span> {CUSTOMER_DATA.email}
            </p>
            <p>
              <span className="font-medium">Contact:</span>{" "}
              {CUSTOMER_DATA.contactNumber}
            </p>
            <p>
              <span className="font-medium">Location:</span>{" "}
              {CUSTOMER_DATA.location}
            </p>

            <h3 className="font-semibold text-indigo-300 border-b border-indigo-500 pb-1 mt-6">
              Ticket Details
            </h3>
            <p>
              <span className="font-medium">Order ID:</span>{" "}
              {TICKET_DATA.orderId}
            </p>
            <p>
              <span className="font-medium">Status:</span> {TICKET_DATA.status}
            </p>
            <p>
              <span className="font-medium">Conversation ID:</span>{" "}
              {conversation}
            </p>
          </div>

          {/* Raw Message Test Area in Sidebar */}
          <div className="testing-area-container">
            <div className="testing-area-title">RAW WS MESSAGE SENDER</div>
            <textarea
              className="raw-input-field"
              placeholder='Enter raw JSON payload (e.g., {"type": "message.send", ...})'
              value={rawMessage}
              onChange={(e) => setRawMessage(e.target.value)}
              disabled={!authOk}
            />
            <button
              className="raw-send-button"
              onClick={handleSendRawMessage}
              disabled={!rawMessage.trim() || !authOk}
            >
              Send Raw Payload
            </button>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="chat-container">
          {/* Header/Title Bar */}
          <div className="header-bar">
            <div className="flex items-center">
              <button
                onClick={onMinimize}
                className="text-white hover:text-indigo-100 transition p-1 mr-4"
                aria-label="Back"
              >
                <ArrowLeftIcon />
              </button>
              <span className="header-title">Live Chat Support</span>
              <span className={`status-badge ml-4 ${statusClass}`}>
                {statusText}
              </span>
            </div>

            <div className="flex items-center space-x-4">
              {/* End Chat Button (for testing) */}
              {isConversationActive && (
                <button
                  onClick={() => endConversation(conversation)}
                  className="flex items-center text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-full px-3 py-1 transition"
                  aria-label="End Chat"
                >
                  <EndChatIcon className="w-4 h-4 mr-1" /> End Chat
                </button>
              )}
            </div>
          </div>

          {/* Messages Area */}
          <div className="messages-area">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`msg-line ${
                  msg.msgSendby === 1 ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`bubble ${
                    msg.msgSendby === 1 ? "user-bubble" : "agent-bubble"
                  }`}
                >
                  <p className="msg-text">{msg.message}</p>
                  <p className="msg-time">{formatTime(msg.msgtime)}</p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
            {!isConversationActive && (
              <div className="text-center text-red-600 text-base mt-6 p-3 bg-red-100 border border-red-300 rounded-lg shadow-sm">
                This conversation has been **closed** by the server or an agent.
              </div>
            )}
          </div>

          {/* Standard Input */}
          {chathide && (
            <div className="input-area">
              <input
                type="text"
                className="input-field"
                placeholder={
                  isConversationActive
                    ? "Type your message..."
                    : "Conversation is closed."
                }
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                disabled={!authOk || !conversation || !isConversationActive}
              />
              <button
                className="send-button"
                onClick={handleSendMessage}
                disabled={
                  !newMessage.trim() ||
                  !authOk ||
                  !conversation ||
                  !isConversationActive
                }
              >
                Send
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatWidget;
