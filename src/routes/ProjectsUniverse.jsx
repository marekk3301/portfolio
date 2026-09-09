import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import projectsData from '../assets/projects.json';
import ProjectCanvasGraph from '../components/ProjectCanvasGraph';
import ProjectDetailDrawer from '../components/ProjectDetailDrawer';
import ProjectFilterBar from '../components/ProjectFilterBar';
import '../css/ProjectsUniverse.css';

const ProjectsUniverse = () => {
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeFilters, setActiveFilters] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const prev = document.title;
    document.title = 'Projects Universe // MK';
    return () => {
      document.title = prev;
    };
  }, []);

  // Filter projects by active filters and search query with parent roll-up
  const filteredProjects = useMemo(() => {
    return projectsData.filter((proj) => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = proj.title.toLowerCase().includes(q);
        const descMatch = proj.one_liner.toLowerCase().includes(q);
        const tagMatch = Object.values(proj.tags || {})
          .flat()
          .some((t) => t.toLowerCase().includes(q));

        if (!titleMatch && !descMatch && !tagMatch) return false;
      }

      // 2. Active Tag Filters (Parent Roll-Up)
      if (activeFilters.length > 0) {
        const allProjTags = Object.values(proj.tags || {}).flat();
        const matchesAll = activeFilters.every((filter) => {
          const filterLower = filter.toLowerCase();
          return allProjTags.some((tagStr) => {
            const parts = tagStr.toLowerCase().split('/').map((s) => s.trim());
            // Match if any segment or full path matches the filter
            return parts.includes(filterLower) || tagStr.toLowerCase().includes(filterLower);
          });
        });
        if (!matchesAll) return false;
      }

      return true;
    });
  }, [searchQuery, activeFilters]);

  // Toggle filter pill
  const handleToggleFilter = (filter) => {
    setActiveFilters((prev) =>
      prev.includes(filter) ? prev.filter((f) => f !== filter) : [...prev, filter]
    );
  };

  const handleClearFilters = () => {
    setActiveFilters([]);
    setSearchQuery('');
  };

  return (
    <div className="projects-universe-page">
      {/* Top Header Bar */}
      <nav className="universe-nav">
        <Link to="/" className="universe-nav__back">
          ← PORTFOLIO
        </Link>
        <span className="universe-nav__title glitch_no_blur">PROJECTS UNIVERSE</span>
        <span className="universe-nav__hint">[ DRAG & ZOOM CANVAS ]</span>
      </nav>

      {/* Filter Bar */}
      <ProjectFilterBar
        projects={projectsData}
        activeFilters={activeFilters}
        onToggleFilter={handleToggleFilter}
        onClearFilters={handleClearFilters}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        matchCount={filteredProjects.length}
      />

      {/* Main Physics Canvas */}
      <main className="universe-canvas-wrapper">
        <ProjectCanvasGraph
          projects={projectsData}
          selectedProject={selectedProject}
          activeFilters={activeFilters}
          searchQuery={searchQuery}
          matchedProjectIds={new Set(filteredProjects.map((p) => p.id))}
          onSelectProject={setSelectedProject}
          onToggleFilter={handleToggleFilter}
        />
      </main>

      {/* Project Detail Slide-Out Drawer */}
      <ProjectDetailDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onToggleFilter={handleToggleFilter}
        activeFilters={activeFilters}
      />
    </div>
  );
};

export default ProjectsUniverse;

