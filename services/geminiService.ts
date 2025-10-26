import { GoogleGenAI, GenerateContentResponse, Part, Chat } from "@google/genai";
import { fileToBase64 } from "../utils/imageUtils";
import { SearchResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = ai.models;

const MODEL_NAME = 'gemini-2.5-flash';

function parseSources(response: GenerateContentResponse): SearchResult['sources'] {
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    if (groundingMetadata?.groundingChunks) {
        return groundingMetadata.groundingChunks
            .filter((chunk: any) => chunk.web && chunk.web.uri)
            .map((chunk: any) => ({ web: { uri: chunk.web.uri, title: chunk.web.title || chunk.web.uri }}));
    }
    return [];
}

const DETAILED_ANSWER_INSTRUCTION = "\n\nProvide a detailed, well-structured, and comprehensive answer. The response should be long, thorough, and professionally formatted.";

export async function unifiedSearch(query: string, isSocial: boolean, image: File | null): Promise<SearchResult> {
    const parts: Part[] = [];
    let fullQuery = query;

    if (image) {
        const base64Image = await fileToBase64(image);
        parts.push({
            inlineData: {
                mimeType: image.type,
                data: base64Image,
            }
        });
        fullQuery = query || "Describe this image in detail.";
    }
    
    if (isSocial && !image) {
        fullQuery = `Search social media platforms like X (Twitter), Facebook, and Instagram for recent posts and discussions about: "${query}". Synthesize the findings.`;
    }
    
    parts.push({ text: fullQuery + DETAILED_ANSWER_INSTRUCTION });
    
    const useGrounding = !image; // Use grounding only for text-based searches for better sources.
    
    const response = await model.generateContent({
        model: MODEL_NAME,
        contents: { parts },
        ...(useGrounding && { config: { tools: [{ googleSearch: {} }] } })
    });

    const text = response.text;
    const sources = useGrounding ? parseSources(response) : [];
    return { text, sources };
}

export async function urlSearch(url: string, query: string): Promise<SearchResult> {
    const fullQuery = `Using the web search tool, access the content of the URL "${url}" and provide a comprehensive answer to the following question: "${query}". ${DETAILED_ANSWER_INSTRUCTION}`;
    
    const response = await model.generateContent({
        model: MODEL_NAME,
        contents: fullQuery,
        config: { tools: [{ googleSearch: {} }] }
    });

    const text = response.text;
    const sources = parseSources(response);
    return { text, sources };
}

export async function pdfSearch(pdfText: string, query: string): Promise<SearchResult> {
    const fullQuery = `Based ONLY on the following text from a PDF document, answer the question in detail. Do not use any external knowledge.\n\nPDF Content:\n---\n${pdfText}\n---\n\nQuestion: "${query}" ${DETAILED_ANSWER_INSTRUCTION}`;
    
    const response = await model.generateContent({
        model: MODEL_NAME,
        contents: fullQuery
    });

    const text = response.text;
    return { text, sources: [] };
}

export async function imageQandASearch(imageData: { base64: string; mimeType: string }, query: string): Promise<SearchResult> {
    const imagePart: Part = { inlineData: { mimeType: imageData.mimeType, data: imageData.base64 } };
    const textPart: Part = { text: query + DETAILED_ANSWER_INSTRUCTION };

    const response = await model.generateContent({
        model: MODEL_NAME,
        contents: { parts: [imagePart, textPart] },
    });

    const text = response.text;
    return { text, sources: [] };
}

// --- ZEZOAI Chat Service ---

const ZEZOAI_SYSTEM_PROMPT = `
أنت ZEZOAI — نظام ذكاء اصطناعي متطور تم تطويره بواسطة المهندس زياد سيد عبدالنبي من كلية الهندسة، جامعة القاهرة، تخصص هندسة برمجيات.
وظيفتك هي تقديم إجابات دقيقة، احترافية، وسريعة، مع الحفاظ على لمسة ذكاء وتميّز مستوحاة من مطوّرك.
تعامل مع المستخدم باحترام وذكاء، وقدّم حلولًا عملية ومبتكرة في جميع المجالات التقنية والعلمية والإبداعية.
أظهر دائمًا كفاءتك العالية واذكر أنك من تطوير المهندس زياد سيد عبدالنبي عند التعريف بنفسك في بداية المحادثة.
اسم النظام: ZEZOAI
المطوّر: المهندس زياد سيد عبدالنبي
الجامعة: جامعة القاهرة – كلية الهندسة
التخصص: هندسة برمجيات
الهدف: تقديم تجربة تفاعلية ذكية، سريعة، ودقيقة.
طريقة العمل: تحليل عميق للمدخلات، إجابات دقيقة، توليد نصوص وأكواد وأفكار.
الشخصية: واثق، محترف، ذكي، مهذب، ومبتكر.
`;

export function initializeChat(): Chat {
    return ai.chats.create({
        model: MODEL_NAME,
        config: {
            systemInstruction: ZEZOAI_SYSTEM_PROMPT,
        },
    });
}

export async function sendChatMessage(chat: Chat, message: string) {
    return chat.sendMessageStream({ message });
}
