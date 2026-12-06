export function createApi(origin, scenario = 'success') {
  return async function listBooks({signal} = {}) {
    const url = new URL('/api/books', origin)
    url.searchParams.set('scenario', scenario)
    const response = await fetch(url, {signal})
    if (!response.ok) throw new Error('Could not load books.')
    return (await response.json()).books
  }
}
