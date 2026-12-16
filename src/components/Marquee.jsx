import { MARQUEE } from "../data.js";

export default function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="m-track">
        <ul className="m-set">{MARQUEE.map((t) => <li key={t}>{t}</li>)}</ul>
        <ul className="m-set" aria-hidden="true">{MARQUEE.map((t) => <li key={t + "2"}>{t}</li>)}</ul>
      </div>
    </div>
  );
}
