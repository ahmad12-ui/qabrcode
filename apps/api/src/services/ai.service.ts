import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import type { IGrave } from '../models/Grave.model.js';

interface BiographyResult {
  biography: string;
  biographyUrdu?: string;
}

export class AiService {
  /**
   * Generate a respectful, Islamic-values-aligned biography for the deceased.
   * Uses Claude (Anthropic) or OpenAI based on configuration.
   */
  async generateBiography(grave: IGrave): Promise<BiographyResult> {
    const prompt = this.buildPrompt(grave);

    switch (env.AI_PROVIDER) {
      case 'anthropic':
        return this.generateWithAnthropic(prompt);
      case 'openai':
        return this.generateWithOpenAI(prompt);
      default:
        throw new Error('AI provider not configured');
    }
  }

  private buildPrompt(grave: IGrave): string {
    const details = [
      `Name: ${grave.fullName}`,
      grave.fatherName ? `Father's Name: ${grave.fatherName}` : null,
      grave.dateOfBirth?.gregorian
        ? `Born: ${grave.dateOfBirth.gregorian.year}`
        : null,
      grave.dateOfDeath.gregorian
        ? `Passed away: ${grave.dateOfDeath.gregorian.year}`
        : null,
      grave.ageAtDeath ? `Age at death: ${grave.ageAtDeath} years` : null,
    ]
      .filter(Boolean)
      .join('\n');

    return `You are a respectful Islamic memorial writer. Write a dignified, compassionate biography 
for a deceased Muslim person based on the following information:

${details}

Requirements:
- Write in English (2-3 paragraphs, ~150 words)
- Begin with "Bismillah" or an Islamic greeting
- Use respectful language appropriate for a memorial
- Include "Rahimahullah" or "رحمه الله" after the name
- Mention Inna lillahi wa inna ilayhi raji'un (إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ)
- Focus on remembrance, mercy, and dua for the deceased
- Do NOT invent specific achievements or details not provided
- Also provide an Urdu translation in a separate paragraph

Format your response as JSON:
{
  "biography": "English biography here",
  "biographyUrdu": "Urdu biography here"
}`;
  }

  private async generateWithAnthropic(prompt: string): Promise<BiographyResult> {
    if (!env.ANTHROPIC_API_KEY) throw new Error('Anthropic API key not configured');

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) {
      throw new Error(`Anthropic API error: ${response.status}`);
    }

    const data = (await response.json()) as {
      content: Array<{ type: string; text: string }>;
    };
    const text = data.content[0]?.text ?? '';

    return this.parseAiResponse(text);
  }

  private async generateWithOpenAI(prompt: string): Promise<BiographyResult> {
    if (!env.OPENAI_API_KEY) throw new Error('OpenAI API key not configured');

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        max_tokens: 1024,
        response_format: { type: 'json_object' },
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = (await response.json()) as {
      choices: Array<{ message: { content: string } }>;
    };
    const text = data.choices[0]?.message.content ?? '';
    return this.parseAiResponse(text);
  }

  private parseAiResponse(text: string): BiographyResult {
    try {
      const clean = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean) as BiographyResult;
      return {
        biography: parsed.biography ?? text,
        biographyUrdu: parsed.biographyUrdu,
      };
    } catch (err) {
      logger.warn('Failed to parse AI JSON response, using raw text');
      return { biography: text };
    }
  }
}
