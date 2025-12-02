import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { IoIosArrowForward } from "react-icons/io";
import { IoChatbubbleEllipsesOutline } from "react-icons/io5";
import { IoMdCopy } from "react-icons/io";
import AuthApi from "./AuthApi";
import { useTheme } from "./ThemeContextProvider";

const CustomerSupport = () => {
  // Accept floatingButton prop
  const { theme } = useTheme(); // Use theme context
  const navigate = useNavigate();
  const [ticketDetails, setTicketDetails] = useState([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [loadingOrderId, setLoadingOrderId] = useState(null);

  const [allOrderHistoryData, setAllOrderHistoryData] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [ticketLoading, setTicketLoading] = useState(false);

  const orderListRef = useRef(null);

  const pageRef = useRef(page);
  const loadingRef = useRef(loading);
  const hasMoreRef = useRef(hasMore);

  useEffect(() => {
    pageRef.current = page;
  }, [page]);
  useEffect(() => {
    loadingRef.current = loading;
  }, [loading]);
  useEffect(() => {
    hasMoreRef.current = hasMore;
  }, [hasMore]);

  useEffect(() => {
    getTicketDetailsByCustomerId();
    fetchAllOrderHistory(1);
  }, []);

  useEffect(() => {
    const element = orderListRef.current;
    if (!element) return;

    const handleScroll = () => {
      const isAtBottom =
        element.scrollTop + element.clientHeight >= element.scrollHeight - 100;
      if (isAtBottom && !loadingRef.current && hasMoreRef.current) {
        fetchAllOrderHistory(pageRef.current + 1);
      }
    };

    element.addEventListener("scroll", handleScroll);

    return () => {
      element.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const fetchAllOrderHistory = async (pageNumber) => {
    if (!hasMoreRef.current && pageNumber > 1) {
      console.log("No more data to fetch.");
      return;
    }
    if (loadingRef.current) {
      console.log("Already loading.");
      return;
    }

    setLoading(true);

    try {
      const data = { type: 10, page: pageNumber };
      const response = await AuthApi.orderHistory(data);

      if (response && response.data && response.data.length > 0) {
        if (pageNumber === 1) {
          setAllOrderHistoryData(response.data);
        } else {
          setAllOrderHistoryData((prevData) => [...prevData, ...response.data]);
        }
        setPage(pageNumber);
        setHasMore(true);
      } else {
        console.log("No data returned, setting hasMore to false.");
        setHasMore(false);
        if (pageNumber === 1) {
          setAllOrderHistoryData([]);
        }
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const getTicketDetailsByCustomerId = async () => {
    setTicketLoading(true);
    try {
      const response = await AuthApi.getTicketDetailsByCustomerId("1000433881");
      if (response.statusCode === 200) {
        const data = response?.data || [];
        // latest ticket first
        setTicketDetails([...data].reverse());
      } else {
        setTicketDetails([]);
      }
    } catch (error) {
      console.error("Error fetching ticket details:", error);
      setTicketDetails([]);
    } finally {
      setTicketLoading(false);
    }
  };

  const handleChatClick = async (id) => {
    setLoadingOrderId(id);
    setIsChatLoading(true);
    try {
      const data = {
        firstName: "siddharth",
        lastName: "gupta",
        customerId: "1000232",
        primaryEmail: "siddharth@gmail.com",
        primaryPhone: "9818546258",
        clientId: "c976ef7b-c7de-476d-bbaf-6637b78cbed6",
      };

      const response = await AuthApi.customer(data);
      if (response.statusCode === 201) {
        const data1 = {
          customerId: response.data.id,
          clientId: "c976ef7b-c7de-476d-bbaf-6637b78cbed6",
          orderId: "16293531",
          status: "OPEN",
        };

        const responseData = await AuthApi.ticket(data1);
        console.log("Ticket Response:", responseData);
        if (responseData.statusCode === 201) {
          // ticket API success thay pachi customerstart call
          const startData = {
            customerId: response.data.id,
            ticketId: responseData.data.id, // ticket API thi aave
            flowId: "c0784fff-d5b7-442e-9044-e48382ffb042",
          };

          const startResponse = await AuthApi.customerstart(startData);

          if (startResponse.statusCode === 201) {
            // finally navigate to chat
            navigate("/customersupportchat", {
              state: {
                ticketdata: responseData.data,
                startdata: startResponse.data,
              },
            });
          } else {
            console.error("Customer start API failed:", startResponse);
          }
        } else {
          console.error("Error creating general ticket:", responseData.message);
          alert("Failed to start chat. Please try again later.");
        }
      } else {
        console.error("Error creating customer:", response.message);
        alert("Failed to start chat. Please try again later.");
      }
    } catch (err) {
      console.error("Chat initiation error:", err);
      alert("An unexpected error occurred while trying to start chat.");
    } finally {
      setIsChatLoading(false);
    }
  };

  const halndelticket = (ticket) => {
    navigate("/Agentchat", {
      state: {
        chathide: ticket?.status == "OPEN" ? true : false,
        ticketdata: { id: ticket.assignedToId },
        ticketId: {
          chatId: ticket.chatId,
          customerId: ticket.customerId,
          id: ticket.id,
        },
      },
    });
  };

  const handleFaqClick = () => {
    navigate("/faq");
  };

  const handleViewAllClick = (section) => {
    if (section === "Recent Tickets") {
      navigate("/all-tickets");
    } else if (section === "All Orders") {
      navigate("/all-orders");
    }
  };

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

              navigate("/Agentchat", {
                state: {
                  conversation: createData?.data?.conversation,
                  ticketdata: responseData?.data,
                  ticketId: responseData?.data?.id,
                  token: data.data,
                  chathide: true,
                },
              });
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

  return (
    <div className="bg-gray-50 flex justify-center min-h-screen font-poppins h-screen w-full ">
      <div className="flex flex-col w-full bg-white shadow-xl rounded-lg overflow-hidden h-full ">
        {/* <NavBarPage /> */}
        <div className="mx-4 mt-8 font-poppins lg:mx-48 pb-16">
          <button
            className="mb-4 text-white hover:text-white bg-black py-2 px-5 rounded-md"
            onClick={hardik}
          >
            add{" "}
          </button>

          <div className="flex mb-6 items-center">
            <span
              className="text-gray-300 mr-2 cursor-pointer"
              onClick={() => navigate("/")}
            >
              <img
                src="/homeicon.png"
                alt="Home"
                className="w-5 h-5 inline-block"
              />
            </span>
            <span className="mx-2 text-gray-300">&gt;</span>
            <span className="text-gray-500 font-poppins">Customer Support</span>
          </div>

          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-[#0E2339]">
                Recent Tickets
              </h2>
              {ticketDetails.length > 0 && (
                <button
                  onClick={() => handleViewAllClick("Recent Tickets")}
                  className="text-sm underline text-[#0E233980]"
                >
                  View all
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto max-h-[285px] min-h-[100px]">
              {ticketLoading ? (
                <div className="col-span-1 md:col-span-2 text-center py-8">
                  <svg
                    className="animate-spin h-6 w-6 mx-auto text-gray-500"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8z"
                    ></path>
                  </svg>
                  <p className="text-sm text-gray-500 mt-2">
                    Loading tickets...
                  </p>
                </div>
              ) : ticketDetails.length > 0 ? (
                ticketDetails.map((ticket) => (
                  <div
                    key={ticket.id}
                    className={`p-3 border rounded-lg cursor-pointer flex justify-between items-start transition duration-200 ease-in-out hover:shadow-md
                ${
                  ticket.status === "OPEN"
                    ? "bg-blue-50 border-blue-200 hover:border-blue-300"
                    : ticket.status === "RESOLVED"
                    ? "bg-green-50 border-green-200 hover:border-green-300"
                    : "bg-red-50 border-red-200 hover:border-red-300"
                }`}
                    onClick={() => halndelticket(ticket)}
                  >
                    <div>
                      <h3 className="text-lg text-[#000000] mb-1 capitalize">
                        {ticket.subject || "Support Ticket"}
                      </h3>
                      <p className="text-sm text-[#0E233980]">
                        Created:{" "}
                        {new Date(ticket.createdAt).toLocaleString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })}
                      </p>
                    </div>
                    <span
                      className={`mt-1 text-sm font-semibold capitalize
                    ${
                      ticket.status === "OPEN"
                        ? "text-blue-600"
                        : ticket.status === "RESOLVED"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                    >
                      {ticket.status}
                    </span>
                  </div>
                ))
              ) : (
                <div className="col-span-1 md:col-span-2 text-center py-8 text-gray-500">
                  No recent tickets found.
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center gap-4 mt-8">
            <p className="text-lg font-semibold text-[#0E2339]">
              Can't find what you're looking for?
            </p>
            <button
              onClick={handleChatClick}
              disabled={isChatLoading}
              // Dynamic theme color applied here
              style={{ backgroundColor: theme.primaryColor }}
              className="text-white py-2.5 px-5 rounded-lg flex items-center gap-2 hover:bg-red-700 transition duration-150 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isChatLoading ? (
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8z"
                  />
                </svg>
              ) : (
                <>
                  <IoChatbubbleEllipsesOutline size={20} />
                  <span>Chat With Us</span>
                  <IoIosArrowForward size={18} />
                </>
              )}
            </button>
          </div>

          {/* Pass the FloatingChatButton down if needed, or remove it here if it's placed in App.jsx */}
          {/* {floatingButton} */}

          <div className="mt-8">
            <h2 className="text-lg font-semibold text-[#0E2339] mb-3">FAQ's</h2>
            <div className="space-y-3">
              <div
                className="flex justify-between items-center cursor-pointer hover:bg-gray-50 p-3 rounded-lg transition duration-200 ease-in-out"
                onClick={handleFaqClick}
              >
                <p className="text-[#0E2339]">Where can I find my wallet?</p>
                <IoIosArrowForward className="text-gray-500" />
              </div>
              <div
                className="flex justify-between items-center cursor-pointer hover:bg-gray-50 p-3 rounded-lg transition duration-200 ease-in-out"
                onClick={handleFaqClick}
              >
                <p className="text-[#0E2339]">
                  How to connect with an astrologer?
                </p>
                <IoIosArrowForward className="text-gray-500" />
              </div>
              <div
                className="flex justify-between items-center cursor-pointer hover:bg-gray-50 p-3 rounded-lg transition duration-200 ease-in-out"
                onClick={handleFaqClick}
              >
                <p className="text-[#0E2339]">What is the refund policy?</p>
                <IoIosArrowForward className="text-gray-500" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerSupport;
