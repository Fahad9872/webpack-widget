// App.js (Parent Component)

import React, { useState } from "react";
import { HashRouter, Routes, Route, useNavigate } from "react-router-dom";
import axios from "axios";
import { FiMessageSquare } from "react-icons/fi";
import ChatWidget from "./ChatWidget";
import CustomerSupport from "./CustomerSupport";
import CustomerSupportChat from "./Customersupportchat";

// --- CONFIGURATION BLOCK ---
const API_BASE_URL = "https://cs-new-staging-backend-int.powerpush.ai";
const API_BASE_URL_V1 = `${API_BASE_URL}/api/v1`;
const API_BASE_URL_V2 = `${API_BASE_URL}/api/v2`;
const CLIENT_ID_V1 = "c976ef7b-c7de-476d-bbaf-6637b78cbed6";
const CUSTOMER_DATA = {
  contactNumber: "8153831635",
  customerId: "65745fbe-25da-4c4f-abfc-d00959129d07",
  email: "8153831635@gmail.com",
  location: "Sultanpur, Uttar Pradesh",
  name: "Test Hardik",
};
const TICKET_DATA = {
  orderId: "16381847",
  status: "OPEN",
};
// --- END CONFIGURATION BLOCK ---

const DEFAULT_THEME = {
  primaryColor: "#4A69BD",
  successColor: "#38B2AC",
  dangerColor: "#E53E3E",
  warningColor: "#F6AD55",
  chatBackground: "#f9f9f9",
  sidebarBackground: "#2c3e50",
  userBubbleBg: "#4A69BD",
  userBubbleText: "#ffffff",
  agentBubbleBg: "#ffffff",
  agentBubbleText: "#1f2937",
  agentBubbleBorder: "#e5e7eb",
};

function AppContent() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState(DEFAULT_THEME);
  const [conversationId, setConversationId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleChatWithUs = () => {
    navigate("/customerSupport");
  };

  return (
    <>
      {/* FLOATING CHAT BUTTON ONLY ON HOME PAGE */}
      <Routes>
        <Route
          path="/"
          element={
            <button
              onClick={handleChatWithUs}
              style={{
                padding: "8px 8px",
                fontSize: "18px",
                borderRadius: "8px",
                backgroundColor: isLoading
                  ? theme.warningColor
                  : theme.primaryColor,
                color: "white",
                border: "none",
                cursor: isLoading ? "not-allowed" : "pointer",
                transition: "background-color 0.2s",
                display: "flex",
                position: "fixed",
                bottom: "30px",
                right: "30px",
                alignItems: "center",
                boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
              }}
            >
              <FiMessageSquare className="w-5 h-5" /> Start Live Chat
            </button>
          }
        />

        {/* DOES NOT OVERRIDE MAIN PAGE */}
        <Route
          path="/customerSupport"
          element={
            <div className="">
              <CustomerSupport />
            </div>
          }
        />

        <Route path="/customersupportchat" element={<CustomerSupportChat />} />

        <Route
          path="/chat-with-us"
          element={
            conversationId ? (
              <ChatWidget
                conversationId={conversationId}
                onMinimize={() => navigate("/")}
                theme={theme}
              />
            ) : (
              <div style={{ textAlign: "center", marginTop: "100px" }}>
                <h2>Starting Chat...</h2>
                <button onClick={() => navigate("/")}>Go Home</button>
              </div>
            )
          }
        />
      </Routes>
    </>
  );
}

const App = () => <AppContent />;
export default App;

// // 🌐 Wrapper component for Router setup
// // This must wrap the App component to use `useNavigate` and `Routes`.
// const Root = () => (
//   <Router>
//     <App />
//   </Router>
// );

// export default Root;

// import React, { useState } from "react";
// import {
//   HashRouter as Router,
//   Routes,
//   Route,
//   useNavigate,
// } from "react-router-dom";
// import axios from "axios";
// import ChatWidget from "./ChatWidget";

// // --- CONFIGURATION BLOCK ---
// const API_BASE_URL = "https://cs-new-staging-backend-int.powerpush.ai";
// const API_BASE_URL_V1 = `${API_BASE_URL}/api/v1`;
// const API_BASE_URL_V2 = `${API_BASE_URL}/api/v2`;
// const CLIENT_ID_V1 = "1cd45ece-831c-444d-b3ee-556fcd854edc";
// const CUSTOMER_ID = "09e931e8-12a8-42cc-b0cb-f27e03da3760";
// const ORDER_ID = "16381847";
// const BOT_FLOW_ID = "cbe091ab-7a5b-4d26-bfb1-70a50ce6ffe0";
// // --- END CONFIGURATION BLOCK ---

// /**
//  * The main application component that sets up the router and state.
//  */
// function App() {
//   // conversationId will now be the TICKET ID for Bot mode initially
//   const [conversationId, setConversationId] = useState(null);
//   const [chatMode, setChatMode] = useState(null); // 'agent' or 'bot'
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState(null);

//   // New state to hold the TICKET ID specifically for bot's late start
//   const [botTicketId, setBotTicketId] = useState(null);

//   const navigate = useNavigate();

//   // 1. Common function to create a ticket (needed for both Agent and Bot)
//   const createTicket = async () => {
//     const data = {
//       clientId: CLIENT_ID_V1,
//       customerId: CUSTOMER_ID,
//       orderId: ORDER_ID,
//       status: "OPEN",
//     };
//     const result = await axios.post(`${API_BASE_URL_V1}/ticket`, data);

//     if (result.data.statusCode !== 201 || !result.data?.data?.id) {
//       throw new Error("Failed to create ticket.");
//     }
//     return result.data.data.id;
//   };

//   // 2. Handler for AGENT chat flow (Escalation Target & Initial Entry)
//   const handleChatWithAgent = async () => {
//     const isEscalation = chatMode === "bot";

//     setIsLoading(true);
//     setError(null);

//     // Clear bot state if switching modes
//     if (!isEscalation) {
//       setConversationId(null);
//       setBotTicketId(null);
//     }
//     setChatMode("agent");

//     try {
//       console.log("1. Creating Ticket...");
//       const ticketId = botTicketId || (await createTicket()); // Use existing ticket if escalating

//       // 2. Create Chat Session for Agent
//       console.log("2. Creating Agent Chat Session...");
//       const createRes = await fetch(`${API_BASE_URL_V2}/chat/create`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           clientId: CLIENT_ID_V1,
//           ticketId: ticketId,
//           subject: isEscalation
//             ? "Bot Escalation Request"
//             : "Agent Chat Request",
//         }),
//       });

//       const createData = await createRes.json();
//       if (createData?.statusCode === 201 && createData?.data?.conversation) {
//         // SUCCESS: Update conversation ID and navigate
//         setConversationId(createData.data.conversation);
//         setBotTicketId(null); // Clear ticket ID once conversation ID is set
//         navigate(`/chat-with-us`);
//       } else {
//         console.error("❌ Agent Chat creation failed:", createData);
//         throw new Error("Agent Conversation ID not received from API.");
//       }
//     } catch (err) {
//       console.error("❌ Agent Chat Initiation Failed:", err);
//       setError("Failed to start agent chat. See console for details.");
//       if (!isEscalation) {
//         setChatMode(null);
//       }
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // 3. Handler for BOT chat flow (Now only creates TICKET)
//   const handleChatWithBot = async () => {
//     setIsLoading(true);
//     setError(null);
//     setConversationId(null);
//     setBotTicketId(null);
//     setChatMode("bot");

//     try {
//       console.log("1. Creating Ticket (for Bot)...");
//       const ticketId = await createTicket();

//       // Store the ticketId in the state. ChatWidget will use this to call the start API later.
//       setBotTicketId(ticketId);

//       // Navigate to the chat screen, which will show the "Start" button
//       navigate(`/chat-with-us`);
//     } catch (err) {
//       console.error("❌ Bot Ticket Creation Failed:", err);
//       setError(
//         "Failed to start bot flow: Ticket creation failed. See console for details."
//       );
//       setChatMode(null);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleMinimize = () => {
//     // Clear all state and navigate to home route
//     setConversationId(null);
//     setBotTicketId(null);
//     setChatMode(null);
//     navigate("/");
//   };

//   const isConnecting = isLoading && conversationId === null;

//   const FloatingChatButton = (
//     <div
//       style={{
//         textAlign: "center",
//         fontFamily: "Inter, sans-serif",
//         padding: "20px",
//       }}
//     >
//       <h1>Welcome to the Service Portal</h1>
//       <p>Choose your preferred way to chat:</p>

//       <div
//         style={{
//           display: "flex",
//           justifyContent: "center",
//           gap: "20px",
//           marginTop: "20px",
//         }}
//       >
//         {/* Button 1: Chat with Agent (Initial Entry) */}
//         <button
//           onClick={handleChatWithAgent}
//           disabled={isLoading}
//           style={{
//             padding: "10px 20px",
//             fontSize: "16px",
//             borderRadius: "5px",
//             backgroundColor:
//               chatMode === "agent" && isConnecting ? "#9ca3af" : "#2563eb",
//             color: "white",
//             border: "none",
//             cursor: isLoading ? "not-allowed" : "pointer",
//             transition: "background-color 0.2s",
//           }}
//         >
//           {chatMode === "agent" && isConnecting
//             ? "Connecting Agent..."
//             : "🧑‍💻 Chat with Agent"}
//         </button>

//         {/* Button 2: Chat with Bot (Initial Entry) */}
//         <button
//           onClick={handleChatWithBot}
//           disabled={isLoading}
//           style={{
//             padding: "10px 20px",
//             fontSize: "16px",
//             borderRadius: "5px",
//             backgroundColor:
//               chatMode === "bot" && isConnecting ? "#9ca3af" : "#059669",
//             color: "white",
//             border: "none",
//             cursor: isLoading ? "not-allowed" : "pointer",
//             transition: "background-color 0.2s",
//           }}
//         >
//           {chatMode === "bot" && isConnecting
//             ? "Starting Bot..."
//             : "🤖 Chat with Bot"}
//         </button>
//       </div>

//       {error && <p style={{ color: "red", marginTop: "10px" }}>{error}</p>}
//     </div>
//   );

//   return (
//     <Routes>
//       <Route path="/" element={FloatingChatButton} />
//       <Route
//         path="/chat-with-us"
//         element={
//           conversationId || botTicketId ? (
//             <ChatWidget
//               // conversationId is the actual conversation ID for Agent,
//               // or the TICKET ID for Bot before starting the flow.
//               conversationId={conversationId}
//               ticketId={botTicketId} // Pass the ticket ID explicitly for bot start
//               chatMode={chatMode}
//               onMinimize={handleMinimize}
//               onEscalateToAgent={handleChatWithAgent}
//               // Loading state is only needed for escalation inside ChatWidget now
//               isEscalationLoading={chatMode === "agent" && isLoading}
//               // New prop to update conversation ID from inside ChatWidget
//               onConversationStarted={setConversationId}
//             />
//           ) : (
//             // Fallback logic
//             <div style={{ textAlign: "center", marginTop: "100px" }}>
//               <h2>No Active Chat Session.</h2>
//               <p>
//                 Please go back to the{" "}
//                 <button
//                   onClick={() => navigate("/")}
//                   style={{
//                     background: "none",
//                     border: "none",
//                     color: "#2563eb",
//                     cursor: "pointer",
//                     textDecoration: "underline",
//                   }}
//                 >
//                   homepage
//                 </button>{" "}
//                 and choose a chat option.
//               </p>
//             </div>
//           )
//         }
//       />
//     </Routes>
//   );
// }

// export default App;
