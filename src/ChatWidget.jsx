// ChatWidget.js (Chat Component)

import React, { useState, useRef, useEffect, useCallback } from "react";
import { FiArrowLeft, FiXCircle } from "react-icons/fi";

// --- CONFIGURATION BLOCK (Repeated for self-contained use) ---
const API_BASE_URL = "https://cs-new-staging-backend-int.powerpush.ai";
const CHAT_API_URL = `${API_BASE_URL}/api/v2/chat/token`;
const WS_URL = "wss://cs-new-staging-backend-int.powerpush.ai/ws";
const CLIENT_ID_V1 = "c976ef7b-c7de-476d-bbaf-6637b78cbed6";
const USER_ID = "1001023998";
const USER_ROLE = "user";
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

// --- Custom Styles for Full-Screen Chat (Dynamic with Theme) ---
const chatStyles = (theme) => `
  .chat-page {
    height: 100vh;
    width: 100vw;
    display: flex;
    flex-direction: row;
    background-color: ${theme.chatBackground};
    overflow: hidden;
  }

  .sidebar-info {
    width: 300px;
    background-color: ${theme.sidebarBackground};
    color: white;
    padding: 20px;
    display: flex;
    flex-direction: column;
    border-right: 1px solid ${theme.primaryColor};
  }
  .sidebar-info h3 {
    color: ${theme.successColor};
    border-bottom: 1px solid ${theme.primaryColor};
  }

  .chat-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    background-color: white;
    overflow: hidden;
  }

  /* RAW MESSAGE SENDER (Themed Red for visibility/testing) */
  .testing-area-container {
    background-color: white;
    border: 1px solid ${theme.dangerColor};
    margin-top: 20px;
  }
  .testing-area-title {
    color: ${theme.dangerColor};
    border-bottom: 1px dashed ${theme.dangerColor};
  }
  .raw-input-field {
    border: 1px solid ${theme.dangerColor};
  }
  .raw-input-field:focus {
    border-color: ${theme.dangerColor};
  }
  .raw-send-button {
    background-color: ${theme.dangerColor};
  }
  .raw-send-button:hover:not(:disabled) {
    background-color: #A03131; /* Darker red on hover */
  }
  
  /* Header */
  .header-bar {
    background-color: ${theme.primaryColor};
    color: white;
  }
  .status-badge {
    background-color: ${theme.successColor};
  }
  .status-badge-connecting {
    background-color: ${theme.warningColor};
  }
  .status-badge-ended {
    background-color: ${theme.dangerColor};
  }
  .header-bar button:hover {
    color: #D1D5DB; /* Light hover effect */
  }
  
  /* Messages Area */
  .messages-area {
    background-color: ${theme.chatBackground};
  }

  /* Bubbles */
  .user-bubble {
    background-color: ${theme.userBubbleBg};
    color: ${theme.userBubbleText};
  }
  .agent-bubble {
    background-color: ${theme.agentBubbleBg};
    color: ${theme.agentBubbleText};
    border: 1px solid ${theme.agentBubbleBorder};
  }
  .user-bubble .msg-time {
    color: rgba(255, 255, 255, 0.8);
  }
  .agent-bubble .msg-time {
    color: rgba(0, 0, 0, 0.5);
  }

  /* Input Area */
  .input-area {
    background-color: white;
    border-top: 1px solid ${theme.agentBubbleBorder};
  }
  .input-field:focus {
    border-color: ${theme.primaryColor};
    box-shadow: 0 0 0 2px rgba(74, 105, 189, 0.2);
  }
  .send-button {
    background-color: ${theme.primaryColor};
  }
  .send-button:hover:not(:disabled) {
    background-color: #3e5a9c;
  }
`;

/**
 * Full Chat Widget Component (Customer View)
 * @param {string} conversationId - The active chat conversation ID.
 * @param {function} onMinimize - Function to return to the home view.
 * @param {object} theme - The theme object passed from App.js.
 */
const ChatWidget = ({ conversationId, onMinimize, theme }) => {
  const socketRef = useRef(null);
  const [authOk, setAuthOk] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [token, setToken] = useState(null);
  const [rawMessage, setRawMessage] = useState("");
  const [isConversationActive, setIsConversationActive] = useState(true);

  const conversation = conversationId;
  const messagesEndRef = useRef(null); // Hardcoded flag for showing the input field (matching original Agentchat logic)

  const chathide = true; // Scroll bottom when messages update

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]); // STEP 1: Fetch JWT Token

  const fetchToken = useCallback(async () => {
    // ... (Token fetching logic remains the same) ...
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
  }, []); // Function to send the conversation.end message

  const endConversation = useCallback((conversationId) => {
    // ... (Conversation end logic remains the same) ...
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
  }, []); // STEP 2: WebSocket connection and message handling

  useEffect(() => {
    if (!token || !conversation) return;

    let ws = new WebSocket(WS_URL);
    socketRef.current = ws;

    ws.onopen = () => {
      console.log("✅ WebSocket Connected");
      const authMsg = { type: "auth.init", token: token };
      ws.send(JSON.stringify(authMsg));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        switch (data.type) {
          case "auth.ok":
            setAuthOk(true);
            const subscribeMsg = {
              type: "subscribe.conversation",
              conversationId: conversation,
            };
            ws.send(JSON.stringify(subscribeMsg));
            break;
          case "message.commit":
            const newMsg = {
              id: data.conversationId,
              message: data.body?.message || data.body || "",
              sender: data.sender?.id,
              msgtime: data.body?.ts_server || new Date().toISOString(),
              msgSendby: data.msgType, // 1 for agent/self, 0 for customer/other (NOTE: Reversing for customer view)
            };
            setMessages((prev) => [...prev, newMsg]);
            break;
          case "conversation.ended":
            setIsConversationActive(false);
            console.log(`❌ Conversation Ended: ${data.conversationId}`);
            break;
          case "error":
            if (data.message === "jwt expired") {
              ws.close();
              setAuthOk(false);
              setToken(null);
            }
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
  }, [token, conversation]); // Effect to trigger initial token fetch

  useEffect(() => {
    if (!token) {
      fetchToken();
    }
  }, [token, fetchToken]); // STEP 3: Send standard message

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
      msgType: 1, // User/Customer message type
      sender: { id: USER_ID, role: USER_ROLE },
      body: { msgTime: currentUtcTime, message: newMessage },
    };

    socketRef.current.send(JSON.stringify(sendMsg));
    setNewMessage("");
  }; // STEP 4: Send raw message (for testing)

  const handleSendRawMessage = () => {
    // ... (Raw message logic remains the same) ...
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
  }; // Format time

  const formatTime = (isoTime) => {
    // ... (Format time logic remains the same) ...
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
  }; // Status display based on connection and conversation state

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
    statusClass = "";
  }

  return (
    // Fixed positioning wrapper (Full Screen)
    <div className="fixed inset-0 z-50">
            <style>{chatStyles(theme)}</style> {/* ⬅️ Injecting themed CSS */} 
         {" "}
      <div className="chat-page">
                {/* Sidebar Info (Customer/Ticket Data) */}       {" "}
        <div className="sidebar-info">
                   {" "}
          <h2 className="text-xl font-bold mb-5">Customer & Ticket Info</h2>   
               {" "}
          <div className="space-y-3 text-sm flex-1 overflow-y-auto">
                        <h3 className="font-semibold pb-1">Customer Details</h3>
                       {" "}
            <p>
                            <span className="font-medium">Name:</span>{" "}
              {CUSTOMER_DATA.name}           {" "}
            </p>
                       {" "}
            <p>
                            <span className="font-medium">Customer ID:</span>  
                          {CUSTOMER_DATA.customerId}           {" "}
            </p>
                       {" "}
            <p>
                            <span className="font-medium">Email:</span>{" "}
              {CUSTOMER_DATA.email}           {" "}
            </p>
                       {" "}
            <h3 className="font-semibold pb-1 mt-6">Ticket Details</h3>         
             {" "}
            <p>
                            <span className="font-medium">Order ID:</span>      
                      {TICKET_DATA.orderId}           {" "}
            </p>
                       {" "}
            <p>
                           {" "}
              <span className="font-medium">Conversation ID:</span>            
                {conversation}           {" "}
            </p>
                     {" "}
          </div>
                    {/* Raw Message Test Area in Sidebar */}         {" "}
          <div className="testing-area-container">
                       {" "}
            <div className="testing-area-title">RAW WS MESSAGE SENDER</div>     
                 {" "}
            <textarea
              className="raw-input-field"
              placeholder="Enter raw JSON payload..."
              value={rawMessage}
              onChange={(e) => setRawMessage(e.target.value)}
              disabled={!authOk}
            />
                       {" "}
            <button
              className="raw-send-button"
              onClick={handleSendRawMessage}
              disabled={!rawMessage.trim() || !authOk}
            >
                            Send Raw Payload            {" "}
            </button>
                     {" "}
          </div>
                 {" "}
        </div>
                {/* Main Chat Area */}       {" "}
        <div className="chat-container">
                    {/* Header/Title Bar */}         {" "}
          <div className="header-bar">
                       {" "}
            <div className="flex items-center">
                           {" "}
              <button
                onClick={onMinimize}
                className="text-white hover:text-indigo-100 transition p-1 mr-4"
                aria-label="Back"
              >
                                <FiArrowLeft className="w-6 h-6" />             {" "}
              </button>
                           {" "}
              <span className="header-title">Live Chat Support</span>           
               {" "}
              <span className={`status-badge ml-4 ${statusClass}`}>
                                {statusText}             {" "}
              </span>
                         {" "}
            </div>
                       {" "}
            <div className="flex items-center space-x-4">
                            {/* End Chat Button (for testing) */}             {" "}
              {isConversationActive && (
                <button
                  onClick={() => endConversation(conversation)}
                  style={{ backgroundColor: theme.dangerColor }}
                  className="flex items-center text-sm font-medium text-white hover:bg-red-700 rounded-full px-3 py-1 transition"
                  aria-label="End Chat"
                >
                                    <FiXCircle className="w-4 h-4 mr-1" /> End
                  Chat                {" "}
                </button>
              )}
                         {" "}
            </div>
                     {" "}
          </div>
                    {/* Messages Area */}         {" "}
          <div className="messages-area">
                       {" "}
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`msg-line ${
                  msg.msgSendby === 1 ? "justify-end" : "justify-start"
                }`}
              >
                               {" "}
                <div
                  className={`bubble ${
                    msg.msgSendby === 1 ? "user-bubble" : "agent-bubble"
                  }`}
                >
                                    <p className="msg-text">{msg.message}</p>   
                               {" "}
                  <p className="msg-time">{formatTime(msg.msgtime)}</p>         
                       {" "}
                </div>
                             {" "}
              </div>
            ))}
                        <div ref={messagesEndRef} />           {" "}
            {!isConversationActive && (
              <div
                style={{
                  color: theme.dangerColor,
                  borderColor: theme.dangerColor,
                  backgroundColor: "#FEE2E2",
                }}
                className="text-center text-base mt-6 p-3 border rounded-lg shadow-sm"
              >
                                This conversation has been **closed** by the
                server or an agent.              {" "}
              </div>
            )}
                     {" "}
          </div>
                    {/* Standard Input */}         {" "}
          {chathide && (
            <div className="input-area">
                           {" "}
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
                           {" "}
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
                                Send              {" "}
              </button>
                         {" "}
            </div>
          )}
                 {" "}
        </div>
             {" "}
      </div>
         {" "}
    </div>
  );
};

export default ChatWidget;
