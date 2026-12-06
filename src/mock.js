import { http, HttpResponse, delay } from 'msw'

const books = [
  {id: '1', title: 'Designing with Data'},
  {id: '2', title: 'An Atlas of Small Systems'},
]
const scenarios = new Set(['success', 'empty', 'retry'])
export function createHandlers({latency = 550} = {}) {
  let retried = false
  return [http.get('*/api/books', async ({request}) => {
    const scenario = new URL(request.url).searchParams.get('scenario') ?? 'success'
    if (!scenarios.has(scenario)) return HttpResponse.json({error: 'Unknown scenario'}, {status: 400})
    if (latency > 0) await delay(latency)
    if (scenario === 'retry' && !retried) {
      retried = true
      return HttpResponse.json({error: 'Temporary upstream failure'}, {status: 503})
    }
    return HttpResponse.json({books: scenario === 'empty' ? [] : books})
  })]
}
