// services/movie/api.ts - Updated with detail function
import API from "../api";
import type { ResponseData, Movie } from "./type";

export const getPopular = async () => {
  try {
    const response = await API.get(`movie/popular`);

    if (response.status === 200) {
      return response.data as ResponseData;
    }
  } catch (error: any) {
    console.error(error);
  }
};

export const getMovieDetail = async (id: string | number) => {
  try {
    const response = await API.get(`movie/${id}`);

    if (response.status === 200) {
      return response.data as Movie;
    }
  } catch (error: any) {
    console.error("Error fetching movie detail:", error);
    throw error;
  }
};
