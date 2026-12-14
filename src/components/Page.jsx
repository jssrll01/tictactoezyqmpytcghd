import { useEffect, useState } from 'react'

export default function Page({ title, children }) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => setReady(true), 250)
    return () => clearTimeout(id)
  }, [])

  return (
    <main className="page">
      <h1>{title}</h1>
      {ready ? (
        <div className="stack">{children}</div>
      ) : (
        <div className="stack" aria-busy="true">
          <div className="skeleton sk" />
          <div className="skeleton sk" />
          <div className="skeleton sk" />
        </div>
      )}
    </main>
  )
}
