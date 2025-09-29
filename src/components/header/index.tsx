import React, { useState, useEffect, useCallback } from "react";
import { Search, Bell, ChevronDown, Menu } from "lucide-react";
import { useToken } from "../../hooks/useToken";
import profileImage from "../../assets/me.jpg";

interface MenuItem {
  readonly label: string;
  readonly href: string;
}

interface ProfileMenuItem {
  readonly label: string;
  readonly href: string;
}

// interface HeaderState {
//   isScrolled: boolean;
//   showProfileMenu: boolean;
//   showBrowseMenu: boolean;
//   isMobileMenuOpen: boolean;
// }

// Constants
const MENU_ITEMS: readonly MenuItem[] = [
  { label: "Popular", href: "#" },
  { label: "TV", href: "#" },
] as const;

const PROFILE_MENU_ITEMS: readonly ProfileMenuItem[] = [
  { label: "Kelola Profil", href: "#" },
  { label: "Akun", href: "#" },
  { label: "Pusat Bantuan", href: "#" },
  // { label: "Keluar dari JDTFLIX", href: "#" },
] as const;

const PROFILE_IMAGE_URL = profileImage;

const BRAND_NAME = "JDTFLIX";

const getHeaderClasses = (isScrolled: boolean): string =>
  `fixed top-0 w-full z-50 transition-all duration-500 ease-out ${
    isScrolled ? "bg-black/10 backdrop-blur-md" : "bg-transparent"
  }`;

const getChevronClasses = (isOpen: boolean): string =>
  `w-4 h-4 transition-transform duration-300 drop-shadow-sm ${
    isOpen ? "rotate-180" : ""
  }`;

const useScrollDetection = () => {
  const [isScrolled, setIsScrolled] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = (): void => {
      setIsScrolled(window.scrollY > 0);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return isScrolled;
};

const useToggleMenu = (initialState = false) => {
  const [isOpen, setIsOpen] = useState<boolean>(initialState);

  const toggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  return { isOpen, toggle, close };
};

// Component definitions
const Brand: React.FC = () => (
  <div className="text-pink-500 text-2xl lg:text-3xl font-bold tracking-tight drop-shadow-sm">
    {BRAND_NAME}
  </div>
);

interface NavigationProps {
  readonly items: readonly MenuItem[];
}

const Navigation: React.FC<NavigationProps> = ({ items }) => (
  <nav className="hidden lg:flex items-center space-x-6">
    {items.map((item, index) => (
      <a
        key={`nav-${index}`}
        href={item.href}
        className="text-white/90 hover:text-white transition-colors duration-300 text-sm font-medium drop-shadow-sm"
      >
        {item.label}
      </a>
    ))}
  </nav>
);

interface MobileBrowseMenuProps {
  readonly isOpen: boolean;
  readonly onToggle: () => void;
  readonly items: readonly MenuItem[];
}

const MobileBrowseMenu: React.FC<MobileBrowseMenuProps> = ({
  isOpen,
  onToggle,
  items,
}) => (
  <div className="lg:hidden relative">
    <button
      onClick={onToggle}
      className="flex items-center space-x-1 text-white/90 hover:text-white transition-colors duration-300 drop-shadow-sm"
      aria-expanded={isOpen}
      aria-haspopup="true"
    >
      <span className="text-sm font-medium">Jelajahi</span>
      <ChevronDown className={getChevronClasses(isOpen)} />
    </button>

    {isOpen && (
      <div className="absolute top-full left-0 mt-2 w-48 bg-black/70 backdrop-blur-lg rounded-lg shadow-xl border border-white/10">
        {items.map((item, index) => (
          <a
            key={`mobile-nav-${index}`}
            href={item.href}
            className="block px-4 py-2 text-sm text-white/90 hover:text-white hover:bg-white/5 transition-all duration-200 first:rounded-t-lg last:rounded-b-lg"
          >
            {item.label}
          </a>
        ))}
      </div>
    )}
  </div>
);

interface IconButtonProps {
  readonly onClick?: () => void;
  readonly children: React.ReactNode;
  readonly "aria-label"?: string;
}

const IconButton: React.FC<IconButtonProps> = ({
  onClick,
  children,
  "aria-label": ariaLabel,
}) => (
  <button
    onClick={onClick}
    className="text-white/90 hover:text-white transition-all duration-300 p-2 hover:bg-white/5 rounded-full drop-shadow-sm"
    aria-label={ariaLabel}
  >
    {children}
  </button>
);

const SearchButton: React.FC = () => (
  <IconButton aria-label="Search">
    <Search className="w-5 h-5" />
  </IconButton>
);

const NotificationButton: React.FC = () => (
  <IconButton aria-label="Notifications">
    <Bell className="w-5 h-5" />
  </IconButton>
);

interface ProfileImageProps {
  readonly src: string;
  readonly alt: string;
  readonly size?: "small" | "medium";
}

const ProfileImage: React.FC<ProfileImageProps> = ({
  src,
  alt,
  size = "small",
}) => {
  const sizeClasses = size === "small" ? "w-8 h-8" : "w-10 h-10";

  return (
    <div
      className={`${sizeClasses} rounded-full overflow-hidden ring-1 ring-white/10 hover:ring-white/30 transition-all duration-300 drop-shadow-sm`}
    >
      <img src={src} alt={alt} className="w-full h-full object-cover" />
    </div>
  );
};

interface ProfileMenuProps {
  readonly isOpen: boolean;
  readonly onToggle: () => void;
  readonly items: readonly ProfileMenuItem[];
}

const ProfileMenu: React.FC<ProfileMenuProps> = ({
  isOpen,
  onToggle,
  items,
}) => (
  <div className="relative">
    <button
      onClick={onToggle}
      className="flex items-center space-x-2 text-white/90 hover:text-white transition-all duration-300"
      aria-expanded={isOpen}
      aria-haspopup="true"
    >
      <ProfileImage src={PROFILE_IMAGE_URL} alt="Profile" />
      <ChevronDown className={getChevronClasses(isOpen)} />
    </button>

    {isOpen && (
      <div className="absolute top-full right-0 mt-2 w-56 bg-black/70 backdrop-blur-lg rounded-lg shadow-xl border border-white/10">
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <ProfileImage src={PROFILE_IMAGE_URL} alt="Profile" />
            <span className="text-white/90 text-sm font-medium">
              My Profile
            </span>
          </div>
        </div>

        <div className="py-2">
          {items.map((item, index) => (
            <a
              key={`profile-menu-${index}`}
              href={item.href}
              className="block px-4 py-2 text-sm text-white/90 hover:text-white hover:bg-white/5 transition-all duration-200"
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>
    )}
  </div>
);

interface MobileMenuButtonProps {
  readonly onClick: () => void;
  readonly isOpen: boolean;
}

const MobileMenuButton: React.FC<MobileMenuButtonProps> = ({
  onClick,
  isOpen,
}) => (
  <button
    onClick={onClick}
    className="lg:hidden text-white/90 hover:text-white transition-all duration-300 p-2 hover:bg-white/5 rounded-full drop-shadow-sm"
    aria-expanded={isOpen}
    aria-label="Mobile menu"
  >
    <Menu className="w-5 h-5" />
  </button>
);

interface MobileMenuOverlayProps {
  readonly isOpen: boolean;
  readonly items: readonly MenuItem[];
}

const MobileMenuOverlay: React.FC<MobileMenuOverlayProps> = ({
  isOpen,
  items,
}) => {
  if (!isOpen) return null;

  return (
    <div className="lg:hidden absolute top-full left-0 right-0 bg-black/70 backdrop-blur-lg border-t border-white/10">
      <div className="p-4 space-y-2">
        {items.map((item, index) => (
          <a
            key={`mobile-overlay-${index}`}
            href={item.href}
            className="block py-2 text-white/90 hover:text-white transition-all duration-300 text-sm font-medium"
          >
            {item.label}
          </a>
        ))}
      </div>
    </div>
  );
};

// Main Header component
const Header: React.FC = () => {
  const { logout } = useToken();
  const isScrolled = useScrollDetection();
  const profileMenu = useToggleMenu();
  const browseMenu = useToggleMenu();
  const mobileMenu = useToggleMenu();

  return (
    <header className={getHeaderClasses(isScrolled)}>
      <div className="flex items-center justify-between px-10 py-4">
        {/* Left Section */}
        <div className="flex items-center space-x-8">
          <Brand />
          <Navigation items={MENU_ITEMS} />
          <MobileBrowseMenu
            isOpen={browseMenu.isOpen}
            onToggle={browseMenu.toggle}
            items={MENU_ITEMS}
          />
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-3">
          <SearchButton />
          <NotificationButton />
          <ProfileMenu
            isOpen={profileMenu.isOpen}
            onToggle={profileMenu.toggle}
            items={PROFILE_MENU_ITEMS}
          />
          <MobileMenuButton
            onClick={mobileMenu.toggle}
            isOpen={mobileMenu.isOpen}
          />
          <button
            onClick={logout}
            className="px-4 py-1 bg-red-450 text-white font-semibold rounded-lg hover:bg-red-600 hover:shadow-lg transition duration-200"
          >
            Logout
          </button>
        </div>
      </div>

      <MobileMenuOverlay isOpen={mobileMenu.isOpen} items={MENU_ITEMS} />
    </header>
  );
};

export default Header;
