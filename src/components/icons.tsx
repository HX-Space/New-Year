import type { SVGProps } from "react";

const Line = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props} />
);
const Solid = (props: SVGProps<SVGSVGElement>) => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props} />;

export const UserIcon = () => <Solid><circle cx="12" cy="7.5" r="4.5" /><path d="M3.5 21c0-4.700 3.600-7.500 8.500-7.500s8.500 2.800 8.500 7.500z" /></Solid>;
export const MailIcon = () => <Solid><path d="M3 5h18a1 1 0 0 1 .9.6L12 13 2.100 5.600A1 1 0 0 1 3 5z" /><path d="M2 8v10a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V8l-10 7.300z" /></Solid>;
export const GlobeIcon = () => <Line><circle cx="12" cy="12" r="9.500" /><path d="M2.500 12h19M4 7h16M4 17h16M12 2.500c-6 5.500-6 13.500 0 19 6-5.500 6-13.500 0-19z" /></Line>;
export const ChevronIcon = () => <Line strokeWidth="2.600"><path d="m6 9 6 6 6-6" /></Line>;
export const MenuIcon = () => <Line strokeWidth="2.600"><path d="M3 5.500h18M3 12h18M3 18.500h18" /></Line>;
export const GiftIcon = () => <Line><rect x="3" y="8" width="18" height="4.500" rx="1" /><path d="M5 12.500V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7.500M12 8v13M12 8S10.500 3 7.800 3a2.400 2.400 0 0 0-.3 5zm0 0s1.500-5 4.200-5a2.400 2.400 0 0 1 .3 5z" /></Line>;

export function Flag({ country }: { country: string }) {
  if (country === "Other") return <GlobeIcon />;
  const uae = country === "UAE";
  return (
    <svg viewBox="0 0 24 18" aria-hidden className="flag">
      <path fill={uae ? "#00843d" : "#ce1126"} d="M0 0h24v6H0z" />
      <path fill="#fff" d="M0 6h24v6H0z" />
      <path fill="#111" d="M0 12h24v6H0z" />
      {uae ? <path fill="#e4002b" d="M0 0h7v18H0z" /> : <path fill="#c09300" d="M12 6.800 13.800 8l-.5 2.600.9.700h-4.400l.9-.7L10.200 8z" />}
    </svg>
  );
}
