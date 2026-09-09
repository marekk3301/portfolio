import React, { useState } from 'react';
import FullscreenImage from './FullscreenImage';

const ProjectDetailDrawer = ({ project, onClose, onToggleFilter, activeFilters }) => {
  const [lightboxImg, setLightboxImg] = useState(null);

  if (!project) return null;

  return (
    <aside className="project-drawer">
      {/* Backdrop for easy dismiss on click */}
      <div className="project-drawer__backdrop" onClick={onClose} />

      <div className="project-drawer__panel">
        {/* Header & Close Button */}
        <div className="project-drawer__header">
          <button className="project-drawer__close" onClick={onClose} aria-label="Close details">
            ✕ CLOSE
          </button>
        </div>

        {/* Cover Preview */}
        {project.cover && (
          <div className="project-drawer__cover-wrap">
            <img
              src={`${process.env.PUBLIC_URL}/${project.cover}`}
              alt={project.title}
              className="project-drawer__cover"
              onClick={() => setLightboxImg(`${process.env.PUBLIC_URL}/${project.cover}`)}
            />
          </div>
        )}

        {/* Project Title & One-Liner */}
        <div className="project-drawer__content">
          <h1 className="project-drawer__title glitch_no_blur">{project.title}</h1>
          <p className="project-drawer__desc">{project.one_liner}</p>

          {/* Media Gallery Strip */}
          {project.gallery && project.gallery.length > 0 && (
            <div className="project-drawer__section">
              <h2 className="project-drawer__section-title">GALLERY</h2>
              <div className="project-drawer__gallery">
                {project.gallery.map((imgSrc, idx) => {
                  const fullUrl = `${process.env.PUBLIC_URL}/${imgSrc}`;
                  return (
                    <div
                      key={idx}
                      className="project-drawer__thumb-wrap"
                      onClick={() => setLightboxImg(fullUrl)}
                    >
                      <img src={fullUrl} alt="" className="project-drawer__thumb" />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Hierarchical Tags Matrix */}
          {project.tags && Object.keys(project.tags).length > 0 && (
            <div className="project-drawer__section">
              <h2 className="project-drawer__section-title">COMPOSITION & SPECIFICATIONS</h2>
              <div className="project-drawer__tag-groups">
                {Object.entries(project.tags).map(([category, tagList]) => {
                  if (!Array.isArray(tagList) || tagList.length === 0) return null;
                  return (
                    <div key={category} className="project-drawer__tag-row">
                      <span className="project-drawer__category-label">{category}:</span>
                      <div className="project-drawer__tag-list">
                        {tagList.map((tagStr) => {
                          const parts = tagStr.split('/').map((s) => s.trim());
                          const isLeafActive = activeFilters && activeFilters.includes(tagStr);

                          return (
                            <div key={tagStr} className="project-drawer__tag-branch">
                              {parts.map((part, pIdx) => {
                                const subPath = parts.slice(0, pIdx + 1).join('/');
                                const isSubActive = activeFilters && activeFilters.includes(subPath);

                                return (
                                  <React.Fragment key={subPath}>
                                    <button
                                      type="button"
                                      className={`project-drawer__tag-pill ${isSubActive || isLeafActive ? 'active' : ''}`}
                                      onClick={() => onToggleFilter && onToggleFilter(subPath)}
                                      title={`Filter by ${subPath}`}
                                    >
                                      {part}
                                    </button>
                                    {pIdx < parts.length - 1 && (
                                      <span className="project-drawer__tag-divider">›</span>
                                    )}
                                  </React.Fragment>
                                );
                              })}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* External Project Links */}
          {project.links && Object.keys(project.links).length > 0 && (
            <div className="project-drawer__section">
              <h2 className="project-drawer__section-title">DOCUMENTATION & REPOSITORIES</h2>
              <ul className="project-drawer__links">
                {Object.entries(project.links).map(([name, url]) => (
                  <li key={name}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-drawer__link"
                    >
                      {name} <span className="project-drawer__link-arrow">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxImg && (
        <FullscreenImage image={lightboxImg} onClose={() => setLightboxImg(null)} />
      )}
    </aside>
  );
};

export default ProjectDetailDrawer;

