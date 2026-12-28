const axios = require("axios");
const { default: axiosRetry } = require("axios-retry");

// Create an Axios instance
const apiClient = axios.create({
  timeout: 10000, // 10s timeout
});

// Attach retry logic: retry 3 times on network/server error (status >= 500)
axiosRetry(apiClient, {
  retries: 3,
  retryDelay: axiosRetry.exponentialDelay,
  retryCondition: (error) => {
    return axiosRetry.isNetworkOrIdempotentRequestError(error) || error.response?.status >= 500;
  },
});

// Request Logger
apiClient.interceptors.request.use((config) => {
  console.log(`[HTTP ${config.method.toUpperCase()}] ${config.url}`);
  if (config.data) {
    console.log("Payload:", config.data);
  }
  return config;
});

// Response Logger
apiClient.interceptors.response.use(
  (response) => {
    console.log(`[Response ${response.status}] ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error(`[Error] ${error.config?.url || 'unknown url'} - ${error.message}`);
    return Promise.reject(error);
  }
);

const httpRequest = async ({ method = 'GET', url, data = {}, headers = {}, auth = undefined }) => {
  try {
    const response = await apiClient({
      method,
      url,
      data,
      headers,
      auth,
    });

    return response;
  } catch (error) {
    console.error("HTTP Request Error:", error.message);
    throw error.response ? error.response.data : error;
  }
};

module.exports = httpRequest;