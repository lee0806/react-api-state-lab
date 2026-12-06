export async function loadBookState(list, options) {
  try {
    const books = await list(options)
    return books.length ? {status:'ready', books} : {status:'empty'}
  } catch (error) {
    if (error.name === 'AbortError') throw error
    return {status:'error'}
  }
}
