import API from "../api";
import type { TVResponseData } from "./type";

export const getPopularTVShow = async (): Promise<TVResponseData | null> => {
  try {
    const response = await API.get(`tv/popular`);

    if (response.status === 200) {
      return response.data as TVResponseData;
    }

    throw new Error(`HTTP Error: ${response.status}`);
  } catch (error: any) {
    console.error("API Error:", error);

    if (error.response) {
      // Server responded with error status
      throw new Error(
        `API Error: ${error.response.status} - ${
          error.response.data?.message || error.message
        }`
      );
    } else if (error.request) {
      // Request was made but no response received
      throw new Error("Network Error: No response from server");
    } else {
      // Something else happened
      throw new Error(`Request Error: ${error.message}`);
    }
  }
};

// Export types
export type { TVShow } from "./type";
