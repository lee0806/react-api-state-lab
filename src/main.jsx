import React, {useEffect, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {setupWorker} from 'msw/browser'
import {createHandlers} from './mock.js'
import {createApi} from './api.js'
import {loadBookState} from './request-state.js'
import './style.css'

const worker = setupWorker(...createHandlers())
const scenarios = [
  ['success', 'Success', 'Show a short list from the mock API.'],
  ['empty', 'Empty', 'Return a successful response with no items.'],
  ['retry', 'Error → retry', 'Return 503 once. Retry the same request to recover.'],
]
function App() {
  const [run, setRun] = useState({scenario: 'success', sequence: 0})
  const [state, setState] = useState({status: 'loading'})
  const select = (scenario, reset = true) => {
    if (reset) worker.resetHandlers(...createHandlers())
    setState({status: 'loading'})
    setRun(prev => ({scenario, sequence: prev.sequence + 1}))
  }
  useEffect(() => {
    const controller = new AbortController()
    const list = createApi(window.location.origin, run.scenario)
    loadBookState(list, {signal:controller.signal})
      .then(next => {if (!controller.signal.aborted) setState(next)})
      .catch(error => {if (error.name !== 'AbortError' && !controller.signal.aborted) setState({status:'error'})})
    return () => controller.abort()
  }, [run])
  return <main>
    <header><p className="tag">FRONTEND QA LAB</p><h1>What happens after Fetch?</h1><p>Try three API responses and see how the same React screen reacts. All data stays in the browser.</p></header>
    <fieldset><legend>Choose a scenario</legend>
      {scenarios.map(([value, label, description]) => <button key={value} type="button" aria-pressed={run.scenario===value} onClick={()=>select(value)}><strong>{label}</strong><small>{description}</small></button>)}
    </fieldset>
    <section aria-labelledby="result">
      <h2 id="result">Books</h2>
      {state.status === 'loading' && <p role="status">Loading books…</p>}
      {state.status === 'empty' && <p role="status">No books found.</p>}
      {state.status === 'error' && <><p role="alert">Could not load books.</p><button type="button" onClick={()=>select(run.scenario,false)}>Retry</button></>}
      {state.status === 'ready' && <><p className="sr-only" role="status">{state.books.length} books loaded.</p><ul>{state.books.map(book => <li key={book.id}>{book.title}</li>)}</ul></>}
    </section>
  </main>
}
const root = createRoot(document.getElementById('root'))
worker.start({onUnhandledRequest:'bypass', serviceWorker:{url:'/mockServiceWorker.js'}})
  .then(()=>root.render(<App/>))
  .catch(()=>root.render(<main><h1>Mock API could not start</h1><p role="alert">Open the lab on localhost in a browser that supports service workers.</p></main>))
