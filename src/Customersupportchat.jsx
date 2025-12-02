import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { IoIosArrowForward, IoIosHome } from "react-icons/io";
import { FiSend } from "react-icons/fi";
import { RiCloseCircleLine } from "react-icons/ri";
import AuthApi from "./AuthApi";
import { useTheme } from "./ThemeContextProvider";

const SOCKET_URL = "wss://cs-new-staging-backend-int.powerpush.ai/ws";

const formatTimestamp = (date) => {
  if (!date) return "";
  const optionsDate = { day: "numeric", month: "short" };
  const optionsTime = { hour: "2-digit", minute: "2-digit", hour12: true };
  try {
    const dateObject = new Date(date);
    if (isNaN(dateObject.getTime())) return "Invalid Date";
    return `${dateObject.toLocaleDateString(
      "en-GB",
      optionsDate
    )}, ${dateObject.toLocaleTimeString("en-US", optionsTime)}`;
  } catch (e) {
    console.error("Error formatting date:", e);
    return "Error formatting date";
  }
};

const CustomerSupportChat = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const chatEndRef = useRef(null);
  const data = location.state;
  const ticketId = data?.ticketdata?.id;
  const [messages, setMessages] = useState([]);
  const [disabledOptionsMessages, setDisabledOptionsMessages] = useState([]);
  const [replyingToMessage, setReplyingToMessage] = useState(null);

  // Helper to add initial non-socket messages (like error or initial bot response)
  const addMessage = (msg) => {
    setMessages((prev) => {
      const uniqueId =
        msg.id || `msg-${Date.now()}-${Math.random().toString(16).slice(2)}`;

      // Prevent duplicates in initial load logic
      if (msg.id && prev.some((m) => m.id === msg.id)) {
        return prev;
      }
      return [
        ...prev,
        {
          id: uniqueId,
          timestamp: msg.timestamp || new Date(),
          msgSendby: msg.sender === "support" || msg.msgSendby === 2 ? 2 : 1,
          ...msg,
        },
      ];
    });
  };

  const latestOptionsMessageId = messages
    .slice()
    .reverse()
    .find((msg) => msg.type === "choice")?.id;
  const isLatestOptionsMessage = (messageId) =>
    messageId === latestOptionsMessageId;

  useEffect(() => {
    if (!ticketId) {
      addMessage({
        sender: "support",
        type: "error",
        text: "Ticket ID not found. Cannot start chat.",
      });
      return;
    }
    // Initial data load:
    if (data?.startdata?.rootNode) {
      handleIncomingResponse(data?.startdata?.rootNode, new Date());
    }
    fetchInitialMessages();
  }, [ticketId, data?.startdata?.rootNode]);

  const fetchInitialMessages = async () => {
    try {
      await AuthApi.autoresponse(ticketId);
    } catch {
      addMessage({
        sender: "support",
        type: "error",
        text: "Error loading chat. Please try again.",
      });
    }
  };

  const handleIncomingResponse = (responseData, timestamp) => {
    if (!responseData) {
      addMessage({
        sender: "support",
        type: "text",
        text: "Unable to load initial options.",
      });
      return;
    }
    if (responseData.type === "choice") {
      addMessage({
        id: responseData.id,
        sender: "support",
        type: "choice",
        text: responseData.title || "Please select your issue",
        timestamp: responseData.createdAt,
        options: responseData.options,
      });
    } else if (responseData.type === "message") {
      addMessage({
        id: responseData.id,
        sender: "support",
        type: "text",
        text: responseData.botResponse,
        timestamp: responseData.createdAt,
      });
    } else if (responseData.messageType === "END_BLOCK") {
      if (responseData.endBlock.options?.length) {
        addMessage({
          id: responseData.logId,
          sender: "support",
          type: "options",
          text: responseData.endBlock.title || "Further options:",
          timestamp,
          options: responseData.endBlock.options,
        });
      } else {
        addMessage({
          id: responseData.logId,
          sender: "support",
          type: "text",
          text: responseData.endBlock.title || "Conversation ended.",
          timestamp,
        });
      }
    } else {
      addMessage({
        id: responseData.logId,
        sender: "support",
        type: "text",
        text:
          responseData.response ||
          `Unexpected message type: ${responseData.messageType}`,
        timestamp,
      });
    }
  };

  const [socket, setSocket] = useState(null);
  const [authOk, setAuthOk] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [chathide, setChathide] = useState(false);
  const [token, setToken] = useState(null);
  const [conversation, setConversation] = useState(null);
  const messagesEndRef = useRef(null);

  const hardik = async () => {
    const data1 = {
      customerId: "65745fbe-25da-4c4f-abfc-d00959129d07",
      clientId: "c976ef7b-c7de-476d-bbaf-6637b78cbed6",
      orderId: "16381847",
      status: "OPEN",
    };
    const responseData = await AuthApi.ticket(data1);
    if (responseData.statusCode === 201) {
      try {
        const createRes = await fetch(
          "https://cs-new-staging-backend-int.powerpush.ai/api/v2/chat/create",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              customerId: "65745fbe-25da-4c4f-abfc-d00959129d07",
              clientId: "c976ef7b-c7de-476d-bbaf-6637b78cbed6",
              ticketId: responseData?.data?.id,
              subject: "dcsdcs",
            }),
          }
        );
        if (!createRes.ok) throw new Error("Failed to create chat");
        const createData = await createRes.json();
        if (createData?.statusCode == 201) {
          try {
            const res = await fetch(
              "https://cs-new-staging-backend-int.powerpush.ai/api/v2/chat/token",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  userId: "1000433881",
                  clientId: "c976ef7b-c7de-476d-bbaf-6637b78cbed6",
                  role: "user",
                }),
              }
            );
            if (!res.ok) throw new Error("Failed to fetch token");
            const data = await res.json();
            if (data?.data) {
              console.log("➡️ Navigating now...");
              setConversation(createData?.data?.conversation);
              setToken(data.data);
              setChathide(true);
            } else {
              throw new Error("Token not found in response");
            }
          } catch (err) {
            console.error("❌ Token Error:", err);
            alert("Authorization failed. Unable to fetch token.");
          }
        } else {
          console.error("❌ Chat creation failed:", createData);
        }
      } catch (err) {
        console.error("❌ Chat Create Error:", err);
      }
    }
  };

  const handleOptionSelect = async (label, msgId, option) => {
    if (disabledOptionsMessages.includes(msgId)) return;
    setDisabledOptionsMessages((prev) => [...prev, msgId]);
    addMessage({
      id: crypto.randomUUID(),
      sender: {
        role: "user",
      },
      type: "user_choice",
      message: label,
      context: {
        senderName: "Support",
        prompt: messages.find((m) => m.id === msgId)?.text || "You selected:",
      },
    });
    if (label.toLowerCase().includes("agent")) {
      try {
        const res = await AuthApi.assignAgent({ ticketId });
        if (res.statusCode === 200) {
          addMessage({
            sender: "support",
            type: "text",
            text: res.data.message || "Agent assigned successfully.",
          });
          const createRes = await fetch(
            "https://cs-new-staging-backend-int.powerpush.ai/api/v2/chat/create",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                clientId: "5117047b-4589-4757-879c-7ed5ed91a164",
                ticketId: data?.ticketdata?.id,
                subject: "dcsdcs",
              }),
            }
          );
          const createData = await createRes.json();
          if (createData?.statusCode === 201) {
            navigate("/Agentchat", {
              state: {
                conversation: createData?.data?.conversation,
                ticketdata: res.data,
                ticketId: data.ticketdata,
                chathide: true,
              },
            });
          }
        }
      } catch {
        addMessage({
          sender: "support",
          type: "error",
          text: "Failed to assign agent. Please try again later.",
        });
      }
      return;
    }
    if (label === "Close My Ticket") {
      try {
        const res = await AuthApi.changeTicketStatus({
          ticketId,
          status: "CLOSED",
        });
        if (res.statusCode === 200) {
          addMessage({
            sender: "support",
            type: "text",
            text: res.data.message || "Ticket closed successfully.",
          });
        }
      } catch {
        addMessage({
          sender: "support",
          type: "error",
          text: "Failed to close ticket.",
        });
      }
      return;
    }
    try {
      const res = await AuthApi.customerNext({
        optionId: option.id,
        sessionId: data?.startdata?.session?.id,
      });
      if (res?.success === false) {
        await AuthApi.end({ sessionId: data?.startdata?.session?.id });
      } else {
        handleIncomingResponse(
          res?.data?.nextNode,
          res?.data?.nextNode?.createdAt
            ? new Date(res?.data?.nextNode?.createdAt)
            : new Date()
        );
        if (option?.isEscalation === true) {
          hardik();
        }
      }
    } catch {
      addMessage({
        sender: "support",
        type: "error",
        text: "Error processing your selection.",
      });
    }
  };

  const handleReply = (messageId) => {
    const messageToReply = messages.find((m) => m.id === messageId);
    setReplyingToMessage(messageToReply);
    const inputField = document.getElementById("message-input");
    if (inputField) {
      inputField.focus();
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!token) return;
    let ws = new WebSocket(SOCKET_URL);
    setSocket(ws);
    ws.onopen = () => {
      console.log("✅ WebSocket Connected");
      const authMsg = { type: "auth.init", token };
      ws.send(JSON.stringify(authMsg));
      console.log("📤 Sent auth.init:", authMsg);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log("📩 Parsed:", data);

        switch (data.type) {
          case "auth.ok":
            console.log("✅ Auth Successful");
            setAuthOk(true);
            const subscribeMsg = {
              type: "subscribe.conversation",
              conversationId: conversation,
            };
            ws.send(JSON.stringify(subscribeMsg));
            console.log("📤 Sent subscribe:", subscribeMsg);
            break;

          case "auth.error":
            console.error("❌ Auth error:", data);
            alert("Authorization failed! Closing connection.");
            ws.close();
            break;

          case "error":
            console.error("⚠️ Error event:", data);
            if (data.message === "jwt expired") {
              alert("⚠️ Session expired. Fetching new token...");
              ws.close();
              setAuthOk(false);
              (async () => {
                try {
                } catch (err) {
                  console.error("❌ Token refresh failed:", err);
                  alert("Please login again.");
                  navigate("/login");
                }
              })();
            } else {
              alert(data.message || "An error occurred");
            }
            break;

          case "subscribe.ok":
            console.log("✅ Subscribed to:", conversation);
            break;

          case "message.ack":
            console.log("✅ Message acknowledged:", data);
            break;

          case "message.commit":
            console.log("📩 New message (COMMIT) from server:", data);

            const serverMsgId = data.logId || crypto.randomUUID();
            const receivedClientMsgId = data.clientMsgId;

            setMessages((prevMessages) => {
              // Create a set of IDs to check for and filter out
              const idsToFilter = new Set();

              // 1. If it's an optimistic update response, mark the old ID for removal
              if (receivedClientMsgId) {
                idsToFilter.add(receivedClientMsgId);
              }

              // 2. Mark the incoming server ID for removal if it already exists (safety)
              if (prevMessages.some((msg) => msg.id === serverMsgId)) {
                idsToFilter.add(serverMsgId);
              }

              // Filter out the old/duplicate IDs
              let filteredMessages = prevMessages.filter(
                (msg) => !idsToFilter.has(msg.id)
              );

              // 3. Construct the official incoming message payload
              const newIncomingMsg = {
                id: serverMsgId,
                // Use data.body.message for the text
                message: data.body.message || "",
                sender: data.senderId,
                msgtime: data.body.ts_server,
                msgSendby: data.msgType,
                status: data.status || "delivered",
                // *** CRITICAL: Use server's replyTo context directly ***
                replyTo: data.body.replyTo,
              };

              // 4. Add the new message only if the list has changed (prevents unnecessary re-adds)
              if (
                idsToFilter.size > 0 ||
                !prevMessages.some((msg) => msg.id === serverMsgId)
              ) {
                return [...filteredMessages, newIncomingMsg];
              }

              return prevMessages;
            });
            break;

          case "unsubscribe.ok":
            console.log("✅ Unsubscribed successfully:", data.conversationId);
            break;

          case "conversation.end.ok":
            console.log("✅ Conversation end acknowledged:", data.cid);
            alert("Chat ended successfully!");
            setChathide(false);
            break;

          case "conversation.ended":
            console.log("🚫 Chat ended by someone else:", data);
            alert("This chat has been ended.");
            setChathide(false);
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
      console.log("❌ WebSocket Disconnected. Retrying...");
      setAuthOk(false);
      setTimeout(() => {
        if (token) setSocket(new WebSocket(SOCKET_URL));
      }, 3000);
    };
    return () => {
      ws.close();
    };
  }, [token, conversation]);

  const handleSendMessage = () => {
    if (!authOk) {
      alert("Please wait — authentication in progress!");
      return;
    }
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      alert("WebSocket not connected!");
      return;
    }
    if (!newMessage.trim()) return;

    const clientMsgId = crypto.randomUUID();
    const currentTime = new Date();
    const currentUtcTime = currentTime.toISOString();

    // 1. Prepare the reply context with seq and preview
    const replyContext = replyingToMessage
      ? {
          // Assuming 'seq' is available on the message object, otherwise use 0 or handle derivation
          // *** CRITICAL: Using ID/Placeholder since 'seq' and 'preview' are missing in current message structure ***
          seq: replyingToMessage.seq || 0, // Fallback to 0 if seq is not stored on the message object
          clientMsgId: replyingToMessage.id,
          // Use message or text for the preview
          preview:
            replyingToMessage.message ||
            replyingToMessage.text ||
            "Replied Message",
        }
      : null;

    // 2. Build the server-required message body structure
    const messageBody = {
      msgTime: currentUtcTime,
      message: newMessage, // Message text
    };

    if (replyContext) {
      // Add reply context fields directly to the body payload
      messageBody.replyTo = replyContext;
    }

    // 3. Send the message
    socket.send(
      JSON.stringify({
        type: "message.send",
        conversationId: conversation,
        clientMsgId: clientMsgId, // Sent to server for acknowledgment
        msgType: 1,
        sender: { id: "1001023998", role: "user" },
        body: messageBody, // Send the full messageBody object here (containing message, msgTime, and replyTo)
      })
    );

    // 4. Add the message to state immediately (optimistic update)
    // setMessages((prevMessages) => [
    //   ...prevMessages,
    //   {
    //     id: clientMsgId, // Use the client ID for temporary tracking
    //     message: newMessage,
    //     timestamp: currentTime,
    //     msgSendby: 1, // User message
    //     status: "sending", // Indicate it's not confirmed yet
    //     replyTo: replyContext,
    //   },
    // ]);

    setNewMessage("");
    setReplyingToMessage(null);
  };

  const handleEndChat = () => {
    if (!socket || socket.readyState !== WebSocket.OPEN) return;
    if (!conversation) return;
    socket.send(
      JSON.stringify({
        type: "unsubscribe.conversation",
        conversationId: conversation,
      })
    );
    setTimeout(() => {
      socket.send(
        JSON.stringify({
          type: "conversation.end",
          conversationId: conversation,
        })
      );
    }, 500);
  };

  const getOriginalMessageText = (replyToId) => {
    const originalMessage = messages.find((m) => m.id === replyToId);
    return originalMessage
      ? originalMessage.text || originalMessage.message || "Original Message"
      : "Original Message Not Found";
  };

  return (
    <div className="bg-gray-50 flex justify-center min-h-screen font-poppins h-screen w-full">
      <div className="flex flex-col w-full bg-white shadow-xl rounded-lg overflow-hidden h-full ">
        {/* Header (Static) */}
        <div className="p-4 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center text-sm">
            <span
              className="text-gray-400 hover:text-gray-700 mr-1 cursor-pointer"
              onClick={() => navigate("/")}
            >
              <IoIosHome size={20} className="inline" />
            </span>
            <span className="mx-1 text-gray-400">/</span>
            <span
              className="text-gray-400 hover:text-gray-700 cursor-pointer"
              onClick={() => navigate("/customersupport")}
            >
              Customer Support
            </span>
            <span className="mx-1 text-gray-400">/</span>
            <span className="text-gray-600 font-medium">Support Chat</span>
          </div>
          <div className="text-center mt-3">
            <span
              className="text-[14px] px-4 py-1.5 border rounded-full font-medium"
              style={{
                color: theme.primaryColor,
                backgroundColor: theme.primaryColor + "10",
                borderColor: theme.primaryColor + "33",
              }}
            >
              Support Takes up to 5 minutes to reply
            </span>
          </div>
        </div>

        {/* Messages (Dynamic height and scrollable) */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5 bg-gray-50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.msgSendby === 1 ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[80%] cursor-pointer ${
                  msg.msgSendby === 2 ? "items-start" : "items-end"
                }`}
                onDoubleClick={() => {
                  if (
                    msg.type !== "error" &&
                    msg.type !== "choice" &&
                    msg.type !== "options"
                  ) {
                    handleReply(msg.id);
                  }
                }}
              >
                {/* Display Reply Context in the Message Bubble */}
                {msg.replyTo && (
                  <div
                    className={`p-2 mb-1 rounded-t-lg text-xs font-medium max-w-full ${
                      msg.msgSendby === 1
                        ? "bg-white/50 border-l-4"
                        : "bg-gray-100/50 border-l-4"
                    }`}
                    style={{
                      borderColor:
                        msg.msgSendby === 1 ? theme.primaryColor : "#ccc",
                      marginLeft: msg.msgSendby === 2 ? "44px" : "0",
                      marginRight: msg.msgSendby === 1 ? "0" : "0",
                      borderRadius:
                        msg.msgSendby === 1
                          ? "16px 16px 0 16px"
                          : "16px 16px 16px 0",
                    }}
                  >
                    <p
                      className={`font-bold ${
                        messages.find((m) => m.id === msg.replyTo.messageId)
                          ?.msgSendby === 1
                          ? `text-gray-800`
                          : `text-[${theme.primaryColor}]`
                      }`}
                    >
                      {messages.find((m) => m.id === msg.replyTo.messageId)
                        ?.msgSendby === 1
                        ? "You"
                        : "Support"}
                    </p>
                    <p className="text-gray-600 truncate">
                      {/* Use preview if available from server, otherwise fall back to local function */}
                      {msg.replyTo.preview ||
                        getOriginalMessageText(msg.replyTo.messageId)}
                    </p>
                  </div>
                )}
                {/* Support Message */}
                {msg.msgSendby === 2 && (
                  <div className="flex items-start max-w-full">
                    <img
                      src="https://media.istockphoto.com/id/1353814664/vector/support-customer-24-7-silhouette-icon-help-service-call-center-logo-headphone-with-bubble.jpg?s=612x612&w=0&k=20&c=lLVd-J-OicmgNpHtaI7CU6mMsAyVW60CqD7NnEYyhcQ="
                      alt="Support"
                      className="w-8 h-8 rounded-full mr-3 flex-shrink-0"
                    />
                    <div>
                      <div className="rounded-2xl rounded-tl-none p-3 bg-white shadow-sm border border-gray-100 text-gray-800 w-full min-w-[250px]">
                        <p className="text-[16px] mb-2">
                          {msg.text || msg.message}
                        </p>
                        <p className="text-xs text-gray-400 text-right">
                          {formatTimestamp(msg.timestamp || msg.msgtime)}
                        </p>
                        {(msg.type === "choice" || msg.type === "options") &&
                          msg.options?.map((option, i) => {
                            const isGoBack =
                              option.text?.toLowerCase() ===
                              "go back to main menu";
                            const canClick =
                              !isGoBack &&
                              isLatestOptionsMessage(msg.id) &&
                              !disabledOptionsMessages.includes(msg.id);
                            return (
                              <button
                                key={option.id || i}
                                onClick={() =>
                                  canClick &&
                                  handleOptionSelect(
                                    option.text,
                                    msg.id,
                                    option
                                  )
                                }
                                disabled={!canClick}
                                className={`w-full p-3 mt-2 rounded-lg flex justify-between items-center ${
                                  canClick
                                    ? "hover:bg-gray-100"
                                    : "opacity-60 cursor-not-allowed"
                                }`}
                                style={{
                                  color: canClick
                                    ? theme.primaryColor
                                    : "inherit",
                                  border: canClick
                                    ? `1px solid ${theme.primaryColor}33`
                                    : "1px solid #e5e7eb",
                                }}
                              >
                                <span className="text-[16px] font-medium">
                                  {option.text}
                                </span>
                                {canClick && <IoIosArrowForward />}
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                )}
                {/* User Message */}
                {msg.msgSendby === 1 && (
                  <div
                    className="rounded-2xl rounded-tr-none p-3 max-w-full min-w-[250px] shadow-sm text-gray-800"
                    style={{
                      backgroundColor: theme.primaryColor + "20",
                      border: `1px solid ${theme.primaryColor}33`,
                    }}
                  >
                    <p className="text-[16px] mb-2">{msg.message}</p>
                    <div className="text-[10px] text-right text-gray-500 flex items-center">
                      {formatTimestamp(msg.timestamp || msg.msgtime)}
                      <span
                        className="ml-1"
                        style={{ color: theme.primaryColor }}
                      >
                        {/* Checkmark indicates status: single dot for sending, double check for delivered/sent */}
                        {msg.status === "sending" ? "•" : "✓✓"}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        {/* Input (Static) */}
        <div className="p-4 border-t border-gray-200 bg-white flex-shrink-0">
          {chathide ? (
            <div className="flex flex-col space-y-2">
              {/* Reply Preview UI */}
              {replyingToMessage && (
                <div
                  className="p-2 flex justify-between items-center rounded-lg border-l-4 bg-gray-100 shadow-inner"
                  style={{
                    borderColor:
                      replyingToMessage.msgSendby === 1
                        ? theme.primaryColor
                        : "#ccc",
                  }}
                >
                  <div className="flex flex-col overflow-hidden w-full pr-4">
                    <span
                      className="font-bold text-sm"
                      style={{
                        color:
                          replyingToMessage.msgSendby === 1
                            ? theme.primaryColor
                            : "#000",
                      }}
                    >
                      {replyingToMessage.msgSendby === 1
                        ? "You"
                        : "Replying to Support"}
                    </span>
                    <span className="text-sm text-gray-600 truncate">
                      {replyingToMessage.text ||
                        replyingToMessage.message ||
                        "Message"}
                    </span>
                  </div>
                  <RiCloseCircleLine
                    size={20}
                    className="text-gray-500 cursor-pointer hover:text-red-500"
                    onClick={() => setReplyingToMessage(null)}
                  />
                </div>
              )}
              <div className="flex items-center space-x-2">
                <input
                  id="message-input"
                  type="text"
                  className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                  style={{ focusRingColor: theme.primaryColor }}
                  placeholder={
                    replyingToMessage ? "Reply..." : "Type your message..."
                  }
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                />
                <button
                  style={{ backgroundColor: theme.primaryColor }}
                  className="p-3 text-white rounded-lg hover:brightness-90 flex items-center"
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim()}
                >
                  <FiSend size={20} />
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center p-3 text-gray-500">''</div>
          )}
        </div>
      </div>
    </div>
  );
};
export default CustomerSupportChat;
