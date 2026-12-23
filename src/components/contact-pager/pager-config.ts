export type PagerState =
  | "idle"
  | "floating"
  | "particles"
  | "cable-entering"
  | "connecting"
  | "screen-startup"
  | "contact-ready";

export type ScreenPhase =
  | "blank"
  | "particles"
  | "scanline"
  | "orb"
  | "logo"
  | "contact";

export const PAGER_CONTACT_CONFIG = {
  name: "Arefin Oni",
  phone: "+8801516514037",
  phoneDisplay: "+8801516514037",
  email: "mailto.arefinoni@erine.email",
  emailSubject: "Portfolio Inquiry — Let's Connect",
  emailBody: "Hi Arefin, I explored your portfolio and would love to connect.",
  showcaseYoutubeId: "ZZLJW6V4zLI",
  socials: {
    instagram: "https://www.instagram.com/thearefinoni/",
    linkedin: "https://www.linkedin.com/in/itsarefinani/",
    github: "https://github.com/arefinoni",
  },
} as const;
