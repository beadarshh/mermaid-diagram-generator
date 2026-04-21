import React, { useState, useRef } from 'react';
import DiagramPreview from './components/DiagramPreview';

const DEFAULT_CONTENT = `# System Architecture

Welcome to DiagramGen! Edit the markdown on the left to see your diagrams update in real-time.

## E-Commerce Workflow
\`\`\`mermaid
flowchart TD
    Customer([Customer]) -->|Browses items| Frontend(Web Frontend)
    Frontend -->|Queries products| API[REST API]
    API -->|Reads cache| Redis[(Redis Cache)]
    API -->|Reads/Writes| DB[(PostgreSQL DB)]
    Frontend -->|Adds to cart| Cart[Cart Service]
    Cart -->|Processes Payment| Payment((Payment Gateway))
    Payment -->|Webhook| Order[Order Service]
    Order -.->|Dispatches| Shipping[Shipping Service]
    
    style Frontend fill:#f9f,stroke:#333,stroke-width:2px
    style Payment fill:#bbf,stroke:#f66,stroke-width:2px
\`\`\`

## System Login Sequence
\`\`\`mermaid
sequenceDiagram
    actor User
    participant Client
    participant Auth as Auth Server
    
    User->>Client: Enters Credentials
    Client->>Auth: POST /login
    activate Auth
    alt Valid Credentials
        Auth-->>Client: Returns JWT
        Client-->>User: Redirects to Dashboard
    else Invalid Credentials
        Auth-->>Client: 401 Unauthorized
        Client-->>User: Shows Error
    end
    deactivate Auth
\`\`\`
`;

const DiagramIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="3" width="6" height="6" rx="1" />
    <rect x="14" y="3" width="6" height="6" rx="1" />
    <rect x="9" y="15" width="6" height="6" rx="1" />
    <path d="M7 9v2a2 2 0 0 0 2 2h3" />
    <path d="M17 9v2a2 2 0 0 1-2 2h-3" />
  </svg>
);

const UploadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const TrashIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

function App() {
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const fileInputRef = useRef(null);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setContent(ev.target.result);
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => setContent(DEFAULT_CONTENT);

  // Count mermaid blocks
  const diagramCount = (content.match(/```mermaid/g) || []).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>

      {/* ── Header ── */}
      <header className="pg-header">
        <a href="/" className="pg-header__logo">
          <div className="pg-header__logo-icon">
            <DiagramIcon />
          </div>
          <span className="pg-header__logo-text">DiagramGen</span>
        </a>

        <div className="pg-header__actions">
          <span style={{ fontSize: 13, color: 'var(--sema-text-secondary)' }}>
            {diagramCount} diagram{diagramCount !== 1 ? 's' : ''} detected
          </span>

          <button className="btn-secondary" onClick={() => fileInputRef.current?.click()}>
            <UploadIcon />
            Upload .md
          </button>
          <input
            type="file"
            ref={fileInputRef}
            className="file-input-hidden"
            accept=".md,.txt,.markdown"
            onChange={handleFileUpload}
          />

          <button className="btn-circle" title="Clear editor" onClick={handleReset}>
            <TrashIcon />
          </button>
        </div>
      </header>

      {/* ── Split Editor / Preview ── */}
      <main className="pg-main">

        {/* Left Pane — Editor */}
        <div className="pg-pane pg-pane--left">
          <div className="pane-bar">
            <span className="pane-bar__label">
              <EditIcon />
              Markdown Editor
            </span>
            <span className="pane-bar__badge">UTF-8</span>
          </div>
          <textarea
            className="editor-textarea"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={`Paste your Markdown here...\n\n\`\`\`mermaid\ngraph TD\n  A[Start] --> B[Process]\n\`\`\``}
            spellCheck={false}
          />
        </div>

        {/* Right Pane — Preview */}
        <div className="pg-pane pg-pane--right">
          <div className="pane-bar">
            <span className="pane-bar__label">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="3" /><line x1="12" y1="2" x2="12" y2="5" /><line x1="12" y1="19" x2="12" y2="22" />
              </svg>
              Live Preview
            </span>
            <span className="pane-bar__badge">AUTO-RENDER ON</span>
          </div>
          <DiagramPreview content={content} />
        </div>

      </main>

      {/* ── Footer ── */}
      <footer className="pg-footer">
        <span>DiagramGen · Mermaid-powered · Supports DFD, Sequence, Flowchart</span>
        <span>Click the SVG or PNG button to download</span>
      </footer>
    </div>
  );
}

export default App;
