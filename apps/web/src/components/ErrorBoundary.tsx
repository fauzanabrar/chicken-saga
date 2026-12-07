import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
}

/**
 * Top-level fallback so an unexpected UI exception never leaves a blank screen.
 */
export class ErrorBoundary extends Component<Props, State> {
  override state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('UI error boundary caught:', error, info);
  }

  private handleRecover = () => {
    this.setState({ hasError: false });
    if (this.props.onReset) {
      this.props.onReset();
    } else if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  override render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="gamebox gate" role="alert">
        <div className="gamebox__scroll coop-parchment gate__body">
          <p className="gate__title">⚠️ Terjadi Gangguan Tampilan</p>
          <p className="hint">
            Ada kesalahan tak terduga saat memuat layar. Coba kembali ke menu atau muat ulang halaman.
          </p>
          <button type="button" className="cta" onClick={this.handleRecover}>
            Kembali ke Menu
          </button>
        </div>
      </div>
    );
  }
}
