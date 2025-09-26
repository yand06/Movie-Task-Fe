import { useState } from "react";
import { useNavigate } from "react-router";
import { usePopularMovie } from "../../hooks/movie/usePopular";
import { usePopularTV } from "../../hooks/tv/usePopular";
import MovieComponent from "../../components/movie";
import TVComponent from "../../components/tv";
import MovieDetailModal from "../../components/movie/detail/MovieDetail";

const HomeScreen = () => {
  const navigate = useNavigate();
  const { popularMovie } = usePopularMovie();
  const { popularTV } = usePopularTV();

  // State for handling selected movie and modal visibility
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Handle opening the movie modal
  const handleMovieClick = (movie: any) => {
    setSelectedMovie(movie);
    setIsModalOpen(true);
  };

  // Handle closing the movie modal
  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedMovie(null);
  };

  // Handle play movie action (could be implemented later)
  const handleMoviePlay = () => {
    console.log("Playing movie:", selectedMovie);
    // Logic to play the movie can be added here
  };

  console.log("Popular Movies:", popularMovie);
  console.log("Popular TV Shows:", popularTV);

  return (
    <>
      <div className="w-full px-10">
        <div className="flex w-full flex-col">
          <h1 className="text-2xl font-bold">Popular Movies</h1>
          {/* Container with padding for hover effect */}
          <div className="py-5 -mx-5 px-5 overflow-x-auto overflow-y-visible [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <div className="flex flex-row gap-5 pr-10">
              {popularMovie.map((movie) => (
                <MovieComponent
                  key={movie.id}
                  movie={movie}
                  onClick={() => handleMovieClick(movie)} // Set movie on click
                />
              ))}
              {/* Spacer to give space at the right end */}
              <div className="flex-shrink-0 w-1"></div>
            </div>
          </div>

          <h1 className="text-2xl font-bold">Popular TV Shows</h1>
          {/* Container with padding for hover effect */}
          <div className="py-5 -mx-5 px-5 overflow-x-auto overflow-y-visible [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <div className="flex flex-row gap-5 pr-10">
              {popularTV.map((tvShow) => (
                <TVComponent key={tvShow.id} tvShow={tvShow} />
              ))}
              {/* Spacer to give space at the right end */}
              <div className="flex-shrink-0 w-1"></div>
            </div>
          </div>
        </div>
      </div>
      {/* Movie Detail Modal */}
      <MovieDetailModal
        movie={selectedMovie}
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onPlay={handleMoviePlay}
      />
    </>
  );
};

export default HomeScreen;
