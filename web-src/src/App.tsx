import { useState } from 'react'
import type { FormEvent } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { getGreeting, hasBackend, logHello } from './eel.ts'

function App() {
  const [count, setCount] = useState(0)
  const [backendAvailable] = useState(hasBackend)
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)

  async function runDemo(action: () => Promise<string>) {
    setPending(true)
    setMessage('Waiting for Python…')
    try {
      setMessage(await action())
    } catch {
      setMessage('Could not get a response from Python. Try again or restart the desktop app.')
    } finally {
      setPending(false)
    }
  }

  async function submitGreeting(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      setMessage('Enter a name to get a greeting.')
      return
    }
    await runDemo(() => getGreeting(trimmedName))
  }

  return (
    <>
      <div>
        <a href="https://vitejs.dev" target="_blank" rel="noopener noreferrer">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank" rel="noopener noreferrer">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <button disabled={!backendAvailable || pending} onClick={() => runDemo(async () => {
          await logHello()
          return 'Python logged the hello message.'
        })}>Click me</button>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>
      <section aria-labelledby="python-demo">
        <h2 id="python-demo">Python bridge demo</h2>
        {!backendAvailable && (
          <p>Open the desktop app to try the Python demo. The counter also works in browser preview.</p>
        )}
        <form className="greeting-form" onSubmit={submitGreeting}>
          <label htmlFor="name">Name</label>
          <input
            id="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={80}
            disabled={!backendAvailable || pending}
          />
          <button disabled={!backendAvailable || pending}>Get greeting</button>
        </form>
        <p className="greeting-status" role="status">{message}</p>
      </section>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  )
}

export default App
