import React, { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type { TVShow } from "../../services/tv";
import { Card } from "../card";

// Type definitions
interface TVComponentProps {
  readonly tvShow: TVShow;
  readonly onPlay?: (tvShow: TVShow) => void;
  readonly onInfo?: (tvShow: TVShow) => void;
}

interface ImageErrorEvent extends React.SyntheticEvent<HTMLImageElement> {
  currentTarget: HTMLImageElement;
}

// Constants
const TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";
const PLACEHOLDER_BASE_URL =
  "https://via.placeholder.com/384x576/1f2937/9ca3af";
const DEFAULT_OVERVIEW_MAX_LENGTH = 120;
const DEFAULT_TITLE_MAX_LENGTH = 20;

const CARD_CLASSES =
  "w-48 h-72 flex-shrink-0 group overflow-hidden cursor-pointer transform transition-all duration-300 ease-out hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/25 hover:-translate-y-1";

const IMAGE_CLASSES =
  "w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-110 group-hover:brightness-110";

const OVERLAY_CLASSES =
  "absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-black/10 opacity-0 group-hover:opacity-100 transition-all duration-400 ease-out";

const GLOW_EFFECT_CLASSES =
  "absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-tr from-purple-500/10 via-transparent to-blue-500/10 pointer-events-none";

// Utility functions
const formatYear = (dateString: string | null | undefined): string => {
  if (!dateString) return "TBA";

  try {
    const year = new Date(dateString).getFullYear();
    return isNaN(year) ? "TBA" : year.toString();
  } catch {
    return "TBA";
  }
};

const formatRating = (rating: number | null | undefined): string | null => {
  if (!rating || rating <= 0) return null;
  return rating.toFixed(1);
};

const getAgeRating = (isAdult: boolean): string => (isAdult ? "18+" : "13+");

const getAgeRatingColor = (isAdult: boolean): string =>
  isAdult ? "bg-red-600/90" : "bg-green-600/90";

const truncateText = (
  text: string | null | undefined,
  maxLength: number = DEFAULT_OVERVIEW_MAX_LENGTH
): string => {
  if (!text) return "";
  return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
};

const buildImageUrl = (posterPath: string): string =>
  `${TMDB_IMAGE_BASE_URL}${posterPath}`;

const buildPlaceholderUrl = (title: string): string => {
  const encodedTitle = encodeURIComponent(
    title.substring(0, DEFAULT_TITLE_MAX_LENGTH)
  );
  return `${PLACEHOLDER_BASE_URL}?text=${encodedTitle}`;
};

// Component definitions
interface NoImagePlaceholderProps {
  readonly title: string;
}

const NoImagePlaceholder: React.FC<NoImagePlaceholderProps> = () => (
  <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center text-white text-xs p-4 text-center">
    <div>
      <div className="text-2xl mb-2" role="img" aria-label="TV show icon">
        📺
      </div>
      <p>No Image Available</p>
    </div>
  </div>
);

interface TVShowImageProps {
  readonly src: string;
  readonly alt: string;
  readonly title: string;
}

const TVShowImage: React.FC<TVShowImageProps> = ({ src, alt, title }) => {
  const handleImageError = useCallback(
    (e: ImageErrorEvent): void => {
      e.currentTarget.src = buildPlaceholderUrl(title);
    },
    [title]
  );

  return (
    <img
      src={src}
      alt={alt}
      className={IMAGE_CLASSES}
      loading="lazy"
      onError={handleImageError}
    />
  );
};

interface TVShowTitleProps {
  readonly title: string;
}

const TVShowTitle: React.FC<TVShowTitleProps> = ({ title }) => (
  <h3 className="text-white text-sm font-bold line-clamp-2 transform translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 delay-200">
    {title}
  </h3>
);

interface TVShowOverviewProps {
  readonly overview: string | null | undefined;
}

const TVShowOverview: React.FC<TVShowOverviewProps> = ({ overview }) => {
  if (!overview) return null;

  return (
    <p className="text-gray-200 text-xs line-clamp-3 leading-relaxed transform translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 delay-250">
      {truncateText(overview)}
    </p>
  );
};

interface RatingBadgeProps {
  readonly rating: number | null | undefined;
}

const RatingBadge: React.FC<RatingBadgeProps> = ({ rating }) => {
  const formattedRating = formatRating(rating);

  if (!formattedRating) return null;

  return (
    <div className="flex items-center gap-1 bg-yellow-400/20 px-2 py-1 rounded-full">
      <span
        className="text-yellow-400 text-xs"
        role="img"
        aria-label="Star rating"
      >
        ★
      </span>
      <span className="text-yellow-400 font-bold text-xs">
        {formattedRating}
      </span>
    </div>
  );
};

interface TVShowMetaInfoProps {
  readonly firstAirDate: string | null | undefined;
  readonly voteAverage: number | null | undefined;
  readonly adult: boolean;
}

const TVShowMetaInfo: React.FC<TVShowMetaInfoProps> = ({
  firstAirDate,
  voteAverage,
  adult,
}) => (
  <div className="flex items-center justify-between text-xs transform translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 delay-300">
    <div className="flex items-center gap-2">
      <span className="text-gray-300 font-medium">
        {formatYear(firstAirDate)}
      </span>
      <div
        className={`px-2 py-0.5 rounded-full text-xs font-bold text-white ${getAgeRatingColor(
          adult
        )}`}
      >
        {getAgeRating(adult)}
      </div>
    </div>
    <RatingBadge rating={voteAverage} />
  </div>
);

interface ActionButtonProps {
  readonly onClick: (e: React.MouseEvent) => void;
  readonly ariaLabel: string;
  readonly variant: "primary" | "secondary";
  readonly children: React.ReactNode;
}

const ActionButton: React.FC<ActionButtonProps> = ({
  onClick,
  ariaLabel,
  variant,
  children,
}) => {
  const baseClasses =
    "flex-1 text-xs font-semibold py-2.5 rounded-md transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2";

  const variantClasses =
    variant === "primary"
      ? "bg-white/90 hover:bg-white text-black focus:ring-white/50"
      : "bg-gray-600/80 hover:bg-gray-500/80 text-white focus:ring-gray-400/50";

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

interface ActionButtonsProps {
  readonly tvShow: TVShow;
  readonly onPlayClick: (e: React.MouseEvent) => void;
  readonly onInfoClick: (e: React.MouseEvent) => void;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({
  tvShow,
  onPlayClick,
  onInfoClick,
}) => (
  <div className="flex gap-4 transform translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 delay-350">
    <ActionButton
      onClick={onPlayClick}
      ariaLabel={`Play ${tvShow.name}`}
      variant="primary"
    >
      Play
    </ActionButton>
    <ActionButton
      onClick={onInfoClick}
      ariaLabel={`More info about ${tvShow.name}`}
      variant="secondary"
    >
      ⓘ Info
    </ActionButton>
  </div>
);

interface HoverOverlayProps {
  readonly tvShow: TVShow;
  readonly onPlayClick: (e: React.MouseEvent) => void;
  readonly onInfoClick: (e: React.MouseEvent) => void;
}

const HoverOverlay: React.FC<HoverOverlayProps> = ({
  tvShow,
  onPlayClick,
  onInfoClick,
}) => (
  <div className={OVERLAY_CLASSES}>
    <div className="absolute bottom-0 left-0 right-0 p-4 space-y-3">
      <TVShowTitle title={tvShow.name} />
      <TVShowOverview overview={tvShow.overview} />
      <TVShowMetaInfo
        firstAirDate={tvShow.first_air_date}
        voteAverage={tvShow.vote_average}
        adult={tvShow.adult}
      />
      <ActionButtons
        tvShow={tvShow}
        onPlayClick={onPlayClick}
        onInfoClick={onInfoClick}
      />
    </div>
  </div>
);

const GlowEffect: React.FC = () => <div className={GLOW_EFFECT_CLASSES} />;

// Main TVComponent
const TVComponent: React.FC<TVComponentProps> = ({
  tvShow,
  onPlay,
  onInfo,
}) => {
  const navigate = useNavigate();

  // Event handlers
  const handleCardClick = useCallback(
    (e: React.MouseEvent): void => {
      e.stopPropagation();
      navigate(`/detail/tv/${tvShow.id}`);
    },
    [navigate, tvShow.id]
  );

  const handlePlayClick = useCallback(
    (e: React.MouseEvent): void => {
      e.stopPropagation();
      onPlay?.(tvShow);
    },
    [onPlay, tvShow]
  );

  const handleInfoClick = useCallback(
    (e: React.MouseEvent): void => {
      e.stopPropagation();

      if (process.env.NODE_ENV === "development") {
        console.log("Info clicked for TV show ID:", tvShow.id);
      }

      onInfo?.(tvShow);
      navigate(`/detail/tv/${tvShow.id}`);
    },
    [onInfo, tvShow, navigate]
  );

  // Keyboard handler for accessibility
  // const handleKeyDown = useCallback(
  //   (e: React.KeyboardEvent): void => {
  //     if (e.key === "Enter" || e.key === " ") {
  //       e.preventDefault();
  //       handleCardClick(e as unknown as React.MouseEvent);
  //     }
  //   },
  //   [handleCardClick]
  // );

  return (
    <Card
      className={CARD_CLASSES}
      onClick={handleCardClick}
      // onKeyDown={handleKeyDown}
      // tabIndex={0}
      // role="button"
      aria-label={`View details for ${tvShow.name}`}
    >
      <div className="relative w-full h-full rounded-lg overflow-hidden">
        {!tvShow.poster_path ? (
          <NoImagePlaceholder title={tvShow.name} />
        ) : (
          <>
            <TVShowImage
              src={buildImageUrl(tvShow.poster_path)}
              alt={tvShow.name}
              title={tvShow.name}
            />
            <HoverOverlay
              tvShow={tvShow}
              onPlayClick={handlePlayClick}
              onInfoClick={handleInfoClick}
            />
            <GlowEffect />
          </>
        )}
      </div>
    </Card>
  );
};

export default TVComponent;
