/**
 * API Configuration
 */

export const API_CONFIG = {
  // Base URL for API requests
  API_BASE_URL:
    (process.env.VITE_API_BASE_URL as string) || "http://localhost:8080/v1",
  //API_BASE_URL: 'http://localhost:8080/v1',

  // Toggle mock data mode
  useMockData: false,

  // Mock API delay (milliseconds)
  mockDelay: {
    min: 200,
    max: 1000,
  },

  // Request timeout (milliseconds)
  timeout: 30000,
} as const;

/**
 * Get random delay for mock requests
 */
export const getMockDelay = (): number => {
  const { min, max } = API_CONFIG.mockDelay;
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * Simulate network delay for mock requests
 */
export const simulateDelay = (ms?: number): Promise<void> => {
  const delay = ms ?? getMockDelay();
  return new Promise((resolve) => setTimeout(resolve, delay));
};
