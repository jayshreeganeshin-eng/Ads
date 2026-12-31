import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Unexpected rendering error.'
    };
  }

  componentDidCatch(error, info) {
    console.error('UI ErrorBoundary caught:', error, info?.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="section">
          <div className="container" style={{ maxWidth: '600px' }}>
            <div className="card" role="alert">
              <div className="section-kicker">Recovery Mode</div>
              <h2>Something went wrong displaying this page.</h2>
              <p>{this.state.message || 'Please reload or return to the Ads homepage.'}</p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    this.setState({ hasError: false, message: '' });
                    window.location.reload();
                  }}
                >
                  Reload Page
                </button>
                <a href="/" className="btn">Go to Ads</a>
              </div>
            </div>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}
