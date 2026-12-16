import { SOCIALS } from "../data.js";
import Hat from "./Hat.jsx";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <a href="#home" className="logo">Prashant<span>.</span><Hat /></a>
        <p className="foot-note">© 2026 Prashant Kumar. All rights reserved.</p>
        <div className="foot-socials">
          {SOCIALS.map(([label, href, icon]) => (
            <a className="icon-btn" key={label} href={href} target="_blank" rel="noopener" aria-label={label}>
              <svg className="ic" aria-hidden="true"><use href={`#${icon}`} /></svg>
            </a>
          ))}
        </div>
        <nav className="foot-nav" aria-label="Footer">
          <a href="#about">About</a>
          <a href="#work">Work</a>
          <a href="#contact">Contact</a>
        </nav>
      </div>
    </footer>
  );
}
