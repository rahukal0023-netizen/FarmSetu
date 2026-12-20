import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { getUiStrings, readStoredLanguage } from '../i18n';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || '',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('FarmSetu ErrorBoundary caught:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      const s = getUiStrings(readStoredLanguage());
      let friendly = this.state.errorMessage || s.errors.analysisFailed;
      try {
        const parsed = JSON.parse(this.state.errorMessage) as { error?: string; operationType?: string };
        if (parsed?.error) {
          friendly = `${s.errors.dbIssuePrefix} (${parsed.operationType || 'operation'}): ${parsed.error}`;
        }
      } catch {
        // Keep raw message
      }

      return (
        <div className="min-h-[320px] flex items-center justify-center p-6 bg-[#FAF9F5]">
          <div className="max-w-lg w-full bg-white border border-stone-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3 text-amber-800">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h2 className="text-lg font-semibold">{s.common.errorTitle}</h2>
            </div>
            <p className="text-sm text-stone-600 leading-relaxed break-words">{friendly}</p>
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#166534] text-white text-sm font-medium hover:bg-[#14532D] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {s.common.errorRetryBtn}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
