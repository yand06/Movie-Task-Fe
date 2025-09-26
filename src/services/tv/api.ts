// services/tv/api.ts - Updated with detail function
import API from "../api";
import type { TVResponseData, TVShow } from "./type";

export const getPopularTVShow = async () => {
  try {
    const response = await API.get(`tv/popular`);

    if (response.status === 200) {
      return response.data as TVResponseData;
    }
  } catch (error: any) {
    console.error(error);
  }
};

export const getTVShowDetail = async (id: string | number) => {
  try {
    const response = await API.get(`tv/${id}`);

    if (response.status === 200) {
      return response.data as TVShow;
    }
  } catch (error: any) {
    console.error("Error fetching TV show detail:", error);
    throw error;
  }
};
