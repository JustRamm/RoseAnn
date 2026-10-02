import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null, copied: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Critical Structural Disruption caught by Boundary:', error, errorInfo);
    this.setState({ errorInfo });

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

  handleCopy = () => {
    const { error, errorInfo } = this.state;
    const text = [
      `ERROR: ${error?.toString() || 'Unknown error'}`,
      '',
      `PAGE: ${window.location.href}`,
      `TIME: ${new Date().toISOString()}`,
      `USER AGENT: ${navigator.userAgent}`,
      '',
      'STACK TRACE:',
      error?.stack || 'No stack available',
      '',
      'COMPONENT STACK:',
      errorInfo?.componentStack || 'No component stack available',
    ].join('\n');

    navigator.clipboard.writeText(text).then(() => {
      this.setState({ copied: true });
      setTimeout(() => this.setState({ copied: false }), 2500);
    }).catch(() => {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      this.setState({ copied: true });
      setTimeout(() => this.setState({ copied: false }), 2500);
    });
  };

  render() {
    if (this.state.hasError) {
      const { error, errorInfo, copied } = this.state;
      const isChunkError = error?.toString()?.includes('Failed to fetch dynamically imported module');

      return (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          minHeight: '100vh', background: '#faf9f6', color: '#1a1a1a',
          padding: '2rem', fontFamily: 'Georgia, serif'
        }}>
          <div style={{
            maxWidth: '680px', width: '100%', border: '1px solid rgba(140,98,57,0.2)',
            padding: '3rem', background: '#fff', boxShadow: '0 15px 45px rgba(0,0,0,0.05)'
          }}>
            <div style={{ fontSize: '0.65rem', letterSpacing: '0.2em', color: '#8c6239', fontWeight: 700, marginBottom: '1.2rem' }}>
              SYSTEM ERROR // ROSEANN ATELIER
            </div>

            <h1 style={{ fontWeight: 400, fontSize: '2rem', margin: '0 0 0.75rem 0' }}>
              {isChunkError ? 'Update Detected' : 'Unexpected Error'}
            </h1>

            <p style={{ fontSize: '0.85rem', color: '#666', lineHeight: 1.7, marginBottom: '1.5rem' }}>
              {isChunkError
                ? 'A new version of the site was deployed. Refreshing to load the latest version...'
                : 'An unexpected error occurred. Copy the error details below and share them for quick resolution.'}
            </p>

            {/* Error Summary */}
            <div style={{ background: '#fff5f5', border: '1px solid rgba(198,40,40,0.15)', padding: '1rem 1.25rem', marginBottom: '1rem', borderRadius: '2px' }}>
              <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.1em', color: '#c62828', marginBottom: '0.5rem' }}>ERROR MESSAGE</div>
              <code style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#c62828', wordBreak: 'break-all', whiteSpace: 'pre-wrap', display: 'block' }}>
                {error?.toString() || 'Unknown error'}
              </code>
            </div>

            {/* Stack Trace */}
            {error?.stack && (
              <div style={{ background: '#f8f8f6', border: '1px solid rgba(0,0,0,0.06)', padding: '1rem 1.25rem', marginBottom: '1rem', borderRadius: '2px', maxHeight: '180px', overflowY: 'auto' }}>
                <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.1em', color: '#555', marginBottom: '0.5rem' }}>STACK TRACE</div>
                <code style={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#444', wordBreak: 'break-all', whiteSpace: 'pre-wrap', display: 'block' }}>
                  {error.stack}
                </code>
              </div>
            )}

            {/* Component Stack */}
            {errorInfo?.componentStack && (
              <div style={{ background: '#f8f8f6', border: '1px solid rgba(0,0,0,0.06)', padding: '1rem 1.25rem', marginBottom: '1.5rem', borderRadius: '2px', maxHeight: '140px', overflowY: 'auto' }}>
                <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.1em', color: '#555', marginBottom: '0.5rem' }}>COMPONENT STACK</div>
                <code style={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#444', wordBreak: 'break-all', whiteSpace: 'pre-wrap', display: 'block' }}>
                  {errorInfo.componentStack}
                </code>
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button
                onClick={this.handleCopy}
                style={{
                  background: copied ? '#2e7d32' : '#1a1a1a', color: '#fff', border: 'none',
                  padding: '0.85rem 1.75rem', fontSize: '0.75rem', fontWeight: 700,
                  cursor: 'pointer', letterSpacing: '0.08em', fontFamily: 'Georgia, serif',
                  transition: 'background 0.2s ease', minWidth: '160px'
                }}
              >
                {copied ? 'COPIED!' : 'COPY ERROR DETAILS'}
              </button>

              <button
                onClick={() => window.location.reload()}
                style={{
                  background: 'transparent', color: '#1a1a1a',
                  border: '1px solid rgba(0,0,0,0.2)',
                  padding: '0.85rem 1.75rem', fontSize: '0.75rem', fontWeight: 700,
                  cursor: 'pointer', letterSpacing: '0.08em', fontFamily: 'Georgia, serif',
                  transition: 'all 0.2s ease'
                }}
              >
                RELOAD PAGE
              </button>

              <button
                onClick={() => { window.location.href = '/'; }}
                style={{
                  background: 'transparent', color: '#8c6239',
                  border: '1px solid rgba(140,98,57,0.3)',
                  padding: '0.85rem 1.75rem', fontSize: '0.75rem', fontWeight: 700,
                  cursor: 'pointer', letterSpacing: '0.08em', fontFamily: 'Georgia, serif',
                  transition: 'all 0.2s ease'
                }}
              >
                RETURN TO HOME
              </button>
            </div>

            <div style={{ marginTop: '1.75rem', fontSize: '0.72rem', color: '#aaa', borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '1rem' }}>
              {window.location.href} &nbsp;·&nbsp; {new Date().toLocaleString()}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
