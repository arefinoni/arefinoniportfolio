import { useEffect, useState } from "react";
import { generatePaperGrainDataUrl } from "../lib/paperTear";
import "./buy-me-chai/BuyMeChaiNav.css";

export function LetsTalkNav() {
  const [grainUrl, setGrainUrl] = useState("");

  useEffect(() => {
    setGrainUrl(generatePaperGrainDataUrl(42));
  }, []);

  return (
    <a
      href="https://meetsynqonic.carrd.co/"
      target="_blank"
      rel="noopener noreferrer"
      className="font-zeyada chai-nav-btn"
      style={{ textDecoration: "none" }}
    >
      {grainUrl && (
        <span
          className="chai-nav-grain"
          style={{ backgroundImage: `url(${grainUrl})` }}
          aria-hidden="true"
        />
      )}
      <svg
        viewBox="0 0 24 24"
        className="chai-cup-icon"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
      <span className="chai-nav-label">LET'S TALK</span>
    </a>
  );
}
