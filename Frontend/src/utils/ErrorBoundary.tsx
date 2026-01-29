import type { ReactNode, ErrorInfo } from 'react';
import { Component } from 'react';
import logger from './logger';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Loguear error no capturado
    logger.error('Uncaught React Error', {
      componentStack: errorInfo.componentStack,
      errorBoundary: true,
    }, error);

    // En desarrollo, mostrar error
    if (import.meta.env.DEV) {
      console.error('Error caught by boundary:', error, errorInfo);
    }
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '20px',
          textAlign: 'center',
          backgroundColor: '#f8d7da',
          border: '1px solid #f5c6cb',
          borderRadius: '4px',
          color: '#721c24'
        }}>
          <h2>Algo salió mal</h2>
          <p>Se ha registrado un error. Por favor, recarga la página.</p>
          {import.meta.env.DEV && (
            <pre style={{ textAlign: 'left', overflow: 'auto' }}>
              {this.state.error?.toString()}
            </pre>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
