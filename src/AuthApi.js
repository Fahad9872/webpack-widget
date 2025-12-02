// import Config from "../Config";
import axios from "axios";
import Config from "./Config";

export default new (class AuthApi {
  setHeaders(type) {
    let authToken =
      localStorage.getItem("token") &&
      localStorage.getItem("token") !== null &&
      localStorage.getItem("token") !== false
        ? localStorage.getItem("token")
        : "";
    axios.defaults.headers[type]["Content-Type"] =
      type === "post" ? "application/json" : "multipart/form-data";
    axios.defaults.headers[type]["Content-Type"] =
      "application/json;charset=utf-8";
    axios.defaults.headers[type]["Access-Control-Allow-Origin"] = "*";
    axios.defaults.headers[type]["Authorization"] = `Bearer ${authToken}`;
  }

  async customer(data) {
    try {
      const url = `${Config.apiurl}${Config.apis.customer}`;
      this.setHeaders("post");
      let response = await axios.post(url, JSON.stringify(data));
      return response.data;
    } catch (error) {
      console.error("Error in usercout:", error);
      return false;
    }
  }

  async ticket(formData) {
    try {
      const url = `${Config.apiurl}${Config.apis.ticket}`;
      this.setHeaders("post");
      let response = await axios.post(url, formData).then((res) => {
        return res.data;
      });
      // .catch((error) => {
      //   return false;
      // });
      return response;
    } catch (error) {
      return false;
    }
  }

  async customerstart(formData) {
    try {
      const url = `${Config.apiurl}${Config.apis.customerstart}`;
      this.setHeaders("post");
      let response = await axios.post(url, formData).then((res) => {
        return res.data;
      });
      // .catch((error) => {
      //   return false;
      // });
      return response;
    } catch (error) {
      return false;
    }
  }
  async customerNext(formData) {
    try {
      const url = `${Config.apiurl}${Config.apis.customerNext}`;
      this.setHeaders("post");
      let response = await axios.post(url, formData).then((res) => {
        return res.data;
      });
      // .catch((error) => {
      //   return false;
      // });
      return response;
    } catch (error) {
      return false;
    }
  }
  async end(formData) {
    try {
      const url = `${Config.apiurl}${Config.apis.end}`;
      this.setHeaders("put");
      let response = await axios.put(url, formData).then((res) => {
        return res.data;
      });
      // .catch((error) => {
      //   return false;
      // });
      return response;
    } catch (error) {
      return false;
    }
  }
  async autoresponse_continue(data) {
    try {
      const url = `${Config.apiurl}${Config.apis.autoresponse_continue}`;
      this.setHeaders("post");
      let response = await axios.post(url, JSON.stringify(data));
      return response.data;
    } catch (error) {
      console.error("Error in usercout:", error);
      return false;
    }
  }

  async fileUpload(formData) {
    try {
      const url = `${Config.apiurl}${Config.apis.fileUpload}`;
      const headers = {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        // 'Custom-Header': 'value',
      };
      const response = await axios.post(url, formData, { headers });
      return response.data;
    } catch (error) {
      console.error("Upload failed:", error);
      return false;
    }
  }
  async messages(data) {
    try {
      const url = `${Config.apiurl}${Config.apis.messages}`;
      this.setHeaders("post");
      let response = await axios.post(url, JSON.stringify(data));
      return response.data;
    } catch (error) {
      console.error("Error in usercout:", error);
      return false;
    }
  }
  async assignAgent(data) {
    try {
      const url = `${Config.apiurl}${Config.apis.assignAgent}`;
      this.setHeaders("post");
      let response = await axios.post(url, JSON.stringify(data));
      return response.data;
    } catch (error) {
      console.error("Error in usercout:", error);
      return false;
    }
  }
  async autoresponse(id) {
    try {
      const url = `${Config.apiurl}${Config.apis.autoresponse}/${id}`;
      this.setHeaders("get");
      let data = await axios.get(url).then((res) => {
        return res.data;
      });
      // .catch((error) => {
      //   return false;
      // });
      return data;
    } catch (error) {
      return false;
    }
  }
  async getTicketDetailsByCustomerId(id) {
    try {
      const url = `${Config.apiurl}${Config.apis.getTicketDetailsByCustomerId}?customerId=${id}`;
      this.setHeaders("get");
      let data = await axios.get(url).then((res) => {
        return res.data;
      });
      // .catch((error) => {
      //   return false;
      // });
      return data;
    } catch (error) {
      return false;
    }
  }
  async changeTicketStatus(data) {
    try {
      const url = `${Config.apiurl}${Config.apis.changeTicketStatus}`;
      // Make sure headers are set
      const headers = this.setHeaders("put"); // Should return an object like { 'Content-Type': 'application/json', Authorization: '...' }
      // Axios automatically stringifies the data
      const response = await axios.put(url, data, { headers });
      return response.data;
    } catch (error) {
      console.error("Error in changeTicketStatus:", error);
      return false;
    }
  }
})();
