import { Component, type ReactNode } from 'react'

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="mx-auto max-w-lg p-8 text-center">
        <h1 className="font-display text-2xl font-semibold">Something went wrong on this page</h1>
        <p className="mt-2 text-muted">Your saved progress is safe. Go back to the dashboard and try again.</p>
        <pre className="mt-4 overflow-x-auto rounded-md bg-sunken p-3 text-left text-xs">{this.state.error.message}</pre>
        <button className="btn-primary mt-4" onClick={() => { this.setState({ error: null }); location.hash = 'dashboard' }}>Back to dashboard</button>
      </div>
    )
  }
}
