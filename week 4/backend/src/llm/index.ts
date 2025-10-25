import { GroqClient } from './groqClient'
import { OpenAPIClient } from './OpenAPIClient'

/*
 * Factory to create LLM client instances.
 * Decides implementation based on LLM_PROVIDER env var.
 * Supported providers: 'openai' | 'groq' (default: groq)
 */
export const createClient = () => {
  const provider = (process.env.LLM_PROVIDER || 'groq').toLowerCase()
  if (provider === 'openai') {
    return new OpenAPIClient()
  }

  return new GroqClient()
}

export type LLMClient = ReturnType<typeof createClient>
