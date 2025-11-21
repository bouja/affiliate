import { GoogleGenAI, Type } from "@google/genai";
import { Article, Deal } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const modelId = 'gemini-2.5-flash';

export const getInsuranceAdvice = async (
  query: string,
  chatHistory: { role: string; parts: { text: string }[] }[]
): Promise<string> => {
  if (!apiKey) return "AI service not configured.";

  try {
    const systemInstruction = `You are 'InsureBot', a helpful, expert car insurance assistant for InsureCompare AI.
    Your goal is to help users convert by explaining insurance terms simply and highlighting the value of comparing quotes.
    
    Tone: Professional, empathetic, yet persuasive.
    Rules:
    1. Keep answers under 3 sentences where possible.
    2. Always encourage the user to "Get a Quote" to see real prices.
    3. Explain terms like 'Excess', 'NCD', 'Premium' in simple English.
    4. If asked for advice, provide general money-saving tips (e.g., parking in a garage, adding a named driver).`;
    
    const chat = ai.chats.create({
      model: modelId,
      config: { systemInstruction, temperature: 0.7 },
      history: chatHistory,
    });

    const result = await chat.sendMessage({ message: query });
    return result.text || "I didn't catch that. Try asking about 'Excess' or 'No Claims Bonus'.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm having trouble connecting. Please try again later.";
  }
};

export const generateArticleContent = async (topic: string): Promise<Article['content'] | null> => {
  if (!apiKey) return null;

  try {
    const prompt = `Write a high-quality, SEO-optimized article about "${topic}" for a car insurance comparison website.
    Target Audience: Drivers looking to save money.
    Structure:
    - An engaging intro using high-value keywords.
    - 3 distinct sections with clear headings.
    - A conclusion that acts as a Call to Action (CTA) to compare quotes.
    
    Return ONLY valid JSON.`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            intro: { type: Type.STRING },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  heading: { type: Type.STRING },
                  body: { type: Type.STRING }
                }
              }
            },
            conclusion: { type: Type.STRING }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return null;
  } catch (error) {
    console.error("Article Gen Error:", error);
    return null;
  }
};

export const generateDailyDeals = async (): Promise<Deal[]> => {
  if (!apiKey) return [];

  try {
    // Ask AI to "hallucinate" or find current market trends for display
    const prompt = `Generate 3 realistic, attractive 'Daily Deals' for UK car insurance. 
    These should look like limited-time offers to drive clicks.
    
    Fields:
    - provider: A major UK insurer name.
    - price: A low monthly price (e.g. $35).
    - saving: A specific saving amount (e.g. "Save $120").
    - deadline: A sense of urgency (e.g. "Ends Today").
    - aiReason: A 1-sentence AI analysis of why this is a good deal.
    - link: Just put '#'`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              provider: { type: Type.STRING },
              price: { type: Type.STRING },
              saving: { type: Type.STRING },
              deadline: { type: Type.STRING },
              aiReason: { type: Type.STRING },
              link: { type: Type.STRING }
            }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return [];
  } catch (e) {
    console.error(e);
    return [];
  }
};

// Function to generate SEO Files Content
export const generateSeoAssets = async (routes: string[]) => {
  if (!apiKey) return { sitemap: '', robots: '' };
  
  const domain = "https://www.insurecompare.ai"; // Example domain
  const date = new Date().toISOString().split('T')[0];

  try {
    // 1. Generate Robots.txt
    const robotsPrompt = `Generate a standard robots.txt file for a React SEO friendly website. 
    Allow all bots. Disallow /admin. Point to ${domain}/sitemap.xml. Return plain text.`;
    
    const robotsRes = await ai.models.generateContent({
       model: modelId,
       contents: robotsPrompt
    });

    // 2. Generate Sitemap.xml
    // We construct this manually or via AI, but AI can format it perfectly as XML
    const sitemapPrompt = `Generate a valid XML sitemap for these routes: ${routes.join(', ')}.
    Base URL: ${domain}.
    Lastmod: ${date}.
    Priority: 1.0 for home, 0.8 for others.
    Return ONLY valid XML string.`;

    const sitemapRes = await ai.models.generateContent({
        model: modelId,
        contents: sitemapPrompt
    });

    return {
        robots: robotsRes.text || "User-agent: * \nAllow: /",
        sitemap: sitemapRes.text || "<xml>Error generating sitemap</xml>"
    };
  } catch (e) {
      return { sitemap: "Error", robots: "Error" };
  }
};