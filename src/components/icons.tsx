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
