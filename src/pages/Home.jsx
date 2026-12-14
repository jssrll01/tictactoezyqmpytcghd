import Page from '../components/Page.jsx'

export default function Home({ go }) {
  return (
    <Page title="XO">
      <div className="card stack">
        <img src="/icons/favicon.svg" alt="" width="96" height="96" />
        <p className="muted">A clean, sharp game of Tic-Tac-Toe.</p>
        <button className="btn" onClick={() => go('play')}>Play</button>
      </div>
    </Page>
  )
}
