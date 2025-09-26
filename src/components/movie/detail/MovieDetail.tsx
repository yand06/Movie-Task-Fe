import React, { useEffect, useCallback } from "react";
import { X, Play, Plus, ThumbsUp, Star, Calendar, Globe } from "lucide-react";
import type { Movie } from "../../../services/movie";

// Type definitions
interface MovieDetailModalProps {
  readonly movie: Movie | null;
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onPlay?: (movie: Movie) => void;
}

interface DetailItemProps {
  readonly label: string;
  readonly value: string;
}

interface StatsItemProps {
  readonly label: string;
  readonly value: string | number;
}

interface ActionButtonProps {
  readonly onClick: () => void;
  readonly variant: "primary" | "secondary";
  readonly children: React.ReactNode;
  readonly ariaLabel?: string;
}

interface IconButtonProps {
  readonly onClick: () => void;
  readonly icon: React.ComponentType<{ className?: string }>;
  readonly ariaLabel: string;
}

// Constants
const TMDB_POSTER_BASE_URL = "https://image.tmdb.org/t/p/w500";
const TMDB_BACKDROP_BASE_URL = "https://image.tmdb.org/t/p/original";
const PLACEHOLDER_IMAGE_URL =
  "https://via.placeholder.com/128x192/374151/9CA3AF?text=No+Image";

const MODAL_CLASSES =
  "relative w-full max-w-4xl max-h-[90vh] bg-gray-900 rounded-2xl overflow-hidden shadow-2xl animate-in slide-in-from-bottom-4 duration-300";
const BACKDROP_CLASSES = "absolute inset-0 bg-black/70 backdrop-blur-md";
const HERO_CLASSES = "relative h-80 overflow-hidden";
const CONTENT_CLASSES = "p-8 space-y-6 max-h-96 overflow-y-auto";

const DATE_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "long",
  day: "numeric",
};

// Utility functions
const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return "TBA";

  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", DATE_FORMAT_OPTIONS);
  } catch {
    return "TBA";
  }
};

const formatRating = (rating: number | null | undefined): string => {
  if (!rating || rating <= 0) return "N/A";
  return rating.toFixed(1);
};

const getAgeRating = (isAdult: boolean): string => (isAdult ? "18+" : "PG-13");

const buildImageUrl = (path: string, type: "poster" | "backdrop"): string => {
  const baseUrl =
    type === "poster" ? TMDB_POSTER_BASE_URL : TMDB_BACKDROP_BASE_URL;
  return `${baseUrl}${path}`;
};

const formatNumber = (num: number | null | undefined): string => {
  if (!num) return "N/A";
  return num.toLocaleString();
};

// Custom hooks
const useModalKeyboard = (isOpen: boolean, onClose: () => void) => {
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);
};

// Component definitions
const CloseButton: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <button
    onClick={onClose}
    className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 rounded-full transition-colors"
    aria-label="Close modal"
    type="button"
  >
    <X className="w-5 h-5 text-white" />
  </button>
);

interface BackgroundImageProps {
  readonly src: string;
  readonly alt: string;
}

const BackgroundImage: React.FC<BackgroundImageProps> = ({ src, alt }) => {
  const handleError = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>): void => {
      e.currentTarget.style.display = "none";
    },
    []
  );

  return (
    <div className="absolute inset-0">
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
        onError={handleError}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/60 to-gray-900/20" />
    </div>
  );
};

interface PosterImageProps {
  readonly src: string;
  readonly alt: string;
}

const PosterImage: React.FC<PosterImageProps> = ({ src, alt }) => {
  const handleError = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>): void => {
      e.currentTarget.src = PLACEHOLDER_IMAGE_URL;
    },
    []
  );

  return (
    <div className="flex-shrink-0 w-32 h-48 rounded-lg overflow-hidden shadow-xl">
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
        onError={handleError}
      />
    </div>
  );
};

const MovieTitle: React.FC<{ title: string }> = ({ title }) => (
  <h1 className="text-3xl font-bold text-white mb-2 line-clamp-2">{title}</h1>
);

interface MetaInfoItemProps {
  readonly icon: React.ComponentType<{ className?: string }>;
  readonly children: React.ReactNode;
}

const MetaInfoItem: React.FC<MetaInfoItemProps> = ({
  icon: Icon,
  children,
}) => (
  <div className="flex items-center gap-1">
    <Icon className="w-4 h-4" />
    {children}
  </div>
);

interface MovieMetaInfoProps {
  readonly movie: Movie;
}

const MovieMetaInfo: React.FC<MovieMetaInfoProps> = ({ movie }) => (
  <div className="flex items-center gap-4 text-sm text-gray-300 mb-4">
    <MetaInfoItem icon={Calendar}>
      <span>{formatDate(movie.release_date)}</span>
    </MetaInfoItem>

    <MetaInfoItem icon={Star}>
      <span className="text-yellow-400">
        {formatRating(movie.vote_average)}
      </span>
      <span className="text-gray-400">
        ({formatNumber(movie.vote_count)} votes)
      </span>
    </MetaInfoItem>

    <div
      className={`px-2 py-1 rounded text-xs font-bold ${
        movie.adult ? "bg-red-600" : "bg-green-600"
      }`}
    >
      {getAgeRating(movie.adult)}
    </div>

    <MetaInfoItem icon={Globe}>
      <span className="uppercase">{movie.original_language}</span>
    </MetaInfoItem>
  </div>
);

const ActionButton: React.FC<ActionButtonProps> = ({
  onClick,
  variant,
  children,
  ariaLabel,
}) => {
  const baseClasses =
    "flex items-center gap-2 px-6 py-2.5 rounded-md font-semibold transition-colors";
  const variantClasses =
    variant === "primary"
      ? "bg-white hover:bg-gray-200 text-black"
      : "bg-gray-800/80 hover:bg-gray-700/80 text-white";

  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${variantClasses}`}
      aria-label={ariaLabel}
      type="button"
    >
      {children}
    </button>
  );
};

const IconButton: React.FC<IconButtonProps> = ({
  onClick,
  icon: Icon,
  ariaLabel,
}) => (
  <button
    onClick={onClick}
    className="p-2.5 bg-gray-800/80 hover:bg-gray-700/80 rounded-full transition-colors"
    aria-label={ariaLabel}
    type="button"
  >
    <Icon className="w-5 h-5 text-white" />
  </button>
);

interface ActionButtonsProps {
  readonly onPlay: () => void;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({ onPlay }) => (
  <div className="flex items-center gap-3">
    <ActionButton onClick={onPlay} variant="primary" ariaLabel="Play movie">
      <Play className="w-4 h-4" />
      Play
    </ActionButton>

    <IconButton
      onClick={() => {
        /* Add to list functionality */
      }}
      icon={Plus}
      ariaLabel="Add to my list"
    />

    <IconButton
      onClick={() => {
        /* Like functionality */
      }}
      icon={ThumbsUp}
      ariaLabel="Like this movie"
    />
  </div>
);

interface HeroSectionProps {
  readonly movie: Movie;
  readonly posterUrl: string | null;
  readonly backdropUrl: string | null;
  readonly onClose: () => void;
  readonly onPlay: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({
  movie,
  posterUrl,
  backdropUrl,
  onClose,
  onPlay,
}) => (
  <div className={HERO_CLASSES}>
    {backdropUrl && <BackgroundImage src={backdropUrl} alt={movie.title} />}

    <CloseButton onClose={onClose} />

    <div className="absolute bottom-0 left-0 right-0 p-8">
      <div className="flex items-end gap-6">
        {posterUrl && <PosterImage src={posterUrl} alt={movie.title} />}

        <div className="flex-1 min-w-0">
          <MovieTitle title={movie.title} />
          <MovieMetaInfo movie={movie} />
          <ActionButtons onPlay={onPlay} />
        </div>
      </div>
    </div>
  </div>
);

const DetailItem: React.FC<DetailItemProps> = ({ label, value }) => (
  <div className="flex justify-between">
    <span className="text-gray-400">{label}:</span>
    <span className="text-white">{value}</span>
  </div>
);

const StatsItem: React.FC<StatsItemProps> = ({ label, value }) => (
  <div className="flex justify-between">
    <span className="text-gray-400">{label}:</span>
    <span className="text-white">{value}</span>
  </div>
);

interface MovieOverviewProps {
  readonly overview: string | null | undefined;
}

const MovieOverview: React.FC<MovieOverviewProps> = ({ overview }) => {
  if (!overview) return null;

  return (
    <div>
      <h2 className="text-xl font-semibold text-white mb-3">Overview</h2>
      <p className="text-gray-300 leading-relaxed">{overview}</p>
    </div>
  );
};

interface AdditionalInfoProps {
  readonly movie: Movie;
}

const AdditionalInfo: React.FC<AdditionalInfoProps> = ({ movie }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div>
      <h3 className="text-lg font-semibold text-white mb-3">Details</h3>
      <div className="space-y-2 text-sm">
        <DetailItem
          label="Release Date"
          value={formatDate(movie.release_date)}
        />
        <DetailItem
          label="Rating"
          value={`${formatRating(movie.vote_average)}/10`}
        />
        <DetailItem
          label="Language"
          value={movie.original_language.toUpperCase()}
        />
        <DetailItem label="Age Rating" value={getAgeRating(movie.adult)} />
      </div>
    </div>

    <div>
      <h3 className="text-lg font-semibold text-white mb-3">Stats</h3>
      <div className="space-y-2 text-sm">
        <StatsItem label="Vote Count" value={formatNumber(movie.vote_count)} />
        <StatsItem
          label="Popularity"
          value={movie.popularity?.toFixed(1) ?? "N/A"}
        />
        <StatsItem label="Adult Content" value={movie.adult ? "Yes" : "No"} />
      </div>
    </div>
  </div>
);

interface ContentSectionProps {
  readonly movie: Movie;
}

const ContentSection: React.FC<ContentSectionProps> = ({ movie }) => (
  <div className={CONTENT_CLASSES}>
    <MovieOverview overview={movie.overview} />
    <AdditionalInfo movie={movie} />
  </div>
);

// Main MovieDetailModal component
const MovieDetailModal: React.FC<MovieDetailModalProps> = ({
  movie,
  isOpen,
  onClose,
  onPlay,
}) => {
  useModalKeyboard(isOpen, onClose);

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent): void => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    },
    [onClose]
  );

  const handlePlayClick = useCallback((): void => {
    if (movie && onPlay) {
      onPlay(movie);
      onClose();
    }
  }, [movie, onPlay, onClose]);

  // Early return for closed modal or missing movie
  if (!isOpen || !movie) return null;

  // Derive image URLs
  const posterUrl = movie.poster_path
    ? buildImageUrl(movie.poster_path, "poster")
    : null;

  const backdropUrl = movie.backdrop_path
    ? buildImageUrl(movie.backdrop_path, "backdrop")
    : posterUrl;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className={BACKDROP_CLASSES} />

      <div className={MODAL_CLASSES}>
        <HeroSection
          movie={movie}
          posterUrl={posterUrl}
          backdropUrl={backdropUrl}
          onClose={onClose}
          onPlay={handlePlayClick}
        />
        <ContentSection movie={movie} />
      </div>
    </div>
  );
};

export default MovieDetailModal;
