import fetch from 'node-fetch'
import { GenerateResponse } from '../schemas'

interface OpenAIResponse {
  content: string
  model?: string
  promptTokens: number
  completionTokens: number
}

export class OpenAPIClient {
  private apiKey: string
  private baseUrl: string
  private model: string

  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY || ''
    this.baseUrl = process.env.OPENAI_API_BASE || 'https://api.openai.com/v1'
    this.model = process.env.OPENAI_MODEL || 'gpt-4'
    
    if (!this.apiKey) {
      console.warn('OPENAI_API_KEY not found in environment variables')
    } else {
      console.log('OpenAI API key configured successfully')
      console.log(`Using model: ${this.model}`)
      console.log(`API endpoint: ${this.baseUrl}/chat/completions`)
    }
  }

  async generateTests(systemPrompt: string, userPrompt: string): Promise<OpenAIResponse> {
    const endpoint = `${this.baseUrl}/chat/completions`
    const requestBody = {
      model: this.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.2
    }

    console.log('Making OpenAI API call:')
    console.log(`Endpoint: ${endpoint}`)
    console.log(`Model: ${this.model}`)
    if (this.apiKey.length > 14) {
      console.log(`API Key: ${this.apiKey.substring(0, 10)}...${this.apiKey.substring(this.apiKey.length - 4)}`)
    } else {
      console.log('API Key: (masked)')
    }
    console.log(`Request body:`, JSON.stringify(requestBody, null, 2))

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      })

      console.log(`📊 Response status: ${response.status} ${response.statusText}`)
      console.log(`📋 Response headers:`, Object.fromEntries(response.headers.entries()))

      if (!response.ok) {
        const errorText = await response.text()
        console.log(`Error response body:`, errorText)
        throw new Error(`OpenAI API error: ${response.status} ${response.statusText} - ${errorText}`)
      }

      const data = await response.json() as any
      console.log(`Success response:`, JSON.stringify(data, null, 2))
      
      const content = data.choices?.[0]?.message?.content

      if (!content) {
        throw new Error('No content received from OpenAI API')
      }

      // Try to parse as JSON to validate
      let parsedContent: GenerateResponse
      try {
        parsedContent = JSON.parse(content)
      } catch (parseError) {
        throw new Error(`Invalid JSON response from OpenAI API: ${parseError}`)
      }

      return {
        content,
        model: data.model,
        promptTokens: data.usage?.prompt_tokens || 0,
        completionTokens: data.usage?.completion_tokens || 0
      }
    } catch (error) {
      console.error('Error calling OpenAI API:', error)
      throw error
    }
  }

}
