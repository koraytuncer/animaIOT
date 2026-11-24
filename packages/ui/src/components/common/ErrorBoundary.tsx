import { Component, type ErrorInfo, type ReactNode } from 'react';
import { TriangleAlert } from 'lucide-react';
import { Button } from '../button';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../empty';

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Kullanıcıya gösterilecek metinler — çağıran uygulama kendi i18n'inden verir. */
  title: string;
  description: string;
  retryLabel: string;
  /** Değiştiğinde hata durumu sıfırlanır (ör. route pathname). */
  resetKey?: string;
  onError?: (error: Error, info: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Render hatasını yakalayıp tüm uygulamanın beyaz ekrana düşmesini önler.
 * Layout içinde `<Outlet />` çevresinde ve kökte yedek olarak kullanılır.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    this.props.onError?.(error, info);
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    // Kullanıcı başka sayfaya geçtiyse hatayı temizle.
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;

    return (
      <Empty role="alert" className="min-h-64 flex-1">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <TriangleAlert className="text-destructive" />
          </EmptyMedia>
          <EmptyTitle>{this.props.title}</EmptyTitle>
          <EmptyDescription>{this.props.description}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" onClick={this.handleRetry}>
            {this.props.retryLabel}
          </Button>
        </EmptyContent>
      </Empty>
    );
  }
}
