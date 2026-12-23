import { PortfolioHeroSequence } from "./components/PortfolioHeroSequence";
import { TimelineSection } from "./components/TimelineSection";
import { BookQueueSection } from "./components/book-queue/BookQueueSection";
import { PagerContactSection } from "./components/contact-pager/PagerContactSection";

export function App() {
  return (
    <div className="portfolio-root">
      <PortfolioHeroSequence />
      <TimelineSection />
      <BookQueueSection />
      <PagerContactSection />
      <footer className="site-footer" aria-label="Site footer">
        <div className="site-footer-inner">
          <div className="site-footer-brand">
            <span className="font-zeyada site-footer-name">Arefin Oni</span>
            <span className="site-footer-handle">@thearefinoni</span>
            <a
              href="mailto:arefinoni00@gmail.com"
              className="site-footer-email"
            >
              arefinoni00@gmail.com
            </a>
          </div>

          <nav className="site-footer-links" aria-label="External websites">
            <span className="site-footer-links-label">Shortlinks</span>
            <div className="site-footer-link-list">
              <a
                href="https://edits.arefinoni.workers.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="site-footer-shortlink"
              >
                <span className="site-footer-shortlink-title">ArefinEdits</span>
                <span className="site-footer-shortlink-url">
                  edits.arefinoni.workers.dev ↗
                </span>
              </a>
              <a
                href="https://synqonic.arefinoni.workers.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="site-footer-shortlink"
              >
                <span className="site-footer-shortlink-title">synqonic</span>
                <span className="site-footer-shortlink-url">
                  synqonic.arefinoni.workers.dev ↗
                </span>
              </a>
            </div>
          </nav>
        </div>
      </footer>
    </div>
  );
}
