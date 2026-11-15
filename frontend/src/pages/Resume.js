import React from 'react';
import { ArrowDownToLine, Award, BookOpen, Check } from 'lucide-react';
import PixelIcon from '../components/PixelIcon';
import { iconMap } from '../IconMap';

function getResumeDownloadUrl(url) {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    const fileId = parsed.hostname === 'drive.google.com'
      ? parsed.pathname.match(/\/file\/d\/([^/]+)/)?.[1] || parsed.searchParams.get('id')
      : null;
    return fileId ? `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}` : url;
  } catch {
    return url;
  }
}

export default function Resume({ data, about, services = [] }) {
  const resumeUrl = process.env.REACT_APP_RESUME || 'https://drive.google.com/file/d/1STp-G9ryVL0A8hFnTAg13_y14fhIgfd_/view?usp=sharing';
  const downloadUrl = getResumeDownloadUrl(resumeUrl);
  return (
    <section id="resume" className="resume-section page-section" aria-labelledby="resume-heading">
      <div className="section-inner">
        <header className="section-heading">
          <span className="eyebrow"><i /> Background</span>
          <h2 id="resume-heading">{data.title}</h2>
          <p>{data.summary}</p>
        </header>
        <div className="resume-layout">
          <div className="resume-column">
            <section className="resume-panel" aria-labelledby="education-heading">
              <div className="panel-heading"><span><BookOpen aria-hidden="true" /></span><h3 id="education-heading">Education</h3></div>
              <div className="education-list">
                {data.education.map((item) => (
                  <article className="education-item" key={item.degree}>
                    <time>{item.years}</time><h4>{item.degree}</h4><p className="resume-organization">{item.institution}</p><p>{item.description}</p>
                  </article>
                ))}
              </div>
            </section>
            <section className="resume-panel resume-skills-panel" aria-labelledby="skills-heading">
              <div className="panel-heading"><span><Check aria-hidden="true" /></span><h3 id="skills-heading">Professional Skills</h3></div>
              <div className="resume-skill-list">
                {data.skills.map((skill) => (
                  <div className="resume-skill" key={skill.name}>
                    <div><span>{skill.name}</span><strong>{skill.level}%</strong></div>
                    <div className="skill-track"><i style={{ width: `${skill.level}%` }} /></div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="resume-panel experience-panel" aria-labelledby="experience-heading">
            <div className="panel-heading"><span><Award aria-hidden="true" /></span><h3 id="experience-heading">Professional Experience</h3></div>
            <div className="experience-list">
              {data.experience.map((item) => (
                <article className="experience-item" key={item.role}>
                  <time>{item.years}</time><h4>{item.role}</h4><p className="resume-organization">{item.company}</p>
                  <ul>{item.duties.map((duty) => <li key={duty}>{duty}</li>)}</ul>
                </article>
              ))}
            </div>
            <a className="button button-dark resume-download" href={downloadUrl || resumeUrl} target="_blank" rel="noopener noreferrer" aria-label="Download resume PDF">Download Resume <ArrowDownToLine aria-hidden="true" /></a>
          </section>
        </div>

        {about && <div className="resume-additional">
          <section aria-labelledby="resume-focus-heading">
            <header className="section-heading section-heading-inline"><PixelIcon kind="bulb" /><div><span className="eyebrow">Focus areas</span><h2 id="resume-focus-heading"><span>Core </span><strong>expertise</strong></h2></div></header>
            <div className="resume-focus-grid">{about.skills.map((skill) => {
              const icon = iconMap[skill.icon] || iconMap[''];
              return <article className="resume-focus-card" key={skill.title}><span className="resume-focus-icon" aria-hidden="true">{icon}</span><h3>{skill.title}</h3><p>{skill.description}</p></article>;
            })}</div>
          </section>

          {services.length > 0 && <section aria-labelledby="resume-services-heading">
            <header className="section-heading section-heading-inline"><PixelIcon kind="star" /><div><span className="eyebrow">Technical services</span><h2 id="resume-services-heading"><span>What I </span><strong>provide</strong></h2></div></header>
            <div className="resume-services-grid">{services.map((service) => {
              const icon = iconMap[service.icon] || iconMap.default;
              return <article className="resume-service-card" key={service.title}><span aria-hidden="true">{icon}</span><h3>{service.title}</h3><p>{service.description}</p><ul className="tag-list">{service.tags?.map((tag) => <li key={tag}>{tag}</li>)}</ul></article>;
            })}</div>
          </section>}

          {about.timeline?.length > 0 && <section aria-labelledby="resume-milestones-heading">
            <header className="section-heading section-heading-inline"><PixelIcon kind="star" /><div><span className="eyebrow">Milestones</span><h2 id="resume-milestones-heading"><span>My </span><strong>journey</strong></h2></div></header>
            <div className="resume-milestone-grid">{about.timeline.map((item) => <article className="resume-milestone" key={`${item.year}-${item.title}`}><time>{item.year}</time><h3>{item.title}</h3><p>{item.description}</p></article>)}</div>
          </section>}
          {about.quote && <blockquote className="resume-quote">{about.quote}</blockquote>}
        </div>}
      </div>
    </section>
  );
}
