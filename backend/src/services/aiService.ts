import axios from 'axios';
import logger from '../utils/logger';
import { AgeGroup, AGE_GROUP_CONFIGS } from '../../shared/types';
import { IChildInfo } from '../models/Fairytale';

// OpenAI API endpoints
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
const OPENAI_IMAGE_URL = 'https://api.openai.com/v1/images/generations';

interface BlackboxChatResponse {
  response?: string;
  error?: string;
  choices?: Array<{
    message: {
      content: string;
    };
  }>;
}

interface BlackboxImageResponse {
  image_url?: string;
  error?: string;
  data?: Array<{
    url: string;
  }>;
}

interface OpenAIChatResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

interface OpenAIImageResponse {
  data: Array<{
    url: string;
  }>;
}

export class AIService {
  private openaiApiKey: string;

  constructor() {
    this.openaiApiKey = process.env.OPENAI_API_KEY || '';

    if (!this.openaiApiKey) {
      logger.warn('OPENAI_API_KEY not set in environment variables. Using mock content.');
    }

    logger.info('AI Service initialized with OpenAI API');
  }

  /**
   * Generate fairytale content based on child info
   */
  async generateFairytaleContent(childInfo: IChildInfo): Promise<{
    title: string;
    pages: Array<{ pageNumber: number; text: string; imagePrompt: string }>;
  }> {
    try {
      const ageConfig = AGE_GROUP_CONFIGS.find(
        (config) => config.ageGroup === childInfo.ageGroup
      );

      if (!ageConfig) {
        throw new Error('Invalid age group');
      }

      logger.info(`Generating fairytale content for ${childInfo.name}, age ${childInfo.age}`);

      // Use mock content if explicitly set or no API key
      const useMock = process.env.USE_MOCK_AI === 'true';

      if (useMock) {
        logger.info('Using mock AI content generation (USE_MOCK_AI=true)');
        return this.generateMockContent(childInfo, ageConfig);
      }

      if (!this.openaiApiKey) {
        logger.warn('No OpenAI API key configured, using mock content');
        return this.generateMockContent(childInfo, ageConfig);
      }

      const prompt = this.buildContentPrompt(childInfo, ageConfig);

      // Use OpenAI API
      const response = await axios.post<OpenAIChatResponse>(
        OPENAI_API_URL,
        {
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: 'You are a creative children\'s book author. Create personalized, age-appropriate fairytales.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 4000,
          temperature: 0.7
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.openaiApiKey}`
          },
          timeout: 60000 // 60 second timeout
        }
      );

      // Extract content from OpenAI response
      const content = response.data.choices?.[0]?.message?.content || '';

      if (!content) {
        throw new Error('No content generated from AI');
      }
      
      logger.info(`AI response received, length: ${content.length} chars`);

      return this.parseGeneratedContent(content, ageConfig.pages);
    } catch (error: any) {
      logger.error('Error generating fairytale content:', error.message);
      throw new Error('Nie udało się wygenerować treści bajki');
    }
  }

  /**
   * Generate mock content for testing
   */
  private generateMockContent(childInfo: IChildInfo, ageConfig: any): {
    title: string;
    pages: Array<{ pageNumber: number; text: string; imagePrompt: string }>;
  } {
    const interests = childInfo.interests?.[0] || 'przygody';
    const animal = childInfo.favoriteAnimals?.[0] || 'królik';
    const color = childInfo.favoriteColors?.[0] || 'niebieski';

    const storyTemplates = [
      {
        title: `Magiczna przygoda ${childInfo.name}`,
        pages: [
          {
            pageNumber: 1,
            text: `Pewnego słonecznego poranka ${childInfo.name} obudziło się z wielkim uśmiechem. Dziś miał być wyjątkowy dzień pełen przygód! Za oknem świeciło słońce, a ptaki wesoło śpiewały.`,
            imagePrompt: `A happy child named ${childInfo.name} waking up in a cozy bedroom with sunlight streaming through the window, birds singing outside, colorful children's book illustration style`
          },
          {
            pageNumber: 2,
            text: `${childInfo.name} znalazło w ogrodzie małego ${animal}a o ${color}ich oczkach. "${animal.charAt(0).toUpperCase() + animal.slice(1)} wyglądał na zagubionego i potrzebował pomocy.`,
            imagePrompt: `A child finding a cute ${animal} with ${color} eyes in a beautiful garden, friendly atmosphere, children's book illustration`
          },
          {
            pageNumber: 3,
            text: `"Pomogę ci znaleźć drogę do domu!" - powiedziało ${childInfo.name}. Razem z ${animal}em wyruszyli w magiczną podróż przez zaczarowany las pełen kolorowych kwiatów.`,
            imagePrompt: `A child and a ${animal} walking together through an enchanted forest with colorful flowers, magical atmosphere, children's book style`
          },
          {
            pageNumber: 4,
            text: `Po drodze spotkali mądrego sową, która wskazała im właściwą ścieżkę. "Idźcie za ${color}imi motylami" - powiedziała sowa z uśmiechem.`,
            imagePrompt: `A wise owl talking to a child and a ${animal}, with ${color} butterflies flying around, forest setting, children's illustration`
          },
          {
            pageNumber: 5,
            text: `${childInfo.name} i ${animal} podążali za motylami, aż dotarli do pięknej polany. Tam czekała rodzina ${animal}a! Wszyscy byli bardzo szczęśliwi.`,
            imagePrompt: `A child and a ${animal} arriving at a beautiful meadow where the ${animal}'s family is waiting happily, joyful reunion scene, children's book art`
          },
          {
            pageNumber: 6,
            text: `"Dziękujemy ci, ${childInfo.name}!" - powiedziały ${animal}i. Na pamiątkę podarowały ${childInfo.name} magiczny kamyk, który zawsze przypominał o tej przygodzie.`,
            imagePrompt: `${animal}s thanking a child and giving them a magical glowing stone as a gift, heartwarming scene, children's book illustration`
          },
          {
            pageNumber: 7,
            text: `${childInfo.name} wróciło do domu przed zachodem słońca. Mama i tata byli dumni z odwagi swojego dziecka. "To była najlepsza przygoda!" - powiedziało ${childInfo.name}.`,
            imagePrompt: `A child returning home at sunset, parents welcoming them with open arms, warm family scene, children's book style`
          },
          {
            pageNumber: 8,
            text: `Tej nocy ${childInfo.name} zasnęło z uśmiechem, trzymając magiczny kamyk. Śniło o kolejnych przygodach i nowych przyjaciołach. Koniec. 🌟`,
            imagePrompt: `A child sleeping peacefully in bed holding a glowing magical stone, dreaming of adventures, stars visible through window, cozy children's book ending`
          }
        ]
      }
    ];

    const story = storyTemplates[0];
    
    // Adjust number of pages based on age config
    const pages = story.pages.slice(0, ageConfig.pages);
    
    return {
      title: story.title,
      pages: pages
    };
  }

  /**
   * Build prompt for content generation
   */
  private buildContentPrompt(childInfo: IChildInfo, ageConfig: any): string {
    const interests = childInfo.interests?.join(', ') || 'przygody';
    const animals = childInfo.favoriteAnimals?.join(', ') || 'różne zwierzęta';
    const colors = childInfo.favoriteColors?.join(', ') || 'kolorowe';
    const characters = childInfo.favoriteCharacters?.join(', ') || '';

    return `Napisz spersonalizowaną bajkę dla dziecka o imieniu ${childInfo.name}, które ma ${childInfo.age} lat.

WYMAGANIA:
- Liczba stron: ${ageConfig.pages}
- Długość zdań: ${ageConfig.wordsPerSentence} słów
- Styl narracji: ${ageConfig.narrativeStyle}
- Charakterystyka: ${ageConfig.characteristics.join(', ')}

PERSONALIZACJA:
- Główny bohater: ${childInfo.name}
- Zainteresowania: ${interests}
- Ulubione zwierzęta: ${animals}
- Ulubione kolory: ${colors}
${characters ? `- Ulubione postacie: ${characters}` : ''}

FORMAT ODPOWIEDZI (BARDZO WAŻNE):
Zwróć odpowiedź w formacie JSON:
{
  "title": "Tytuł bajki",
  "pages": [
    {
      "pageNumber": 1,
      "text": "Tekst strony 1...",
      "imagePrompt": "Opis ilustracji dla strony 1 (po angielsku, szczegółowy, przyjazny dla dzieci)"
    },
    ...
  ]
}

WAŻNE:
- Tekst musi być odpowiedni dla wieku ${childInfo.age} lat
- Każda strona powinna mieć 3-5 zdań
- ImagePrompt musi być po angielsku i opisywać scenę z ${childInfo.name}
- Historia musi mieć pozytywne przesłanie
- Unikaj strasznych lub smutnych elementów
- Włącz ${childInfo.name} jako głównego bohatera w każdej scenie

Wygeneruj kompletną bajkę teraz.`;
  }

  /**
   * Parse generated content from AI response
   */
  private parseGeneratedContent(
    content: string,
    expectedPages: number
  ): {
    title: string;
    pages: Array<{ pageNumber: number; text: string; imagePrompt: string }>;
  } {
    try {
      // Try to extract JSON from response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.title && parsed.pages) {
          return parsed;
        }
      }

      // Fallback: create structured content from plain text
      logger.warn('Could not parse JSON, creating fallback structure');
      
      const lines = content.split('\n').filter(line => line.trim());
      const title = lines[0] || 'Przygoda';
      const pages = [];

      const textPerPage = Math.ceil(lines.length / expectedPages);
      for (let i = 0; i < expectedPages; i++) {
        const startIdx = i * textPerPage + 1;
        const endIdx = Math.min(startIdx + textPerPage, lines.length);
        const pageText = lines.slice(startIdx, endIdx).join(' ');

        pages.push({
          pageNumber: i + 1,
          text: pageText || `Strona ${i + 1} bajki...`,
          imagePrompt: `Illustration for children's book, page ${i + 1}, colorful and friendly`
        });
      }

      return { title, pages };
    } catch (error) {
      logger.error('Error parsing content:', error);
      throw new Error('Nie udało się przetworzyć wygenerowanej treści');
    }
  }

  /**
   * Generate image using Blackbox AI
   */
  async generateImage(prompt: string, childDescription?: string): Promise<string> {
    try {
      // Use mock images if explicitly set or no API key
      const useMock = process.env.USE_MOCK_AI === 'true';

      if (useMock || !this.openaiApiKey) {
        logger.info('Using mock image generation');
        const seed = Math.abs(prompt.split('').reduce((a, b) => a + b.charCodeAt(0), 0));
        return `https://picsum.photos/seed/${seed}/1024/1024`;
      }

      // Enhance prompt with child description if provided
      const enhancedPrompt = childDescription
        ? `${prompt}. Child appearance: ${childDescription}. Style: colorful, friendly, children's book illustration, safe for kids, high quality, detailed`
        : `${prompt}. Style: colorful, friendly, children's book illustration, safe for kids, high quality, detailed`;

      logger.info(`Generating image with prompt: ${enhancedPrompt.substring(0, 100)}...`);

      // Use OpenAI DALL-E API
      const response = await axios.post<OpenAIImageResponse>(
        OPENAI_IMAGE_URL,
        {
          prompt: enhancedPrompt,
          n: 1,
          size: '1024x1024'
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.openaiApiKey}`
          },
          timeout: 60000 // 60 second timeout for image generation
        }
      );

      // Extract image URL from OpenAI response
      const imageUrl = response.data.data?.[0]?.url || '';

      if (!imageUrl) {
        throw new Error('No image URL in response');
      }

      return imageUrl;
    } catch (error: any) {
      logger.error('Error generating image:', error.message);
      throw new Error('Nie udało się wygenerować ilustracji');
    }
  }

  /**
   * Extract child description from photos (placeholder - would use actual image analysis)
   */
  async analyzeChildPhotos(photoPaths: string[]): Promise<string> {
    // In a real implementation, this would use image analysis AI
    // For now, return a generic description
    logger.info(`Analyzing ${photoPaths.length} photos`);
    
    return 'a happy child with a bright smile, wearing colorful clothes';
  }

  /**
   * Generate cover image
   */
  async generateCoverImage(
    title: string,
    childName: string,
    childDescription?: string
  ): Promise<string> {
    const prompt = `Book cover for children's fairytale titled "${title}", featuring ${childName} as the main character. ${childDescription || ''}. Magical, enchanting, colorful, professional book cover design`;
    
    return this.generateImage(prompt, childDescription);
  }
}

export default new AIService();
