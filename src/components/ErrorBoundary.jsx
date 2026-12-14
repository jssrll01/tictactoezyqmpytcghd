import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="screen">
        <h1>Something went wrong</h1>
        <p className="muted">Your saved data is safe.</p>
        <button className="btn" onClick={() => window.location.reload()}>Reload</button>
      </main>
    )
  }
}
