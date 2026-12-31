import { Globe, Mail } from "lucide-react";
import type { SocialLink } from "@/types";

// Lucide no longer ships brand logos, so GitHub and LinkedIn are inline.
export default function SocialIcon({ icon }: { icon: SocialLink["icon"] }) {
  if (icon === "mail") return <Mail size={18} aria-hidden />;
  if (icon === "website") return <Globe size={18} aria-hidden />;
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      {icon === "github" ? (
        <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.700c-2.800.6-3.400-1.3-3.400-1.3-.4-1.200-1.100-1.500-1.100-1.500-.9-.6.1-.6.1-.6 1 .1 1.500 1 1.500 1 .9 1.6 2.400 1.100 3 .9.1-.7.4-1.100.6-1.4-2.200-.3-4.600-1.100-4.600-5 0-1.100.4-2 1-2.7-.1-.3-.4-1.300.1-2.700 0 0 .8-.3 2.7 1a9.400 9.400 0 0 1 5 0c1.9-1.300 2.700-1 2.700-1 .5 1.400.2 2.400.1 2.700.6.7 1 1.600 1 2.700 0 3.9-2.300 4.700-4.600 5 .4.3.7.9.7 1.900V21c0 .3.2.6.7.5A10 10 0 0 0 12 2Z" />
      ) : (
        <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4v-11Z" />
      )}
    </svg>
  );
}
