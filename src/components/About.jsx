const STATS = [["1+", "Years Experience"], ["React", "Frontend Dev"], ["WordPress", "Website Dev"], ["API", "Integrations"], ["IDX", "IDX Integration"]];

export default function About() {
  return (
    <section id="about" className="section">
      <div className="container about-copy">
        <p className="eyebrow reveal">About</p>
        <h2 className="h2 reveal">A little about me</h2>
        <p className="lead reveal">I’m a web developer with 1+ years of experience building responsive and user-focused websites using React and WordPress. I enjoy turning ideas and designs into fast, functional and maintainable web experiences.</p>
        <p className="lead reveal">My expertise spans across modern Frontend development with React, building custom WordPress websites with Elementor, and seamlessly integrating REST APIs and IDX real estate data. I take pride in responsive development, ensuring everything I build looks great on any device, from code to deployment and ongoing maintenance.</p>
        <div className="stats" data-stagger>
          {STATS.map(([n, l]) => (
            <div className="stat reveal" key={l}>
              <div className="stat-num grad">{n}</div>
              <div className="stat-label">{l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
