import { Component, type ReactNode } from 'react'

/** A page that throws shows a way back instead of blanking the whole site. */
export class ErrorBoundary extends Component<{ children: ReactNode; resetKey: string }, { error: Error | null; key: string }> {
  state = { error: null as Error | null, key: this.props.resetKey }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  // navigating elsewhere clears the error
  static getDerivedStateFromProps(props: { resetKey: string }, state: { key: string }) {
    return props.resetKey !== state.key ? { error: null, key: props.resetKey } : null
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="empty" role="alert">
        <h2>Something went wrong on this page</h2>
        <p>{this.state.error.message}</p>
        <div className="empty-chips">
          <button type="button" className="btn" onClick={() => location.reload()}>
            Reload
          </button>
          <a className="btn ghost" href="#/">
            Go home
          </a>
        </div>
      </div>
    )
  }
}
