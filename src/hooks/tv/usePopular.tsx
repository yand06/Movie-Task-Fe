import { useEffect, useState } from "react";
import { getPopularTVShow, type TVShow } from "../../services/tv";

export const usePopularTV = () => {
  // Nama function yang benar
  // State to save TV show list data
  const [popularTV, setPopularTV] = useState<TVShow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Effect to load the API
  useEffect(() => {
    // Call getPopularTVShow API
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await getPopularTVShow();

        if (response?.results) {
          setPopularTV(response.results);
        } else {
          setPopularTV([]);
        }
      } catch (error) {
        console.error("Error fetching TV shows:", error);
        setError(
          error instanceof Error ? error.message : "Failed to fetch TV shows"
        );
        setPopularTV([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Return data with loading and error states
  return { popularTV, loading, error };
};
