import React, { useRef, useEffect, useCallback } from 'react';

// Compute pairwise tag similarity to find natural project cousins
const calculateProjectSimilarity = (p1, p2) => {
  if (!p1.tags || !p2.tags) return 0;

  let score = 0;
  // Tools match (highest weight)
  const p1Tools = (p1.tags.tools || []).map((t) => t.toLowerCase());
  const p2Tools = (p2.tags.tools || []).map((t) => t.toLowerCase());
  p1Tools.forEach((t1) => {
    p2Tools.forEach((t2) => {
      if (t1 === t2) score += 4;
      else if (t1.split('/')[0] === t2.split('/')[0]) score += 2.5; // Shared discipline (e.g. laser cutter)
    });
  });

  // Materials match
  const p1Mat = (p1.tags.materials || []).map((m) => m.toLowerCase());
  const p2Mat = (p2.tags.materials || []).map((m) => m.toLowerCase());
  p1Mat.forEach((m1) => {
    p2Mat.forEach((m2) => {
      if (m1 === m2) score += 2;
      else if (m1.split('/')[0] === m2.split('/')[0]) score += 1;
    });
  });

  // Software & Tech match
  const p1Tech = [...(p1.tags.tech || []), ...(p1.tags.software || [])].map((s) => s.toLowerCase());
  const p2Tech = [...(p2.tags.tech || []), ...(p2.tags.software || [])].map((s) => s.toLowerCase());
  p1Tech.forEach((s1) => {
    p2Tech.forEach((s2) => {
      if (s1 === s2) score += 1.5;
    });
  });

  return score;
};

export const buildConstellationGraph = (projects) => {
  const nodes = [];
  const links = [];
  const nodeMap = new Map();

  // 1. Create Project Nodes ONLY (no text tag clutter on canvas)
  projects.forEach((proj, idx) => {
    const angle = (idx / Math.max(1, projects.length)) * Math.PI * 2;
    const distance = 160 + (idx % 2) * 40;

    const node = {
      id: proj.id,
      label: proj.title,
      oneLiner: proj.one_liner,
      projectData: proj,
      radius: 44, // Generous, crisp circular cover badge
      cover: proj.cover,
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance,
      vx: 0,
      vy: 0,
      degree: 0
    };
    nodeMap.set(proj.id, node);
    nodes.push(node);
  });

  // 2. Build Curated Constellation Links (Nearest 1-2 cousins only)
  const candidateLinks = [];
  for (let i = 0; i < projects.length; i++) {
    for (let j = i + 1; j < projects.length; j++) {
      const p1 = projects[i];
      const p2 = projects[j];
      const sim = calculateProjectSimilarity(p1, p2);
      if (sim > 1.5) {
        candidateLinks.push({
          sourceId: p1.id,
          targetId: p2.id,
          score: sim
        });
      }
    }
  }

  // Sort candidate links by similarity score descending
  candidateLinks.sort((a, b) => b.score - a.score);

  const degreeCount = new Map();
  nodes.forEach((n) => degreeCount.set(n.id, 0));

  candidateLinks.forEach((cand) => {
    const deg1 = degreeCount.get(cand.sourceId) || 0;
    const deg2 = degreeCount.get(cand.targetId) || 0;

    if (deg1 < 2 && deg2 < 2) {
      const source = nodeMap.get(cand.sourceId);
      const target = nodeMap.get(cand.targetId);
      if (source && target) {
        links.push({
          key: cand.sourceId + '<->' + cand.targetId,
          source,
          target,
          distance: 190,
          k: 0.02,
          score: cand.score
        });
        degreeCount.set(cand.sourceId, deg1 + 1);
        degreeCount.set(cand.targetId, deg2 + 1);
        source.degree++;
        target.degree++;
      }
    }
  });

  return { nodes, links };
};

const ProjectCanvasGraph = ({
  projects,
  selectedProject,
  activeFilters,
  searchQuery,
  matchedProjectIds,
  onSelectProject
}) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const simRef = useRef({
    nodes: [],
    links: [],
    animId: null,
    images: new Map(),
    panX: 0,
    panY: 0,
    zoom: 1.0,
    isDraggingCanvas: false,
    dragNode: null,
    hoverNode: null,
    lastPointerX: 0,
    lastPointerY: 0,
    dragStartPos: { x: 0, y: 0 },
    hasMovedSignificantly: false,
    needsRender: true,
    settleTicks: 0
  });

  // Rebuild graph when projects change
  useEffect(() => {
    const { nodes, links } = buildConstellationGraph(projects);
    simRef.current.nodes = nodes;
    simRef.current.links = links;
    simRef.current.settleTicks = 0;
    simRef.current.needsRender = true;

    // Preload cover images
    projects.forEach((proj) => {
      if (proj.cover && !simRef.current.images.has(proj.cover)) {
        const img = new Image();
        img.src = process.env.PUBLIC_URL + '/' + proj.cover;
        img.onload = () => {
          simRef.current.images.set(proj.cover, img);
          simRef.current.needsRender = true;
        };
      }
    });
  }, [projects]);

  const screenToWorld = useCallback((screenX, screenY) => {
    const sim = simRef.current;
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;

    const x = (screenX - rect.left - cx - sim.panX) / sim.zoom;
    const y = (screenY - rect.top - cy - sim.panY) / sim.zoom;
    return { x, y };
  }, []);

  // Main Canvas Rendering & Physics Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const handleResize = () => {
      const container = containerRef.current;
      if (!container || !canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const width = container.clientWidth;
      const height = container.clientHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.scale(dpr, dpr);
      simRef.current.needsRender = true;
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const REPULSION = 2600;
    const GRAVITY_K = 0.0007;
    const DAMPING = 0.88;

    const renderLoop = () => {
      const sim = simRef.current;
      const nodes = sim.nodes;
      const links = sim.links;
      const canvasWidth = canvas.clientWidth;
      const canvasHeight = canvas.clientHeight;
      const hoverNode = sim.hoverNode;

      const hasFilters = (activeFilters && activeFilters.length > 0) || (searchQuery && searchQuery.trim().length > 0);

      // Highlight neighbors on hover
      const highlightIds = new Set();
      if (hoverNode) {
        highlightIds.add(hoverNode.id);
        links.forEach((l) => {
          if (l.source.id === hoverNode.id) highlightIds.add(l.target.id);
          if (l.target.id === hoverNode.id) highlightIds.add(l.source.id);
        });
      }

      // Physics step

      // 1. Repulsion
      for (let i = 0; i < nodes.length; i++) {
        const n1 = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const n2 = nodes[j];
          const dx = n2.x - n1.x;
          const dy = n2.y - n1.y;
          const distSq = dx * dx + dy * dy + 100;
          const dist = Math.sqrt(distSq);

          if (dist < 420) {
            const force = REPULSION / distSq;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;

            if (n1 !== sim.dragNode) {
              n1.vx -= fx;
              n1.vy -= fy;
            }
            if (n2 !== sim.dragNode) {
              n2.vx += fx;
              n2.vy += fy;
            }
          }

          // Soft collision buffer
          const minDist = n1.radius + n2.radius + 24;
          if (dist < minDist) {
            const overlap = (minDist - dist) * 0.25;
            const ox = (dx / dist) * overlap;
            const oy = (dy / dist) * overlap;
            if (n1 !== sim.dragNode) {
              n1.x -= ox;
              n1.y -= oy;
            }
            if (n2 !== sim.dragNode) {
              n2.x += ox;
              n2.y += oy;
            }
          }
        }
      }

      // 2. Springs
      for (let i = 0; i < links.length; i++) {
        const link = links[i];
        const s = link.source;
        const t = link.target;

        const dx = t.x - s.x;
        const dy = t.y - s.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const displacement = dist - link.distance;
        const force = displacement * link.k;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;

        if (s !== sim.dragNode) {
          s.vx += fx;
          s.vy += fy;
        }
        if (t !== sim.dragNode) {
          t.vx -= fx;
          t.vy -= fy;
        }
      }

      // 3. Center gravity & integration
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (n !== sim.dragNode) {
          n.vx -= n.x * GRAVITY_K;
          n.vy -= n.y * GRAVITY_K;

          n.vx *= DAMPING;
          n.vy *= DAMPING;

          const speed = Math.sqrt(n.vx * n.vx + n.vy * n.vy);
          if (speed > 12) {
            n.vx = (n.vx / speed) * 12;
            n.vy = (n.vy / speed) * 12;
          }

          n.x += n.vx;
          n.y += n.vy;
        }
      }

      // 4. Render Frame
      ctx.save();
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      ctx.translate(canvasWidth / 2 + sim.panX, canvasHeight / 2 + sim.panY);
      ctx.scale(sim.zoom, sim.zoom);

      // 4a. Draw Gossamer Constellation Links
      for (let i = 0; i < links.length; i++) {
        const link = links[i];
        const s = link.source;
        const t = link.target;
        const isHoverConnected = hoverNode && (s.id === hoverNode.id || t.id === hoverNode.id);
        const sMatch = !hasFilters || (matchedProjectIds && matchedProjectIds.has(s.id));
        const tMatch = !hasFilters || (matchedProjectIds && matchedProjectIds.has(t.id));
        const isDimmed = (hoverNode && !isHoverConnected) || (hasFilters && (!sMatch || !tMatch));

        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(t.x, t.y);

        if (isHoverConnected) {
          ctx.strokeStyle = 'rgba(238, 107, 37, 0.85)';
          ctx.lineWidth = 2.2;
        } else if (isDimmed) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
          ctx.lineWidth = 0.6;
        } else {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
          ctx.lineWidth = 1.0;
        }
        ctx.stroke();
      }

      // 4b. Draw Project Nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const isHovered = hoverNode && hoverNode.id === n.id;
        const isConnected = highlightIds.has(n.id);
        const isSelected = selectedProject && selectedProject.id === n.id;
        const isMatch = !hasFilters || (matchedProjectIds && matchedProjectIds.has(n.id));
        const isFilteredOut = hasFilters && !isMatch;
        const isDimmed = (hoverNode && !isConnected) || isFilteredOut;

        ctx.globalAlpha = isDimmed ? 0.15 : 1.0;

        const radius = isHovered ? n.radius * 1.08 : n.radius;

        // Circular Image Mask
        ctx.save();
        ctx.beginPath();
        ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
        ctx.clip();

        const img = n.cover ? sim.images.get(n.cover) : null;
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, n.x - radius, n.y - radius, radius * 2, radius * 2);
        } else {
          ctx.fillStyle = '#161616';
          ctx.fillRect(n.x - radius, n.y - radius, radius * 2, radius * 2);
          ctx.fillStyle = '#ffffff';
          ctx.font = '600 16px "Outfit", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(n.label.charAt(0).toUpperCase(), n.x, n.y);
        }
        ctx.restore();

        // Border Halo / Ring
        ctx.beginPath();
        ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
        if (isSelected) {
          ctx.strokeStyle = '#ee6b25';
          ctx.lineWidth = 3.2;
        } else if (isHovered) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.4;
        } else if (hasFilters && isMatch) {
          ctx.strokeStyle = '#ee6b25';
          ctx.lineWidth = 2.0;
        } else {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.lineWidth = 1.4;
        }
        ctx.stroke();

        // Title Pill
        ctx.font = '500 13px "Outfit", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';

        const textMetrics = ctx.measureText(n.label);
        const pillW = textMetrics.width + 16;
        const pillH = 22;
        const pillX = n.x - pillW / 2;
        const pillY = n.y + radius + 8;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, pillW, pillH, 4);
        ctx.fill();

        ctx.strokeStyle = isHovered || isSelected ? 'rgba(238, 107, 37, 0.6)' : 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 0.8;
        ctx.stroke();

        ctx.fillStyle = isHovered || isSelected ? '#ffffff' : '#e0e0e0';
        ctx.fillText(n.label, n.x, pillY + 4);

        ctx.globalAlpha = 1.0;
      }

      ctx.restore();
      sim.animId = requestAnimationFrame(renderLoop);
    };

    const sim = simRef.current;
    sim.animId = requestAnimationFrame(renderLoop);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (sim.animId) cancelAnimationFrame(sim.animId);
    };
  }, [selectedProject, activeFilters, searchQuery, matchedProjectIds]);

  // Pointer Interaction Handlers
  const handlePointerDown = (e) => {
    const sim = simRef.current;
    const { x, y } = screenToWorld(e.clientX, e.clientY);
    sim.lastPointerX = e.clientX;
    sim.lastPointerY = e.clientY;
    sim.dragStartPos = { x: e.clientX, y: e.clientY };
    sim.hasMovedSignificantly = false;

    let hitNode = null;
    for (let i = sim.nodes.length - 1; i >= 0; i--) {
      const n = sim.nodes[i];
      const dx = n.x - x;
      const dy = n.y - y;
      if (Math.sqrt(dx * dx + dy * dy) <= n.radius + 6) {
        hitNode = n;
        break;
      }
    }

    if (hitNode) {
      sim.dragNode = hitNode;
    } else {
      sim.isDraggingCanvas = true;
    }
  };

  const handlePointerMove = (e) => {
    const sim = simRef.current;
    const dxScreen = e.clientX - sim.lastPointerX;
    const dyScreen = e.clientY - sim.lastPointerY;

    if (Math.abs(e.clientX - sim.dragStartPos.x) > 4 || Math.abs(e.clientY - sim.dragStartPos.y) > 4) {
      sim.hasMovedSignificantly = true;
    }

    if (sim.dragNode) {
      const { x, y } = screenToWorld(e.clientX, e.clientY);
      sim.dragNode.x = x;
      sim.dragNode.y = y;
      sim.dragNode.vx = 0;
      sim.dragNode.vy = 0;
    } else if (sim.isDraggingCanvas) {
      sim.panX += dxScreen;
      sim.panY += dyScreen;
    } else {
      const { x, y } = screenToWorld(e.clientX, e.clientY);
      let hit = null;
      for (let i = sim.nodes.length - 1; i >= 0; i--) {
        const n = sim.nodes[i];
        const dist = Math.sqrt((n.x - x) ** 2 + (n.y - y) ** 2);
        if (dist <= n.radius + 6) {
          hit = n;
          break;
        }
      }
      sim.hoverNode = hit;
      if (canvasRef.current) {
        canvasRef.current.style.cursor = hit ? 'pointer' : 'default';
      }
    }

    sim.lastPointerX = e.clientX;
    sim.lastPointerY = e.clientY;
  };

  const handlePointerUp = () => {
    const sim = simRef.current;
    if (!sim.hasMovedSignificantly && sim.dragNode) {
      if (onSelectProject) {
        onSelectProject(sim.dragNode.projectData);
      }
    }

    sim.dragNode = null;
    sim.isDraggingCanvas = false;
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const sim = simRef.current;
    const zoomFactor = e.deltaY < 0 ? 1.08 : 0.92;
    const newZoom = Math.min(2.5, Math.max(0.35, sim.zoom * zoomFactor));

    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left - rect.width / 2;
    const mouseY = e.clientY - rect.top - rect.height / 2;

    sim.panX -= (mouseX - sim.panX) * (zoomFactor - 1);
    sim.panY -= (mouseY - sim.panY) * (zoomFactor - 1);
    sim.zoom = newZoom;
  };

  const handleResetView = () => {
    simRef.current.panX = 0;
    simRef.current.panY = 0;
    simRef.current.zoom = 1.0;
  };

  return (
    <div className="project-graph-container" ref={containerRef}>
      <canvas
        ref={canvasRef}
        className="project-graph-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
      />

      <div className="graph-floating-controls">
        <button className="graph-btn" onClick={handleResetView} title="Reset Camera">
          [ RECENTER ]
        </button>
        <div className="graph-zoom-indicator">
          <span>DRAG TO PAN / TOSS // SCROLL TO ZOOM</span>
        </div>
      </div>
    </div>
  );
};

export default ProjectCanvasGraph;
