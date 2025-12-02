// src/config/apiConfig.js

// 👇 Define dynamic API version

export default {
  // 👇 Define base API URL (you can also make this dynamic if needed)
  apiurl: "https://cs-new-staging-backend-int.powerpush.ai/",

  apis: {
    // login
    customer: "api/v2/users/customer",
    ticket: "api/v2/ticket",
    customerstart: "api/v2/autoResponder/customer/start",
    customerNext: `api/v2/autoResponder/customer/nextNode`,
    end: `api/v2/autoResponder/customer/end`,
    autoresponse_continue: `api/v1/autoresponse/continue`,
    // users: "api/v1/users",
    fileUpload: "api/v1/messages/fileUpload",
    messages: "api/v1/messages",
    assignAgent: "api/v1/agent/assignAgent",
    autoresponse: `api/v1/autoresponse/start`,
    getTicketDetailsByCustomerId:
      "api/v1/customer/getTicketDetailsByCustomerId/ticketDetails",
    changeTicketStatus: "api/v1/ticket/ticket/changeTicketStatus",
  },
};
