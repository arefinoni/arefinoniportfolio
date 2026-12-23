export interface QueueBook {
  number: string;
  title: string;
  author: string;
  category: string;
  coverSrc: string;
  /** Real print edition dimensions in millimeters (height x width x spine thickness). */
  heightMm: number;
  widthMm: number;
  thicknessMm: number;
  pages: number;
  /** Natural downloaded cover image aspect ratio (width / height). */
  coverAspect: number;
  /** Spine visual styling derived from each edition's cover palette. */
  spineBg: string;
  spineInk: string;
  spineAccent: string;
  bandColor?: string;
}

export const QUEUE_BOOKS: QueueBook[] = [
  {
    number: "01",
    title: "Influence: The Psychology of Persuasion",
    author: "Robert B. Cialdini",
    category: "Psychology & Persuasion",
    coverSrc: "/books/influence.jpg",
    heightMm: 229,
    widthMm: 152,
    thicknessMm: 28,
    pages: 336,
    coverAspect: 330 / 500,
    spineBg: "#1b2432",
    spineInk: "#f8fafc",
    spineAccent: "#f59e0b",
    bandColor: "#991b1b",
  },
  {
    number: "02",
    title: "The Almanack of Naval Ravikant",
    author: "Eric Jorgenson",
    category: "Philosophy & Wealth",
    coverSrc: "/books/26.jpg",
    heightMm: 216,
    widthMm: 140,
    thicknessMm: 19,
    pages: 242,
    coverAspect: 324 / 500,
    spineBg: "#ffffff",
    spineInk: "#111827",
    spineAccent: "#4b5563",
    bandColor: "#e5e7eb",
  },
  {
    number: "03",
    title: "The Intelligent Investor",
    author: "Benjamin Graham & Warren Buffett",
    category: "Investing & Strategy",
    coverSrc: "/books/intelligent-investor.jpg",
    heightMm: 228,
    widthMm: 152,
    thicknessMm: 40,
    pages: 640,
    coverAspect: 333 / 500,
    spineBg: "#14223b",
    spineInk: "#ffffff",
    spineAccent: "#ef4444",
    bandColor: "#dc2626",
  },
  {
    number: "04",
    title: "Emotional Intelligence",
    author: "Daniel Goleman",
    category: "Psychology & Mindset",
    coverSrc: "/books/emotional-intelligence.jpg",
    heightMm: 210,
    widthMm: 140,
    thicknessMm: 26,
    pages: 352,
    coverAspect: 330 / 500,
    spineBg: "#0f766e",
    spineInk: "#f8fafc",
    spineAccent: "#fde047",
    bandColor: "#134e4a",
  },
  {
    number: "05",
    title: "The 7 Habits of Highly Effective People",
    author: "Stephen R. Covey",
    category: "Personal Development",
    coverSrc: "/books/25.jpg",
    heightMm: 214,
    widthMm: 140,
    thicknessMm: 28,
    pages: 384,
    coverAspect: 329 / 500,
    spineBg: "#6a1919",
    spineInk: "#fef3c7",
    spineAccent: "#b45309",
    bandColor: "#1e3a8a",
  },
  {
    number: "06",
    title: "How to Win Friends and Influence People",
    author: "Dale Carnegie",
    category: "Communication & People",
    coverSrc: "/books/how-to-win-friends.jpg",
    heightMm: 203,
    widthMm: 135,
    thicknessMm: 22,
    pages: 288,
    coverAspect: 330 / 500,
    spineBg: "#991b1b",
    spineInk: "#fef2f2",
    spineAccent: "#fbbf24",
    bandColor: "#1f2937",
  },
];
