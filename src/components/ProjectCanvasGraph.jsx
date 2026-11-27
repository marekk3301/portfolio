import React, { useRef, useEffect, useCallback } from 'react';

// Configuration for discipline suns
const SUN_CONFIG = {
  'laser cutter': { key: 'laser cutter', label: 'LASER CUTTING', color: '#ee6b25', short: 'LASER', filterQuery: 'laser cutter' },
  '3d printer': { key: '3d printer', label: '3D PRINTING', color: '#2265cb', short: '3D PRINT', filterQuery: '3d printer' },
  'soldering station': { key: 'soldering station', label: 'ELECTRONICS', color: '#f59e0b', short: 'CIRCUITS', filterQuery: 'soldering station' },
  'sewing machine': { key: 'sewing machine', label: 'TEXTILE & SEWING', color: '#b066fe', short: 'TEXTILES', filterQuery: 'sewing machine' },
  'vinyl cutter': { key: 'vinyl cutter', label: 'TEXTILE & SEWING', color: '#b066fe', short: 'TEXTILES', filterQuery: 'vinyl cutter' },
  'dremel multitool': { key: 'dremel multitool', label: 'WORKSHOP & CRAFT', color: '#10b981', short: 'WORKSHOP', filterQuery: 'dremel multitool' },
  'handtools': { key: 'handtools', label: 'WORKSHOP & CRAFT', color: '#10b981', short: 'WORKSHOP', filterQuery: 'handtools' },
  'power tools': { key: 'power tools', label: 'WORKSHOP & CRAFT', color: '#10b981', short: 'WORKSHOP', filterQuery: 'power tools' },
  'airbrush & paints': { key: 'airbrush & paints', label: 'WORKSHOP & CRAFT', color: '#10b981', short: 'WORKSHOP', filterQuery: 'airbrush & paints' },
  'computers': { key: 'computers', label: 'CODE & GAME DEV', color: '#20b2aa', short: 'CODE / GAME', filterQuery: 'computers' },
  'software': { key: 'software', label: 'CODE & GAME DEV', color: '#20b2aa', short: 'CODE / GAME', filterQuery: 'software' }
};

const getSunForTool = (rawTool) => {
  const lower = rawTool.toLowerCase();
  for (const [k, cfg] of Object.entries(SUN_CONFIG)) {
    if (lower.includes(k)) return cfg;
  }
  const root = rawTool.split('/')[0].trim();
  return {
    key: root,
    label: root.toUpperCase(),
    color: '#ee6b25',
    short: root.substring(0, 7).toUpperCase(),
    filterQuery: root
  };
};

const ORDERED_SUN_KEYS = [
  'LASER CUTTING',
  '3D PRINTING',
  'WORKSHOP & CRAFT',
  'ELECTRONICS',
  'TEXTILE & SEWING',
  'CODE & GAME DEV'
];

export const buildDisciplineSunsGraph = (projects) => {
  const nodes = [];
  const links = [];
  const sunMap = new Map();

  // 1. Position Suns around perimeter
  const perimeter = 420;
  ORDERED_SUN_KEYS.forEach((label, idx) => {
    const angle = (idx / ORDERED_SUN_KEYS.length) * Math.PI * 2 - Math.PI / 2;
    let matchedCfg = { color: '#ee6b25', short: 'TOOL', filterQuery: label.toLowerCase() };
    for (const cfg of Object.values(SUN_CONFIG)) {
      if (cfg.label === label) {
        matchedCfg = cfg;
        break;
      }
    }

    const sunNode = {
      id: 'sun_' + label.replace(/\s+/g, '_').toLowerCase(),
      type: 'sun',
      label,
      short: matchedCfg.short,
      color: matchedCfg.color,
      filterQuery: matchedCfg.filterQuery,
      radius: 36,
      mass: 4.5,
      x: Math.cos(angle) * perimeter,
      y: Math.sin(angle) * perimeter,
      vx: 0,
      vy: 0,
      degree: 0,
      // Visual interpolation states
      alpha: 1.0,
      scale: 1.0,
      blur: 0.0
    };
    sunMap.set(label, sunNode);
    nodes.push(sunNode);
  });

  const siblingCount = new Map();

  // 2. Create Project Nodes with Tool-Order Weighting
  projects.forEach((proj) => {
    const rawTools = proj.tags?.tools || proj.tags?.software || [];
    const projectSuns = [];
    const seenSunLabels = new Set();

    rawTools.forEach((t) => {
      const cfg = getSunForTool(t);
      if (!seenSunLabels.has(cfg.label) && sunMap.has(cfg.label)) {
        seenSunLabels.add(cfg.label);
        projectSuns.push(sunMap.get(cfg.label));
      }
    });

    const primarySun = projectSuns[0] || null;
    const secondarySun = projectSuns[1] || null;

    let initX = 0;
    let initY = 0;

    if (primarySun && secondarySun) {
      const pairKey = [primarySun.id, secondarySun.id].sort().join('::');
      const sibIdx = siblingCount.get(pairKey) || 0;
      siblingCount.set(pairKey, sibIdx + 1);

      initX = primarySun.x * 0.65 + secondarySun.x * 0.35;
      initY = primarySun.y * 0.65 + secondarySun.y * 0.35;

      const dx = secondarySun.x - primarySun.x;
      const dy = secondarySun.y - primarySun.y;
      const len = Math.hypot(dx, dy) || 1;
      const offset = (sibIdx === 0 ? -1 : 1) * 55;
      initX += (-dy / len) * offset;
      initY += (dx / len) * offset;
    } else if (primarySun) {
      const key = primarySun.id;
      const sibIdx = siblingCount.get(key) || 0;
      siblingCount.set(key, sibIdx + 1);

      const dirX = -primarySun.x / Math.hypot(primarySun.x, primarySun.y);
      const dirY = -primarySun.y / Math.hypot(primarySun.x, primarySun.y);
      const perpX = -dirY;
      const perpY = dirX;
      initX = primarySun.x + dirX * 140 + perpX * ((sibIdx - 0.5) * 50);
      initY = primarySun.y + dirY * 140 + perpY * ((sibIdx - 0.5) * 50);
    }

    const projNode = {
      id: proj.id,
      type: 'project',
      label: proj.title,
      oneLiner: proj.one_liner,
      projectData: proj,
      radius: 40,
      mass: 1.0,
      cover: proj.cover,
      x: initX,
      y: initY,
      vx: 0,
      vy: 0,
      degree: (primarySun ? 1 : 0) + (secondarySun ? 1 : 0),
      // Visual interpolation states
      alpha: 1.0,
      scale: 1.0,
      blur: 0.0
    };
    nodes.push(projNode);

    if (primarySun) {
      links.push({
        key: projNode.id + '<->' + primarySun.id,
        source: projNode,
        target: primarySun,
        distance: 135,
        k: 0.045,
        color: primarySun.color,
        isPrimary: true,
        alpha: 0.35,
        width: 1.4
      });
      primarySun.degree++;
    }

    if (secondarySun) {
      links.push({
        key: projNode.id + '<->' + secondarySun.id,
        source: projNode,
        target: secondarySun,
        distance: 195,
        k: 0.016,
        color: secondarySun.color,
        isPrimary: false,
        alpha: 0.2,
        width: 0.9
      });
      secondarySun.degree++;
    }
  });

  // 3. Pre-Simulation Warmup (200 Ticks)
  for (let tick = 0; tick < 200; tick++) {
    for (let i = 0; i < nodes.length; i++) {
      const n1 = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const n2 = nodes[j];
        const dx = n2.x - n1.x;
        const dy = n2.y - n1.y;
        const distSq = dx * dx + dy * dy + 100;
        const dist = Math.sqrt(distSq);

        let repPower = 3000;
        if (n1.type === 'sun' && n2.type === 'sun') repPower = 14000;
        else if (n1.type === 'sun' || n2.type === 'sun') repPower = 4500;

        if (dist < 500) {
          const force = repPower / distSq;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          n1.vx -= fx / n1.mass;
          n1.vy -= fy / n1.mass;
          n2.vx += fx / n2.mass;
          n2.vy += fy / n2.mass;
        }

        const minDist = n1.radius + n2.radius + (n1.type === 'sun' || n2.type === 'sun' ? 32 : 20);
        if (dist < minDist) {
          const overlap = (minDist - dist) * 0.25;
          const ox = (dx / dist) * overlap;
          const oy = (dy / dist) * overlap;
          n1.x -= ox / n1.mass;
          n1.y -= oy / n1.mass;
          n2.x += ox / n2.mass;
          n2.y += oy / n2.mass;
        }
      }
    }

    for (let i = 0; i < links.length; i++) {
      const l = links[i];
      const dx = l.target.x - l.source.x;
      const dy = l.target.y - l.source.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const force = (dist - l.distance) * l.k;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      l.source.vx += fx / l.source.mass;
      l.source.vy += fy / l.source.mass;
      l.target.vx -= fx / l.target.mass;
      l.target.vy -= fy / l.target.mass;
    }

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.vx -= n.x * 0.0005;
      n.vy -= n.y * 0.0005;
      n.vx *= 0.88;
      n.vy *= 0.88;
      n.x += n.vx;
      n.y += n.vy;
    }
  }

  nodes.forEach((n) => {
    n.vx = 0;
    n.vy = 0;
  });

  return { nodes, links };
};

const ProjectCanvasGraph = ({
  projects,
  selectedProject,
  activeFilters,
  searchQuery,
  matchedProjectIds,
  onSelectProject,
  onToggleFilter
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
    zoom: 0.86,
    isDraggingCanvas: false,
    dragNode: null,
    hoverNode: null,
    lastPointerX: 0,
    lastPointerY: 0,
    dragStartPos: { x: 0, y: 0 },
    hasMovedSignificantly: false
  });

  useEffect(() => {
    const { nodes, links } = buildDisciplineSunsGraph(projects);
    simRef.current.nodes = nodes;
    simRef.current.links = links;

    projects.forEach((proj) => {
      if (proj.cover && !simRef.current.images.has(proj.cover)) {
        const img = new Image();
        img.src = process.env.PUBLIC_URL + '/' + proj.cover;
        img.onload = () => {
          simRef.current.images.set(proj.cover, img);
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
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const DAMPING = 0.88;
    const CENTER_GRAVITY = 0.0005;

    const renderLoop = () => {
      const sim = simRef.current;
      const nodes = sim.nodes;
      const links = sim.links;
      const canvasWidth = canvas.clientWidth;
      const canvasHeight = canvas.clientHeight;
      const hoverNode = sim.hoverNode;

      const hasFilters = (activeFilters && activeFilters.length > 0) || (searchQuery && searchQuery.trim().length > 0);

      // Highlight active neighborhood on hover
      const highlightIds = new Set();
      if (hoverNode) {
        highlightIds.add(hoverNode.id);
        links.forEach((l) => {
          if (l.source.id === hoverNode.id) highlightIds.add(l.target.id);
          if (l.target.id === hoverNode.id) highlightIds.add(l.source.id);
        });
      }

      // 1. Physics: Repulsion
      for (let i = 0; i < nodes.length; i++) {
        const n1 = nodes[i];
        if (n1.alpha < 0.05) continue; // Hidden nodes don't repulse

        for (let j = i + 1; j < nodes.length; j++) {
          const n2 = nodes[j];
          if (n2.alpha < 0.05) continue;

          const dx = n2.x - n1.x;
          const dy = n2.y - n1.y;
          const distSq = dx * dx + dy * dy + 100;
          const dist = Math.sqrt(distSq);

          let repPower = 3000;
          if (n1.type === 'sun' && n2.type === 'sun') repPower = 14000;
          else if (n1.type === 'sun' || n2.type === 'sun') repPower = 4500;

          if (dist < 500) {
            const force = (repPower / distSq) * n1.alpha * n2.alpha;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;

            if (n1 !== sim.dragNode) {
              const m1 = n1.mass || 1;
              n1.vx -= fx / m1;
              n1.vy -= fy / m1;
            }
            if (n2 !== sim.dragNode) {
              const m2 = n2.mass || 1;
              n2.vx += fx / m2;
              n2.vy += fy / m2;
            }
          }

          const minDist = n1.radius + n2.radius + (n1.type === 'sun' || n2.type === 'sun' ? 32 : 20);
          if (dist < minDist) {
            const overlap = (minDist - dist) * 0.25;
            const ox = (dx / dist) * overlap;
            const oy = (dy / dist) * overlap;
            if (n1 !== sim.dragNode) {
              const m1 = n1.mass || 1;
              n1.x -= ox / m1;
              n1.y -= oy / m1;
            }
            if (n2 !== sim.dragNode) {
              const m2 = n2.mass || 1;
              n2.x += ox / m2;
              n2.y += oy / m2;
            }
          }
        }
      }

      // 2. Physics: Springs
      for (let i = 0; i < links.length; i++) {
        const link = links[i];
        const s = link.source;
        const t = link.target;
        if (s.alpha < 0.05 || t.alpha < 0.05) continue;

        const dx = t.x - s.x;
        const dy = t.y - s.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const displacement = dist - link.distance;
        const force = displacement * link.k * Math.min(s.alpha, t.alpha);
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;

        if (s !== sim.dragNode) {
          const ms = s.mass || 1;
          s.vx += fx / ms;
          s.vy += fy / ms;
        }
        if (t !== sim.dragNode) {
          const mt = t.mass || 1;
          t.vx -= fx / mt;
          t.vy -= fy / mt;
        }
      }

      // 3. Integration & Center Tether
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (n !== sim.dragNode) {
          n.vx -= n.x * CENTER_GRAVITY;
          n.vy -= n.y * CENTER_GRAVITY;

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

      // 4. Update Smooth Visual Transitions (Lerp Alpha, Scale & Depth-of-Field Blur)
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const isHovered = hoverNode && hoverNode.id === n.id;
        const isConnected = highlightIds.has(n.id);

        let isMatch = true;
        if (hasFilters) {
          if (n.type === 'project') {
            isMatch = matchedProjectIds && matchedProjectIds.has(n.id);
          } else if (n.type === 'sun') {
            isMatch = (activeFilters && activeFilters.some((f) => n.filterQuery.toLowerCase().includes(f.toLowerCase()))) ||
                      (links.some((l) => l.target.id === n.id && matchedProjectIds.has(l.source.id)));
          }
        }

        let targetAlpha = 1.0;
        let targetScale = 1.0;
        let targetBlur = 0.0;

        if (hasFilters && !isMatch) {
          // Hide filtered ones smoothly!
          targetAlpha = 0.0;
          targetScale = 0.7;
          targetBlur = 6.0;
        } else if (hoverNode) {
          if (isHovered) {
            targetAlpha = 1.0;
            targetScale = n.type === 'sun' ? 1.15 : 1.12;
            targetBlur = 0.0;
          } else if (isConnected) {
            targetAlpha = 1.0;
            targetScale = 1.04;
            targetBlur = 0.0;
          } else {
            // Inactive (not hovered / not connected) -> Smoothly blur and dim!
            targetAlpha = 0.20;
            targetScale = 0.94;
            targetBlur = 3.5;
          }
        } else {
          // Normal idle state
          targetAlpha = 1.0;
          targetScale = 1.0;
          targetBlur = 0.0;
        }

        // Smooth Exponential Lerp (~120ms transition at 60fps)
        const LERP_FACTOR = 0.14;
        n.alpha += (targetAlpha - n.alpha) * LERP_FACTOR;
        n.scale += (targetScale - n.scale) * LERP_FACTOR;
        n.blur += (targetBlur - n.blur) * LERP_FACTOR;
      }

      // Update Smooth Link Transitions
      for (let i = 0; i < links.length; i++) {
        const l = links[i];
        const s = l.source;
        const t = l.target;
        const isHoverConnected = hoverNode && (s.id === hoverNode.id || t.id === hoverNode.id);
        const sMatch = !hasFilters || (matchedProjectIds && matchedProjectIds.has(s.id));

        let targetAlpha = l.isPrimary ? 0.35 : 0.20;
        let targetWidth = l.isPrimary ? 1.4 : 0.9;

        if (hasFilters && !sMatch) {
          targetAlpha = 0.0;
          targetWidth = 0.5;
        } else if (hoverNode) {
          if (isHoverConnected) {
            targetAlpha = 1.0;
            targetWidth = l.isPrimary ? 2.8 : 2.0;
          } else {
            targetAlpha = 0.02;
            targetWidth = 0.5;
          }
        }

        const LERP_FACTOR = 0.14;
        l.alpha += (targetAlpha - l.alpha) * LERP_FACTOR;
        l.width += (targetWidth - l.width) * LERP_FACTOR;
      }

      // 5. Render Frame
      ctx.save();
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      ctx.translate(canvasWidth / 2 + sim.panX, canvasHeight / 2 + sim.panY);
      ctx.scale(sim.zoom, sim.zoom);

      // 5a. Draw Elastic Tool Beams
      for (let i = 0; i < links.length; i++) {
        const link = links[i];
        if (link.alpha < 0.01) continue;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, link.alpha));
        ctx.strokeStyle = link.color || '#ee6b25';
        ctx.lineWidth = link.width;

        ctx.beginPath();
        ctx.moveTo(link.source.x, link.source.y);
        ctx.lineTo(link.target.x, link.target.y);
        ctx.stroke();
        ctx.restore();
      }

      // 5b. Draw Nodes: Suns & Projects with Depth-of-Field Blur
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (n.alpha < 0.01) continue; // Completely hidden

        const isHovered = hoverNode && hoverNode.id === n.id;
        const radius = n.radius * n.scale;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, n.alpha));

        // Depth of Field Blur on Inactive Nodes
        if (n.blur > 0.3) {
          ctx.filter = 'blur(' + n.blur.toFixed(1) + 'px)';
        } else {
          ctx.filter = 'none';
        }

        if (n.type === 'sun') {
          // --- DISCIPLINE SUN NODE ---
          // Outer glowing corona
          ctx.beginPath();
          ctx.arc(n.x, n.y, radius + 10, 0, Math.PI * 2);
          ctx.fillStyle = n.color + '18';
          ctx.fill();

          // Sun Core
          ctx.beginPath();
          ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = '#080808';
          ctx.fill();

          ctx.strokeStyle = isHovered ? '#ffffff' : n.color;
          ctx.lineWidth = isHovered ? 2.8 : 2.0;
          ctx.stroke();

          // Discipline Glyph
          ctx.font = '700 10px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = isHovered ? '#ffffff' : n.color;
          ctx.fillText(n.short, n.x, n.y);

          // Sun Label Pill Underneath
          ctx.font = '600 11px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';

          const labelText = '[ ' + n.label + ' ]';
          const textMetrics = ctx.measureText(labelText);
          const pillW = textMetrics.width + 14;
          const pillH = 18;
          const pillX = n.x - pillW / 2;
          const pillY = n.y + radius + 7;

          ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
          ctx.beginPath();
          ctx.roundRect(pillX, pillY, pillW, pillH, 3);
          ctx.fill();

          ctx.strokeStyle = isHovered ? n.color : 'rgba(255, 255, 255, 0.2)';
          ctx.lineWidth = 0.8;
          ctx.stroke();

          ctx.fillStyle = isHovered ? '#ffffff' : 'rgba(232, 234, 237, 0.9)';
          ctx.fillText(labelText, n.x, pillY + 3);

        } else {
          // --- PROJECT PLANET NODE ---
          const isSelected = selectedProject && selectedProject.id === n.id;

          // Circular Cover Image Mask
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

          // Border Ring
          ctx.beginPath();
          ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
          if (isSelected) {
            ctx.strokeStyle = '#ee6b25';
            ctx.lineWidth = 3.2;
          } else if (isHovered) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.4;
          } else {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
            ctx.lineWidth = 1.4;
          }
          ctx.stroke();

          // Project Title Pill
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
        }

        ctx.restore();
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
      if (n.alpha < 0.2) continue; // Skip hidden/faded nodes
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
        if (n.alpha < 0.2) continue; // Cannot hover hidden nodes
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
      if (sim.dragNode.type === 'project' && onSelectProject) {
        onSelectProject(sim.dragNode.projectData);
      } else if (sim.dragNode.type === 'sun' && onToggleFilter) {
        onToggleFilter(sim.dragNode.filterQuery);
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
    simRef.current.zoom = 0.86;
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
          <span>CLICK SUN TO FILTER // CLICK PROJECT FOR DETAILS</span>
        </div>
      </div>
    </div>
  );
};

export default ProjectCanvasGraph;
