import type { SVGProps } from "react";

function icon(paths: React.ReactNode) {
  return function Icon(props: SVGProps<SVGSVGElement>) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
        {paths}
      </svg>
    );
  };
}

export const HomeIcon = icon(<path d="M3 11 12 3l9 8M5 9.5V21h5v-6h4v6h5V9.5" />);
export const BackIcon = icon(<path d="M15 5l-7 7 7 7" />);
export const SearchIcon = icon(<><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>);
export const CartIcon = icon(<><path d="M3 4h2l2.4 11h10.8L21 7H6" /><circle cx="9" cy="19.5" r="1.3" /><circle cx="17" cy="19.5" r="1.3" /></>);
export const BagIcon = icon(<><path d="M5 8h14l1 13H4z" /><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" /></>);
export const HeartIcon = icon(<path d="M12 20S3.5 15 3.5 9A4.5 4.5 0 0 1 12 6.8 4.5 4.5 0 0 1 20.5 9c0 6-8.500 11-8.5 11z" />);
export const ArrowIcon = icon(<path d="M4 12h16m-6-6 6 6-6 6" />);
export const CheckIcon = icon(<path d="m4 12.5 5 5L20 6.5" />);
export const TruckIcon = icon(<><path d="M2 6h12v11H2zM14 10h4l4 4v3h-8" /><circle cx="6" cy="18" r="1.8" fill="white" /><circle cx="17.500" cy="18" r="1.8" fill="white" /></>);
export const ShieldIcon = icon(<><path d="M12 3 4 6v5c0 5 3.500 8.500 8 10 4.500-1.500 8-5 8-10V6z" /><path d="m8.500 12 2.500 2.500 4.500-5" /></>);
export const ReturnIcon = icon(<path d="M4 11V9a3 3 0 0 1 3-3h13m-4-4 4 4-4 4m4 3v2a3 3 0 0 1-3 3H4m4 4-4-4 4-4" />);
export const DiamondIcon = icon(<path d="M6 4h12l4 6-10 11L2 10zM2 10h20M8.500 10 12 21l3.500-11L12 4z" />);
export const CardIcon = icon(<><rect x="2" y="5" width="20" height="14" rx="2.500" /><path d="M2 10h20M6 15h4" /></>);
export const WhatsAppIcon = icon(<><path d="M3 21l1.600-4.800A9 9 0 1 1 8 19.500z" /><path d="M8.500 8c.5-1 1.500-1 2 .3l.5 1.4-.8 1c.8 1.700 2 2.700 3.600 3.500l.9-1 2 1c0 1.500-1.200 2.300-2.500 2-3.500-.7-6.700-4.200-5.700-8.200z" /></>);
export const PhoneIcon = icon(<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />);
export const PinIcon = icon(<><path d="M12 21s-7-6-7-11.500a7 7 0 0 1 14 0C19 15 12 21 12 21z" /><circle cx="12" cy="9.500" r="2.500" /></>);
export const FacebookIcon = icon(<path d="M15 3h-2.500A3.500 3.500 0 0 0 9 6.500V10H6v4h3v7h4v-7h3l.8-4H13V7.500a.8.8 0 0 1 .8-.8H16V3z" />);
export const InstagramIcon = icon(<><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.200" cy="6.800" r=".6" fill="currentColor" /></>);
export const TikTokIcon = icon(<path d="M14 3v12a4.500 4.500 0 1 1-4.500-4.500M14 3c.5 3 2.500 4.800 5.500 5" />);
export const ShareIcon = icon(<path d="M12 15V3m-4 4 4-4 4 4M5 11v9h14v-9" />);
export const BellIcon = icon(<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" />);
export const GridIcon = icon(<><rect x="3" y="3" width="8" height="8" rx="1.500" /><rect x="13" y="3" width="8" height="8" rx="1.500" /><rect x="3" y="13" width="8" height="8" rx="1.500" /><rect x="13" y="13" width="8" height="8" rx="1.500" /></>);
export const TagIcon = icon(<><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.500" cy="8.500" r="1.200" /></>);
export const PlusIcon = icon(<path d="M12 5v14M5 12h14" />);
export const UsersIcon = icon(<><circle cx="9" cy="8" r="4" /><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4.500a4 4 0 0 1 0 7M18 15.500c2.500.7 4 2.500 4 5.500" /></>);
export const SettingsIcon = icon(<><path d="M4 7h9m4 0h3M4 17h3m4 0h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></>);
export const MenuIcon = icon(<path d="M4 6h16M4 12h16M4 18h16" />);
export const CloseIcon = icon(<path d="M6 6l12 12M18 6 6 18" />);
export const ExternalIcon = icon(<path d="M14 4h6v6m0-6-9 9M19 14v6H4V5h6" />);
export const PlayIcon = icon(<path d="M8 5v14l11-7z" fill="currentColor" />);
export const EyeIcon = icon(<><path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>);
export const ChevronIcon = icon(<path d="m6 9 6 6 6-6" />);
export const SparkleIcon = icon(<path d="M12 3c.6 4.200 2.800 6.400 7 7-4.200.6-6.400 2.800-7 7-.6-4.200-2.800-6.400-7-7 4.200-.6 6.400-2.800 7-7z" />);
