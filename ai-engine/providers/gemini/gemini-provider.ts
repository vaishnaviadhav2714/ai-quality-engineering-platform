import { AIProvider } from '../ai-provider';

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
  error?: {
    message?: string;
  };
}

export class GeminiProvider implements AIProvider {
  private readonly apiKey: string;
  private readonly model: string;

  constructor(
    apiKey = process.env.GEMINI_API_KEY,
    model = 'gemini-3.5-flash-lite',
  ) {
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    this.apiKey = apiKey;
    this.model = model;
  }

  async generate(prompt: string): Promise<string> {
    const url =
      `https://generativelanguage.googleapis.com/v1beta/models/` +
      `${this.model}:generateContent`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': this.apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
      signal: AbortSignal.timeout(60_000),
    });

    const data = (await response.json()) as GeminiResponse;

    if (!response.ok) {
      throw new Error(
        `Gemini request failed (${response.status}): ${
          data.error?.message ?? 'Unknown API error'
        }`,
      );
    }

    const generatedText = data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? '')
      .join('')
      .trim();

    if (!generatedText) {
      throw new Error('Gemini returned an empty response');
    }

    return generatedText;
  }
}