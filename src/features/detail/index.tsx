// features/detail/index.tsx - Refactored with clean code practices
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  Play,
  Plus,
  Star,
  Calendar,
  Globe,
  ArrowLeft,
  Clock,
  Users,
  Award,
  Info,
  Heart,
  Share2,
  Bookmark,
} from "lucide-react";

import type { Movie } from "../../services/movie";
import type { TVShow } from "../../services/tv";
import { getMovieDetail } from "../../services/movie/api";
import { getTVShowDetail } from "../../services/tv/api";
import MovieDetailModal from "../../components/movie/detail/MovieDetail";

// Types
type ContentType = Movie | TVShow;

interface DetailScreenState {
  content: ContentType | null;
  loading: boolean;
  error: string | null;
  isModalOpen: boolean;
  imageError: boolean;
  isLiked: boolean;
  isBookmarked: boolean;
}

interface ContentInfo {
  contentType: "movie" | "tv" | "unknown";
  isMovie: boolean;
  isTV: boolean;
}

// Constants
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";
const PLACEHOLDER_IMAGE =
  "https://via.placeholder.com/320x480/1F2937/9CA3AF?text=No+Image";

// Helper functions
const getContentTypeFromPath = (pathname: string): ContentInfo => {
  const isMovie = pathname.includes("/movie/");
  const isTV = pathname.includes("/tv/");

  return {
    isMovie,
    isTV,
    contentType: isMovie ? "movie" : isTV ? "tv" : "unknown",
  };
};

const getTitle = (content: ContentType): string => {
  return "title" in content ? content.title : content.name;
};

const getReleaseDate = (content: ContentType): string => {
  return "release_date" in content
    ? content.release_date
    : content.first_air_date;
};

const formatDate = (dateString: string): string => {
  if (!dateString) return "TBA";

  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const formatRating = (rating: number): string => {
  return rating ? rating.toFixed(1) : "N/A";
};

const getRatingColor = (rating: number): string => {
  if (rating >= 8) return "text-green-400";
  if (rating >= 6) return "text-yellow-400";
  return "text-pink-400";
};

const getPopularityLevel = (popularity: number): string => {
  if (popularity >= 100) return "Trending";
  if (popularity >= 50) return "Popular";
  if (popularity >= 20) return "Rising";
  return "New";
};

const getErrorMessage = (
  error: Error,
  contentType: string,
  id: string
): string => {
  const { message } = error;

  if (message.includes("404")) {
    return `${contentType} with ID ${id} not found`;
  }

  if (message.includes("401")) {
    return "API authentication failed. Please check your API key.";
  }

  if (message.includes("Network Error") || message.includes("ERR_NETWORK")) {
    return "Network error. Please check your internet connection.";
  }

  return message;
};

// Custom hooks
const useContentFetching = (
  id: string | undefined,
  contentInfo: ContentInfo
) => {
  const [state, setState] = useState<DetailScreenState>({
    content: null,
    loading: true,
    error: null,
    isModalOpen: false,
    imageError: false,
    isLiked: false,
    isBookmarked: false,
  });

  const { contentType, isMovie, isTV } = contentInfo;

  const fetchContent = useCallback(async (): Promise<void> => {
    if (!id || (!isMovie && !isTV)) {
      setState((prev) => ({
        ...prev,
        error: "Invalid content request",
        loading: false,
      }));
      return;
    }

    try {
      setState((prev) => ({ ...prev, loading: true, error: null }));

      let data: ContentType | undefined;

      if (isMovie) {
        console.log(`Fetching movie details for ID: ${id}`);
        data = await getMovieDetail(id);
      } else {
        console.log(`Fetching TV show details for ID: ${id}`);
        data = await getTVShowDetail(id);
      }

      if (!data) {
        throw new Error(`Failed to load ${contentType} data`);
      }

      setState((prev) => ({ ...prev, content: data!, loading: false }));
    } catch (error) {
      console.error("Error loading content:", error);

      const errorMessage =
        error instanceof Error
          ? getErrorMessage(error, contentType, id)
          : "Failed to load content";

      setState((prev) => ({
        ...prev,
        error: errorMessage,
        loading: false,
      }));
    }
  }, [id, isMovie, isTV, contentType]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  return { state, setState };
};

// Components
const LoadingSpinner: React.FC<{ contentType: string }> = ({ contentType }) => (
  <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-black via-gray-900 to-black">
    <div className="text-center">
      <div className="relative w-16 h-16 mx-auto mb-6">
        <div className="absolute top-0 left-0 w-full h-full border-4 border-gray-800 rounded-full"></div>
        <div className="absolute top-0 left-0 w-full h-full border-4 border-transparent border-t-pink-500 rounded-full animate-spin"></div>
      </div>
      <h2 className="text-xl font-semibold text-white mb-2">
        Loading {contentType}...
      </h2>
      <p className="text-gray-400 text-sm">Fetching data from TMDB...</p>
      <div className="mt-4 w-48 h-2 bg-gray-800 rounded-full mx-auto overflow-hidden">
        <div className="h-full bg-gradient-to-r from-pink-500 to-pink-600 rounded-full animate-pulse"></div>
      </div>
    </div>
  </div>
);

const ErrorDisplay: React.FC<{
  error: string;
  contentType: string;
  onGoBack: () => void;
}> = ({ error, contentType, onGoBack }) => (
  <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-black via-gray-900 to-black text-white">
    <div className="text-center max-w-md mx-auto px-6">
      <div className="w-20 h-20 mx-auto mb-6 bg-pink-500/20 rounded-full flex items-center justify-center">
        <Info className="w-10 h-10 text-pink-400" />
      </div>
      <h1 className="text-3xl font-bold mb-4">{contentType} Not Found</h1>
      <p className="text-gray-400 mb-6 leading-relaxed">{error}</p>

      {error.includes("API") && (
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 mb-6 backdrop-blur-sm">
          <p className="text-yellow-400 text-sm">
            <strong className="block mb-2">API Issue Detected</strong>
            Please check your API configuration and internet connection.
          </p>
        </div>
      )}

      <button
        onClick={onGoBack}
        className="bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 px-8 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
      >
        Go Back Home
      </button>
    </div>
  </div>
);

const ContentPoster: React.FC<{ posterUrl: string; title: string }> = ({
  posterUrl,
  title,
}) => (
  <div className="flex-shrink-0 hidden lg:block">
    <div className="relative group">
      <div className="absolute inset-0 bg-gradient-to-r from-pink-500/30 to-blue-500/30 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
      <div className="relative w-80 h-[480px] rounded-2xl overflow-hidden shadow-2xl transform group-hover:scale-105 transition-all duration-500">
        <img
          src={posterUrl}
          alt={title}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.src = PLACEHOLDER_IMAGE;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
      </div>
    </div>
  </div>
);

const StatBadge: React.FC<{
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ icon, children, className = "bg-white/10" }) => (
  <div
    className={`flex items-center gap-2 backdrop-blur-sm rounded-full px-4 py-2 ${className}`}
  >
    {icon}
    {children}
  </div>
);

const ActionButton: React.FC<{
  onClick: () => void;
  variant: "primary" | "secondary";
  icon?: React.ReactNode;
  children: React.ReactNode;
}> = ({ onClick, variant, icon, children }) => {
  const baseClasses =
    "flex items-center gap-3 px-8 py-4 rounded-xl font-bold transition-all duration-300 transform hover:scale-105";
  const variantClasses =
    variant === "primary"
      ? "bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white shadow-xl hover:shadow-pink-500/25"
      : "bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-semibold";

  return (
    <button onClick={onClick} className={`${baseClasses} ${variantClasses}`}>
      {icon}
      {children}
    </button>
  );
};

const DetailRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  iconBg: string;
}> = ({ icon, label, value, iconBg }) => (
  <div className="group hover:bg-white/5 rounded-xl p-4 -m-4 transition-all duration-300">
    <div className="flex justify-between items-center">
      <span className="text-gray-400 flex items-center gap-3 group-hover:text-gray-300 transition-colors">
        <div
          className={`p-2 rounded-lg group-hover:opacity-100 transition-colors ${iconBg}`}
        >
          {icon}
        </div>
        {label}
      </span>
      <span className="text-white font-semibold">{value}</span>
    </div>
  </div>
);

// Main component
const DetailScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams<{ id: string }>();

  const contentInfo = getContentTypeFromPath(location.pathname);
  const { state, setState } = useContentFetching(id, contentInfo);
  const {
    content,
    loading,
    error,
    isModalOpen,
    imageError,
    isLiked,
    isBookmarked,
  } = state;

  // Event handlers
  const handleGoBack = useCallback(() => {
    navigate(-1);
  }, [navigate]);

  const handlePlay = useCallback(
    (content: ContentType) => {
      const title = getTitle(content);
      console.log(`Playing ${contentInfo.contentType}:`, title);
      // TODO: Implement play logic
    },
    [contentInfo.contentType]
  );

  const handleShare = useCallback(async () => {
    if (!content) return;

    const shareData = {
      title: getTitle(content),
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        // TODO: Show toast notification
      }
    } catch (error) {
      console.error("Error sharing:", error);
    }
  }, [content]);

  const toggleLike = useCallback(() => {
    setState((prev) => ({ ...prev, isLiked: !prev.isLiked }));
  }, [setState]);

  const toggleBookmark = useCallback(() => {
    setState((prev) => ({ ...prev, isBookmarked: !prev.isBookmarked }));
  }, [setState]);

  const openModal = useCallback(() => {
    if (contentInfo.isMovie && content) {
      setState((prev) => ({ ...prev, isModalOpen: true }));
    }
  }, [contentInfo.isMovie, content, setState]);

  const closeModal = useCallback(() => {
    setState((prev) => ({ ...prev, isModalOpen: false }));
  }, [setState]);

  // Derived values
  const contentTypeLabel = contentInfo.isMovie
    ? "Movie"
    : contentInfo.isTV
    ? "TV Show"
    : "Content";
  const backdropUrl =
    content?.backdrop_path && !imageError
      ? `${IMAGE_BASE_URL}/original${content.backdrop_path}`
      : null;
  const posterUrl = content?.poster_path
    ? `${IMAGE_BASE_URL}/w500${content.poster_path}`
    : null;

  // Render states
  if (loading) {
    return <LoadingSpinner contentType={contentTypeLabel} />;
  }

  if (error || !content) {
    return (
      <ErrorDisplay
        error={
          error ||
          `The ${contentInfo.contentType} you're looking for doesn't exist.`
        }
        contentType={contentTypeLabel}
        onGoBack={handleGoBack}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black">
      {/* Hero Section */}
      <div className="relative min-h-screen overflow-hidden">
        {/* Background */}
        {backdropUrl && (
          <div className="absolute inset-0">
            <img
              src={backdropUrl}
              alt={getTitle(content)}
              className="w-full h-full object-cover scale-105 transition-transform duration-700"
              onError={() =>
                setState((prev) => ({ ...prev, imageError: true }))
              }
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/40"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/60"></div>
          </div>
        )}

        {/* Header Actions */}
        <div className="absolute top-6 right-6 z-20 flex gap-3">
          <div className="flex items-center gap-2 bg-black/30 backdrop-blur-md rounded-full px-4 py-2">
            <span
              className={`w-2 h-2 rounded-full ${
                contentInfo.isMovie ? "bg-blue-400" : "bg-green-400"
              } animate-pulse`}
            ></span>
            <span className="text-white text-sm font-medium">
              {contentTypeLabel}
            </span>
          </div>

          <button
            onClick={handleShare}
            className="p-3 bg-white/10 backdrop-blur-md hover:bg-white/20 rounded-full transition-all duration-300 transform hover:scale-110 group"
          >
            <Share2 className="w-5 h-5 text-white group-hover:text-blue-400" />
          </button>
        </div>

        {/* Back Button */}
        <div className="absolute top-6 left-6 z-20">
          <button
            onClick={handleGoBack}
            className="flex items-center gap-2 bg-black/30 backdrop-blur-md hover:bg-black/50 text-white px-6 py-3 rounded-full transition-all duration-300 transform hover:scale-105 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back
          </button>
        </div>

        {/* Content */}
        <div className="relative z-10 container mx-auto px-4 min-h-screen flex items-center ml-10">
          <div className="w-full flex items-center gap-12 py-20">
            {/* Poster */}
            {posterUrl && (
              <ContentPoster posterUrl={posterUrl} title={getTitle(content)} />
            )}

            {/* Info Section */}
            <div className="flex-1 min-w-0 space-y-8">
              {/* Title */}
              <div className="space-y-4">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-white leading-tight max-w-4xl">
                  <span className="bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                    {getTitle(content)}
                  </span>
                </h1>

                {/* Original title if different */}
                {"original_title" in content &&
                  content.original_title !== content.title && (
                    <p className="text-lg sm:text-xl text-gray-400 font-medium max-w-3xl">
                      {content.original_title}
                    </p>
                  )}
                {"original_name" in content &&
                  content.original_name !== content.name && (
                    <p className="text-lg sm:text-xl text-gray-400 font-medium max-w-3xl">
                      {content.original_name}
                    </p>
                  )}
              </div>

              {/* Stats */}
              <div className="flex items-center gap-4 text-sm flex-wrap">
                <StatBadge
                  icon={<Star className="w-4 h-4 text-yellow-400" />}
                  className="bg-yellow-500/20"
                >
                  <span
                    className={`font-bold ${getRatingColor(
                      content.vote_average
                    )}`}
                  >
                    {formatRating(content.vote_average)}
                  </span>
                  <span className="text-gray-400">
                    ({content.vote_count.toLocaleString()})
                  </span>
                </StatBadge>

                <StatBadge
                  icon={<Calendar className="w-4 h-4 text-blue-400" />}
                >
                  <span className="text-white font-medium">
                    {formatDate(getReleaseDate(content))}
                  </span>
                </StatBadge>

                <StatBadge icon={<Globe className="w-4 h-4 text-green-400" />}>
                  <span className="text-white font-medium uppercase">
                    {content.original_language}
                  </span>
                </StatBadge>

                <StatBadge
                  icon={<Award className="w-4 h-4 text-purple-400" />}
                  className="bg-purple-500/20"
                >
                  <span className="text-white font-medium">
                    {getPopularityLevel(content.popularity || 0)}
                  </span>
                </StatBadge>
              </div>

              {/* Overview */}
              <div className="space-y-4">
                <p className="text-base sm:text-lg text-gray-200 leading-relaxed max-w-4xl">
                  {content.overview ||
                    "No overview available for this content."}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-4 flex-wrap">
                <ActionButton
                  onClick={() => handlePlay(content)}
                  variant="primary"
                  icon={<Play className="w-6 h-6" />}
                >
                  Play Now
                </ActionButton>

                {contentInfo.isMovie && (
                  <ActionButton
                    onClick={openModal}
                    variant="secondary"
                    icon={<Info className="w-5 h-5" />}
                  >
                    More Info
                  </ActionButton>
                )}

                <div className="flex items-center gap-3">
                  <button
                    onClick={toggleBookmark}
                    className={`p-4 rounded-full transition-all duration-300 transform hover:scale-110 ${
                      isBookmarked
                        ? "bg-blue-500/20 text-blue-400"
                        : "bg-white/10 hover:bg-white/20 text-white"
                    }`}
                  >
                    <Bookmark
                      className={`w-5 h-5 ${
                        isBookmarked ? "fill-current" : ""
                      }`}
                    />
                  </button>

                  <button
                    onClick={toggleLike}
                    className={`p-4 rounded-full transition-all duration-300 transform hover:scale-110 ${
                      isLiked
                        ? "bg-pink-500/20 text-pink-400"
                        : "bg-white/10 hover:bg-white/20 text-white"
                    }`}
                  >
                    <Heart
                      className={`w-5 h-5 ${isLiked ? "fill-current" : ""}`}
                    />
                  </button>

                  <button className="p-4 bg-white/10 hover:bg-white/20 rounded-full transition-all duration-300 transform hover:scale-110">
                    <Plus className="w-5 h-5 text-white" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Details Section */}
      <div className="relative z-10 bg-gradient-to-b from-transparent via-gray-900/30 to-black py-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* Content Details Card */}
            <div className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-2xl rounded-3xl p-8 border border-white/5 shadow-2xl">
              <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                <div className="w-1 h-8 bg-gradient-to-b from-pink-500 to-pink-700 rounded-full shadow-lg"></div>
                {contentTypeLabel} Details
              </h2>

              <div className="space-y-8">
                <DetailRow
                  icon={<Calendar className="w-4 h-4 text-blue-400" />}
                  label={
                    contentInfo.isMovie ? "Release Date" : "First Air Date"
                  }
                  value={formatDate(getReleaseDate(content))}
                  iconBg="bg-blue-500/20 group-hover:bg-blue-500/30"
                />

                <DetailRow
                  icon={<Star className="w-4 h-4 text-yellow-400" />}
                  label="Rating"
                  value={
                    <span
                      className={`font-bold text-lg ${getRatingColor(
                        content.vote_average
                      )}`}
                    >
                      {formatRating(content.vote_average)}/10
                    </span>
                  }
                  iconBg="bg-yellow-500/20 group-hover:bg-yellow-500/30"
                />

                <DetailRow
                  icon={<Globe className="w-4 h-4 text-green-400" />}
                  label="Language"
                  value={
                    <span className="uppercase">
                      {content.original_language}
                    </span>
                  }
                  iconBg="bg-green-500/20 group-hover:bg-green-500/30"
                />

                <DetailRow
                  icon={<Award className="w-4 h-4 text-purple-400" />}
                  label="Popularity"
                  value={
                    <div className="text-right">
                      <div className="font-semibold">
                        {content.popularity?.toFixed(1) || "N/A"}
                      </div>
                      <div className="text-xs text-purple-400 font-medium">
                        {getPopularityLevel(content.popularity || 0)}
                      </div>
                    </div>
                  }
                  iconBg="bg-purple-500/20 group-hover:bg-purple-500/30"
                />
              </div>
            </div>

            {/* Statistics Card */}
            <div className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-2xl rounded-3xl p-8 border border-white/5 shadow-2xl">
              <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                <div className="w-1 h-8 bg-gradient-to-b from-cyan-500 to-blue-700 rounded-full shadow-lg"></div>
                Statistics & Info
              </h2>

              <div className="space-y-8">
                <DetailRow
                  icon={<Users className="w-4 h-4 text-cyan-400" />}
                  label="Vote Count"
                  value={content.vote_count.toLocaleString()}
                  iconBg="bg-cyan-500/20 group-hover:bg-cyan-500/30"
                />

                <DetailRow
                  icon={<Clock className="w-4 h-4 text-indigo-400" />}
                  label="Content Type"
                  value={contentTypeLabel}
                  iconBg="bg-indigo-500/20 group-hover:bg-indigo-500/30"
                />

                <DetailRow
                  icon={
                    <Info
                      className={`w-4 h-4 ${
                        content.adult ? "text-pink-400" : "text-green-400"
                      }`}
                    />
                  }
                  label="Adult Content"
                  value={
                    <span
                      className={
                        content.adult ? "text-pink-400" : "text-green-400"
                      }
                    >
                      {content.adult ? "Yes (18+)" : "No (PG-13)"}
                    </span>
                  }
                  iconBg={
                    content.adult
                      ? "bg-pink-500/20 group-hover:bg-pink-500/30"
                      : "bg-green-500/20 group-hover:bg-green-500/30"
                  }
                />

                <div className="group hover:bg-white/5 rounded-xl p-4 -m-4 transition-all duration-300">
                  <div className="space-y-3">
                    <div className="text-gray-400 flex items-center gap-3 group-hover:text-gray-300 transition-colors">
                      <div className="p-2 bg-orange-500/20 rounded-lg group-hover:bg-orange-500/30 transition-colors">
                        <Info className="w-4 h-4 text-orange-400" />
                      </div>
                      Original Title
                    </div>
                    <div className="text-white font-semibold leading-relaxed ml-11">
                      {"original_title" in content
                        ? content.original_title
                        : content.original_name}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Movie Detail Modal */}
      {contentInfo.isMovie && content && "title" in content && (
        <MovieDetailModal
          movie={content as Movie}
          isOpen={isModalOpen}
          onClose={closeModal}
          onPlay={handlePlay}
        />
      )}
    </div>
  );
};

export default DetailScreen;
