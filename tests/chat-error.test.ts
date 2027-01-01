import { describe, expect, it } from 'vitest'
import { chatErrorMessage } from '../app/utils/chatText'

const http = (statusCode: number, statusMessage: string) => new Error(JSON.stringify({ statusCode, statusMessage, stack: 'at /secret' }))

describe('chatErrorMessage', () => {
  it('passes on the route\'s own sentence for its limits', () => {
    expect(chatErrorMessage(http(429, 'Too many questions.'))).toBe('Too many questions.')
    expect(chatErrorMessage(http(413, 'That question is too long.'))).toBe('That question is too long.')
  })

  it('never shows any other response body', () => {
    expect(chatErrorMessage(http(500, 'relation "papers" does not exist'))).toBe('The chat is unavailable right now.')
    expect(chatErrorMessage(http(413, 'x'.repeat(200)))).toBe('The chat is unavailable right now.')
  })
})
