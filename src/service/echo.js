import api from './api'

export async function askEcho(message, signal) {
  // Give the server's 120-second deadline time to return a response.
  const { data } = await api.post('/agent/chat', { message }, { signal, timeout: 125000 })
  if (typeof data?.answer !== 'string' || !data.answer.trim()) return null
  return data.answer.trim()
}