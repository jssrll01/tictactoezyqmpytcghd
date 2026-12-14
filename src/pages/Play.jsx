import { useEffect, useState } from 'react'
import Page from '../components/Page.jsx'
import SetupForm from '../components/SetupForm.jsx'
import Match from '../components/Match.jsx'
import { isValidGame, newGame } from '../game/engine.js'
import { load, save } from '../lib/storage.js'

export default function Play() {
  const [game, setGame] = useState(() => {
    const saved = load('game', null)
    return isValidGame(saved) ? saved : null
  })
  const [resumed, setResumed] = useState(() => game !== null)

  useEffect(() => { save('game', game) }, [game])

  return (
    <Page title="Play">
      {game ? (
        <Match game={game} setGame={setGame} startPaused={resumed} quit={() => setGame(null)} />
      ) : (
        <SetupForm onStart={(setup) => { setResumed(false); setGame(newGame(setup)) }} />
      )}
    </Page>
  )
}
