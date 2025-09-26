import React from "react";
import {
  FaFacebookF,
  FaTwitter,
  FaInstagram,
  FaYoutube,
  FaGlobe,
} from "react-icons/fa";
import type { IconType } from "react-icons";

// Type definitions
interface SocialLink {
  readonly icon: IconType;
  readonly href: string;
  readonly label: string;
}

interface FooterSection {
  readonly title: string;
  readonly links: readonly string[];
}

interface Language {
  readonly code: string;
  readonly name: string;
}

interface ContactInfo {
  readonly title: string;
  readonly details: readonly string[];
}

// Constants
const SOCIAL_LINKS: readonly SocialLink[] = [
  { icon: FaFacebookF, href: "#", label: "Facebook" },
  { icon: FaInstagram, href: "#", label: "Instagram" },
  { icon: FaTwitter, href: "#", label: "Twitter" },
  { icon: FaYoutube, href: "#", label: "YouTube" },
] as const;

const FOOTER_SECTIONS: readonly FooterSection[] = [
  {
    title: "Navigasi",
    links: [
      "Audio dan Subtitle",
      "Pusat Bantuan",
      "Kartu Hadiah",
      "Media Center",
    ],
  },
  {
    title: "Layanan",
    links: [
      "Hubungan Investor",
      "Lowongan Kerja",
      "Ketentuan Penggunaan",
      "Hubungi Kami",
    ],
  },
  {
    title: "Akun",
    links: ["Akun", "Tukar Kartu Hadiah", "Privasi", "Tes Kecepatan"],
  },
  {
    title: "Bantuan",
    links: [
      "Pusat Bantuan",
      "Informasi Legal",
      "Preferensi Cookie",
      "Informasi Perusahaan",
    ],
  },
] as const;

const LANGUAGES: readonly Language[] = [
  { code: "id", name: "Bahasa Indonesia" },
  { code: "en", name: "English" },
  { code: "ar", name: "العربية" },
  { code: "zh", name: "中文" },
] as const;

const CONTACT_INFO: readonly ContactInfo[] = [
  {
    title: "Kontak Dukungan",
    details: [
      "Telepon: 0804-1-JDTFLIX (0804-1-638-3549)",
      "Email: support@jdtflix.co.id",
    ],
  },
  {
    title: "Jam Operasional",
    details: [
      "Senin - Jumat: 09:00 - 18:00 WIB",
      "Sabtu - Minggu: 10:00 - 16:00 WIB",
    ],
  },
  {
    title: "Kantor Indonesia",
    details: ["Jakarta Selatan, DKI Jakarta", "Indonesia 12950"],
  },
] as const;

const FOOTER_LINKS = [
  "Kebijakan Privasi",
  "Syarat & Ketentuan",
  "Cookie",
] as const;

// Component definitions
const SocialLinksSection: React.FC = () => (
  <div className="mb-8">
    <div className="flex space-x-6">
      {SOCIAL_LINKS.map((social, index) => {
        const IconComponent = social.icon;
        return (
          <a
            key={`social-${index}`}
            href={social.href}
            aria-label={social.label}
            className="text-gray-400 hover:text-white transition-colors duration-200 p-2 hover:bg-gray-800 rounded-full"
          >
            <IconComponent className="w-6 h-6" />
          </a>
        );
      })}
    </div>
  </div>
);

interface FooterSectionProps {
  readonly section: FooterSection;
}

const FooterSectionComponent: React.FC<FooterSectionProps> = ({ section }) => (
  <div>
    <h3 className="text-white font-medium mb-4">{section.title}</h3>
    <ul className="space-y-3">
      {section.links.map((link, linkIndex) => (
        <li key={`${section.title}-${linkIndex}`}>
          <a
            href="#"
            className="text-gray-400 hover:text-white transition-colors duration-200 text-sm"
          >
            {link}
          </a>
        </li>
      ))}
    </ul>
  </div>
);

const NavigationLinksSection: React.FC = () => (
  <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
    {FOOTER_SECTIONS.map((section, index) => (
      <FooterSectionComponent key={`section-${index}`} section={section} />
    ))}
  </div>
);

const LanguageSelector: React.FC = () => (
  <div className="mb-8">
    <div className="relative inline-block">
      <select className="bg-transparent border border-gray-600 text-gray-400 px-4 py-2 pr-8 rounded appearance-none focus:outline-none focus:border-white hover:border-gray-400 transition-colors cursor-pointer">
        {LANGUAGES.map((lang, index) => (
          <option
            key={`lang-${index}`}
            value={lang.code}
            className="bg-black text-white"
          >
            {lang.name}
          </option>
        ))}
      </select>
      <FaGlobe className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
    </div>
  </div>
);

const ServiceCodeSection: React.FC = () => (
  <div className="mb-6">
    <p className="text-gray-500 text-sm">Kode Layanan</p>
    <p className="text-gray-400 text-sm font-mono">Jdtflix-indonesia-2025</p>
  </div>
);

const CopyrightSection: React.FC = () => (
  <div className="border-t border-gray-800 pt-6">
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
      <div>
        <p className="text-gray-500 text-sm mb-2">
          © 2025 Jdtflix, Inc. Semua hak dilindungi undang-undang.
        </p>
        <p className="text-gray-500 text-xs">
          Jdtflix adalah merek dagang dari Jdtflix, Inc., terdaftar di Amerika
          Serikat dan negara lain.
        </p>
      </div>

      <div className="flex items-center space-x-6 text-xs text-gray-500">
        {FOOTER_LINKS.map((link, index) => (
          <a
            key={`footer-link-${index}`}
            href="#"
            className="hover:text-white transition-colors"
          >
            {link}
          </a>
        ))}
      </div>
    </div>
  </div>
);

interface ContactInfoProps {
  readonly info: ContactInfo;
}

const ContactInfoComponent: React.FC<ContactInfoProps> = ({ info }) => (
  <div>
    <h4 className="text-gray-400 font-medium mb-2">{info.title}</h4>
    {info.details.map((detail, index) => (
      <p key={`${info.title}-${index}`}>{detail}</p>
    ))}
  </div>
);

const ContactSection: React.FC = () => (
  <div className="mt-6 pt-6 border-t border-gray-800">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-xs text-gray-500">
      {CONTACT_INFO.map((info, index) => (
        <ContactInfoComponent key={`contact-${index}`} info={info} />
      ))}
    </div>
  </div>
);

const BrandSection: React.FC = () => (
  <div className="mt-8 pt-6 border-t border-gray-800 text-center">
    <div className="text-pink-600 text-lg font-bold tracking-tight mb-2">
      JDTFLIX
    </div>
    <p className="text-gray-500 text-xs">
      Hiburan tak terbatas, kapan saja, di mana saja.
    </p>
  </div>
);

// Main Footer component
const Footer: React.FC = () => {
  return (
    <footer className="bg-black text-gray-400 pt-16 pb-8">
      <div className="max-w-7xl mx-auto">
        <SocialLinksSection />
        <NavigationLinksSection />
        <LanguageSelector />
        <ServiceCodeSection />
        <CopyrightSection />
        <ContactSection />
        <BrandSection />
      </div>
    </footer>
  );
};

export default Footer;
