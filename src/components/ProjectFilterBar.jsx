import React, { useState } from 'react';

const ProjectFilterBar = ({
  projects,
  activeFilters,
  onToggleFilter,
  onClearFilters,
  searchQuery,
  onSearchChange,
  matchCount
}) => {
  const [selectedCategory, setSelectedCategory] = useState(null);

  // Extract all categories and their top-level tags dynamically from projects
  const categoryMap = {};
  projects.forEach((p) => {
    if (p.tags) {
      Object.entries(p.tags).forEach(([cat, list]) => {
        if (!categoryMap[cat]) categoryMap[cat] = new Set();
        list.forEach((tagStr) => {
          // Add root level of tag
          const rootTag = tagStr.split('/')[0].trim();
          categoryMap[cat].add(rootTag);
        });
      });
    }
  });

  const categories = Object.keys(categoryMap);

  return (
    <header className="project-filter-bar">
      <div className="filter-bar__top">
        {/* Search Input */}
        <div className="filter-bar__search-wrap">
          <input
            type="text"
            className="filter-bar__search"
            placeholder="Search projects, tools, materials..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button
              className="filter-bar__search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        {/* Project Match Count */}
        <div className="filter-bar__stats">
          <span>{matchCount} / {projects.length} PROJECTS</span>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="filter-bar__categories">
        {categories.map((cat) => {
          const isExpanded = selectedCategory === cat;
          return (
            <div key={cat} className="filter-bar__cat-group">
              <button
                type="button"
                className={`filter-bar__cat-btn ${isExpanded ? 'open' : ''}`}
                onClick={() => setSelectedCategory(isExpanded ? null : cat)}
              >
                {cat.toUpperCase()} {isExpanded ? '▲' : '▼'}
              </button>

              {/* Sub-tags dropdown strip */}
              {isExpanded && (
                <div className="filter-bar__subtag-strip">
                  {Array.from(categoryMap[cat]).map((tag) => {
                    const isActive = activeFilters.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        className={`filter-bar__tag-chip ${isActive ? 'active' : ''}`}
                        onClick={() => onToggleFilter(tag)}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Active Filter Chips Bar */}
      {activeFilters.length > 0 && (
        <div className="filter-bar__active-row">
          <span className="filter-bar__active-label">ACTIVE:</span>
          {activeFilters.map((filter) => (
            <button
              key={filter}
              type="button"
              className="filter-bar__active-chip"
              onClick={() => onToggleFilter(filter)}
            >
              <span>{filter}</span>
              <span className="filter-bar__active-remove">✕</span>
            </button>
          ))}
          <button
            type="button"
            className="filter-bar__clear-all"
            onClick={onClearFilters}
          >
            [ RESET ]
          </button>
        </div>
      )}
    </header>
  );
};

export default ProjectFilterBar;

