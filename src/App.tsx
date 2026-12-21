import { MessageCircle, Phone } from "lucide-react";
import { Designer } from "./Designer";
import { Home } from "./Home";
import { whatsappUrl } from "./logic.js";
import { href, page } from "./nav";
import { About, Contact, Gallery } from "./Pages";
import { DEVELOPER, PLACE } from "./site";

const NAV = [["Home", ""], ["Design", "design/"], ["Gallery", "gallery/"], ["About", "about/"], ["Contact", "contact/"]] as const;
const current = { home: "", main: "design/", about: "about/", gallery: "gallery/", contact: "contact/" }[page];
const hello = whatsappUrl(PLACE.phone, `Hello ${PLACE.name}, I have a question about interiors.`);
const PAGES = { home: Home, main: Designer, about: About, gallery: Gallery, contact: Contact };

export default function App() {
  const Page = PAGES[page];
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <div className="wrap">
          <a className="brand" href={href("")}>
            <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden><path d="M3 11 12 3l9 8v10H3z" /><path d="M9 21v-6h6v6" /></svg>
            {PLACE.name}
          </a>
          <nav aria-label="Pages">
            {NAV.map(([label, slug]) => <a key={label} href={href(slug)} aria-current={slug === current ? "page" : undefined}>{label}</a>)}
          </nav>
          <a className="btn brass top-cta" href={href("design/")}>Design a room</a>
        </div>
      </header>

      <main id="main"><Page /></main>

      <footer>
        <div className="wrap">
          <div>
            <p className="brand">{PLACE.name}</p>
            <p>{PLACE.tagline}</p>
            <p>{PLACE.hoursText}</p>
          </div>
          <nav aria-label="Footer pages">
            {NAV.map(([label, slug]) => <a key={label} href={href(slug)}>{label}</a>)}
          </nav>
          <p>Sample website by <a href={whatsappUrl(DEVELOPER.phone, `I want a website like ${PLACE.name}.`)} target="_blank" rel="noreferrer">{DEVELOPER.name}</a></p>
        </div>
      </footer>

      <nav aria-label="Quick actions" className="quick">
        <a className="btn" href={`tel:+91${PLACE.phone}`}><Phone size={18} aria-hidden />Call</a>
        <a className="btn" href={hello} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden />WhatsApp</a>
        <a className="btn brass" href={href("design/")}>Design</a>
      </nav>
    </>
  );
}
