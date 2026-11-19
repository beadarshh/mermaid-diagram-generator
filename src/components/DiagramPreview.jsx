import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
  startOnLoad: false,
  theme: 'neutral',
  securityLevel: 'loose',
  fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif',
  flowchart: { useMaxWidth: true, htmlLabels: false, curve: 'basis' }
});

// ── Icons ─────────────────────────────────────────────────────
const DownloadSvgIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);

const ImgIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
    <polyline points="21 15 16 10 5 21"/>
  </svg>
);

const detectType = (def) => {
  if (/^sequenceDiagram/i.test(def)) return 'sequence';
  if (/^graph\s|^flowchart\s/i.test(def)) return 'flowchart / dfd';
  if (/^classDiagram/i.test(def)) return 'class';
  if (/^erDiagram/i.test(def)) return 'er';
  if (/^gantt/i.test(def)) return 'gantt';
  return 'diagram';
};

// ── Single Diagram Card ────────────────────────────────────────
const DiagramCard = ({ id, definition, onDownload }) => {
  const containerRef = useRef(null);
  const type = detectType(definition);
  const [menu, setMenu] = useState(null);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('click', close);
    window.addEventListener('scroll', close, true);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [menu]);

  useEffect(() => {
    // Generate a unique ID for this specific render to avoid Mermaid ID conflicts
    // when the definition changes and we need to re-render.
    const renderId = `mermaid-${id}-${Math.random().toString(36).substr(2, 9)}`;
    
    const render = async () => {
      if (!containerRef.current || !definition) return;
      try {
        containerRef.current.innerHTML = '';
        const { svg } = await mermaid.render(renderId, definition);
        containerRef.current.innerHTML = svg;
        const svgEl = containerRef.current.querySelector('svg');
        if (svgEl) { svgEl.style.maxWidth = '100%'; svgEl.style.height = 'auto'; }
      } catch (err) {
        console.error('Mermaid render error:', err);
        containerRef.current.innerHTML =
          `<div class="error-card">Syntax error — check your Mermaid definition.</div>`;
      }
    };
    render();
  }, [definition, id]);

  const handleExport = (format) => {
    const svgEl = containerRef.current?.querySelector('svg');
    if (!svgEl) return;
    onDownload(svgEl, format, `diagram-${id + 1}`);
  };

  return (
    <div
      className="diagram-card anim-fade-in"
      onContextMenu={(e) => {
        e.preventDefault();
        setMenu({ x: e.clientX, y: e.clientY });
      }}
    >
      {menu && (
        <div
          role="menu"
          style={{
            position: 'fixed', top: menu.y, left: menu.x, zIndex: 1000,
            background: '#fff', border: '1px solid #ddd', borderRadius: 8,
            boxShadow: '0 8px 24px rgba(0,0,0,.18)', padding: 6,
            display: 'flex', flexDirection: 'column', gap: 4, minWidth: 160,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button className="btn-download" role="menuitem" onClick={() => { handleExport('svg'); setMenu(null); }}>
            <DownloadSvgIcon /> Download SVG
          </button>
          <button className="btn-download" role="menuitem" onClick={() => { handleExport('png'); setMenu(null); }}>
            <ImgIcon /> Download PNG
          </button>
        </div>
      )}

      {/* Type badge */}
      <div className="diagram-card__type-badge">
        {type}
      </div>

      {/* Hover controls */}
      <div className="diagram-controls">
        <button className="btn-download" onClick={() => handleExport('svg')} title="Download SVG">
          <DownloadSvgIcon /> SVG
        </button>
        <button className="btn-download" onClick={() => handleExport('png')} title="Download PNG (3× hi-res)">
          <ImgIcon /> PNG
        </button>
      </div>

      {/* Rendered SVG */}
      <div className="diagram-card__svg-wrap" ref={containerRef} />
    </div>
  );
};

// ── Preview Panel ──────────────────────────────────────────────
const DiagramPreview = ({ content }) => {

  const extractBlocks = (text) => {
    const re = /```mermaid\s+([\s\S]*?)```/g;
    const blocks = [];
    let m;
    while ((m = re.exec(text)) !== null) blocks.push(m[1].trim());
    return blocks;
  };

  const diagrams = extractBlocks(content);

  // ── Download handler ─────────────────────────────────────────
  const downloadFile = (svgElement, format, fileName) => {
    try {
      if (!svgElement.getAttribute('xmlns'))
        svgElement.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

      // Measure from live DOM element
      let width, height;
      const vb = svgElement.viewBox.baseVal;
      if (vb && vb.width > 0) {
        width = vb.width; height = vb.height;
      } else {
        const r = svgElement.getBoundingClientRect();
        width = r.width; height = r.height;
      }
      if (!width || !height) {
        const bb = svgElement.getBBox();
        width = bb.width; height = bb.height;
      }

      // Clone and stamp dimensions
      const clone = svgElement.cloneNode(true);
      clone.setAttribute('width', width);
      clone.setAttribute('height', height);
      const svgData = new XMLSerializer().serializeToString(clone);

      if (format === 'svg') {
        const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `${fileName}.svg`;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(url);

      } else if (format === 'png') {
        const scale = 3;
        const pad = 24;
        const canvas = document.createElement('canvas');
        canvas.width  = (width  + pad * 2) * scale;
        canvas.height = (height + pad * 2) * scale;
        const ctx = canvas.getContext('2d');

        const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const img = new Image();
          img.onload = () => {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.save();
            ctx.scale(scale, scale);
            ctx.drawImage(img, pad, pad, width, height);
            ctx.restore();
            const pngUrl = canvas.toDataURL('image/png', 1.0);
            const a = document.createElement('a');
            a.href = pngUrl; a.download = `${fileName}.png`;
            document.body.appendChild(a); a.click(); document.body.removeChild(a);
          };
          img.onerror = () => console.error('Failed to rasterise SVG for PNG export.');
          img.src = reader.result; // base64 — no cross-origin taint
        };
        reader.readAsDataURL(blob);
      }
    } catch (err) {
      console.error('Export error:', err);
    }
  };

  if (diagrams.length === 0) {
    return (
      <div className="preview-scroll">
        <div className="empty-state">
          <div className="empty-state__icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>
            </svg>
          </div>
          <p className="empty-state__title">No diagrams yet</p>
          <p className="empty-state__sub">
            Add a Mermaid code block to your Markdown and it will appear here instantly.
          </p>
          <span className="empty-state__hint">```mermaid … ```</span>
        </div>
      </div>
    );
  }

  return (
    <div className="preview-scroll">
      {diagrams.map((def, idx) => (
        <DiagramCard
          key={idx}
          id={idx}
          definition={def}
          onDownload={downloadFile}
        />
      ))}
    </div>
  );
};

export default DiagramPreview;
