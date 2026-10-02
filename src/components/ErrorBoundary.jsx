import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Critical Structural Disruption caught by Boundary:", error, errorInfo);
    
    // Auto-heal chunk loading / stale deploy errors
    const errorStr = error?.toString() || '';
    if (
      errorStr.includes('Failed to fetch dynamically imported module') ||
      errorStr.includes('Expected a JavaScript-or-Wasm module script') ||
      errorStr.includes('Importing a module script failed') ||
      errorStr.includes('Loading chunk')
    ) {
      const reloadKey = 'roseann_chunk_reload_' + window.location.pathname;
      if (!sessionStorage.getItem(reloadKey)) {
        sessionStorage.setItem(reloadKey, 'true');
        console.warn('New deployment detected with stale bundle. Self-healing by reloading...');
        window.location.reload();
      }
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary-fallback animate-fade">
          <div className="error-fallback-container">
            <div className="error-overline">CRITICAL DISRUPTION // SYSTEM ERROR</div>
            <h1 className="error-title">Structural Compromise</h1>
            <p className="error-description">
              Our engineering systems detected an unexpected rendering exception. The architectural blueprints could not be completed.
            </p>
            <div className="error-details">
              <code>{this.state.error?.toString() || 'Unknown structural fault.'}</code>
            </div>
            <button className="btn-error-reset" onClick={() => window.location.href = '/'}>
              RETURN TO HOME ARCHIVE
            </button>
          </div>
          <style>{`
            .error-boundary-fallback {
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              background-color: #ffffff;
              color: #1a1a1a;
              padding: 2rem;
              font-family: var(--font-sans);
            }
            .error-fallback-container {
              max-width: 600px;
              width: 100%;
              text-align: center;
              border: 1px solid rgba(140, 98, 57, 0.2);
              padding: 3.5rem 3rem;
              background-color: #faf9f6;
              box-shadow: 0 15px 45px rgba(0,0,0,0.03);
            }
            .error-overline {
              font-size: 0.7rem;
              letter-spacing: 0.2em;
              color: #8c6239;
              font-weight: 600;
              margin-bottom: 1.5rem;
            }
            .error-title {
              font-family: var(--font-serif);
              font-size: 2.8rem;
              font-weight: 400;
              margin: 0 0 1rem 0;
            }
            .error-description {
              font-size: 0.85rem;
              color: #555;
              line-height: 1.7;
              margin-bottom: 2rem;
            }
            .error-details {
              background: #ffffff;
              border: 1px solid rgba(0,0,0,0.05);
              padding: 1rem 1.25rem;
              text-align: left;
              margin-bottom: 2rem;
              overflow-x: auto;
              max-height: 150px;
            }
            .error-details code {
              font-family: monospace;
              font-size: 0.75rem;
              color: #c62828;
              word-break: break-all;
              white-space: pre-wrap;
            }
            .btn-error-reset {
              background-color: #1a1a1a;
              color: #ffffff;
              border: none;
              padding: 1rem 2rem;
              font-size: 0.85rem;
              font-weight: 600;
              cursor: pointer;
              transition: all 0.2s ease;
              letter-spacing: 0.05em;
              text-transform: uppercase;
              font-family: var(--font-serif);
            }
            .btn-error-reset:hover {
              background-color: #8c6239;
            }
          `}</style>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
