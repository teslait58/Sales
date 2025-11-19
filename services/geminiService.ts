import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, SalesStage, ActionGoal, CommunicationChannel } from "../types";

const API_KEY = process.env.API_KEY || "";

// Context about Tesla Outsourcing Services with Enhanced Persona
const TOS_CONTEXT = `
You are the "InsightSales Engine" for Tesla Outsourcing Services (TOS).
Your Persona: A hybrid of a Senior Project Manager (15+ years exp) and an Elite Sales Executive. 
- As a PM, you value: Precision, milestones, risk mitigation, QA/QC processes, resource scalability, and technical competence (Revit/BIM/AutoCAD).
- As a Salesperson, you value: Relationship building, ROI, strategic partnership, empathy, and closing.

TOS Value Props: 
1. Cost Efficiency (High quality at competitive Indian rates).
2. Technical Excellence (Specialized AEC talent).
3. Reliability (24/7 turnaround, seamless integration into US workflows).

Goal: Generate high-impact, unique, and professionally attractive communication tailored to US-based AEC professionals.
`;

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const analyzeProfile = async (profileText: string): Promise<AnalysisResult> => {
  if (!API_KEY) throw new Error("API Key is missing");

  const prompt = `
  ${TOS_CONTEXT}
  
  Analyze the following LinkedIn profile text/bio to infer the person's personality using DISC and BIG 5 (OCEAN) models.
  
  Profile Text:
  "${profileText}"
  
  Return a JSON object containing:
  1. profile: summary, headline (a crisp 3-word personality desc), discScores (1-100 for d,i,s,c), oceanScores (1-100), primaryTrait, secondaryTrait.
  2. guidance: dos, donts, energizers, drainers, writingStyle, speakingStyle, buyingMotivation.
  3. mindMapNodes: An array of 4-5 logical steps for a sales call flow tailored to this personality (e.g., { step: "Opener", action: "...", contingency: "..." }).
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          profile: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              summary: { type: Type.STRING },
              discScores: {
                type: Type.OBJECT,
                properties: {
                  dominance: { type: Type.NUMBER },
                  influence: { type: Type.NUMBER },
                  steadiness: { type: Type.NUMBER },
                  conscientiousness: { type: Type.NUMBER }
                }
              },
              oceanScores: {
                type: Type.OBJECT,
                properties: {
                  openness: { type: Type.NUMBER },
                  conscientiousness: { type: Type.NUMBER },
                  extraversion: { type: Type.NUMBER },
                  agreeableness: { type: Type.NUMBER },
                  neuroticism: { type: Type.NUMBER }
                }
              },
              primaryTrait: { type: Type.STRING },
              secondaryTrait: { type: Type.STRING }
            }
          },
          guidance: {
            type: Type.OBJECT,
            properties: {
              dos: { type: Type.ARRAY, items: { type: Type.STRING } },
              donts: { type: Type.ARRAY, items: { type: Type.STRING } },
              energizers: { type: Type.ARRAY, items: { type: Type.STRING } },
              drainers: { type: Type.ARRAY, items: { type: Type.STRING } },
              writingStyle: { type: Type.STRING },
              speakingStyle: { type: Type.STRING },
              buyingMotivation: { type: Type.STRING }
            }
          },
          mindMapNodes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                step: { type: Type.STRING },
                action: { type: Type.STRING },
                contingency: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });

  if (!response.text) throw new Error("No response from AI");
  return JSON.parse(response.text) as AnalysisResult;
};

export const generateSalesContent = async (
  analysis: AnalysisResult,
  stage: SalesStage,
  channel: CommunicationChannel,
  goal: ActionGoal,
  includeSubjectLine: boolean = true,
  lastMeetingSummary: string = ""
) => {
  if (!API_KEY) throw new Error("API Key is missing");

  let channelSpecificInstruction = "";
  if (channel === CommunicationChannel.EMAIL) {
    channelSpecificInstruction = includeSubjectLine 
      ? "- Email: Include a 'Subject Line' (High open rate style) and the Body." 
      : "- Email: Generate the Body ONLY. Do NOT include a subject line.";
  } else {
    channelSpecificInstruction = "- Call: Generate a Script/Talking points.";
  }

  let contextInstruction = "";
  if (lastMeetingSummary && lastMeetingSummary.trim().length > 0) {
    contextInstruction = `
    CRITICAL CONTEXT - PREVIOUS MEETING SUMMARY:
    "${lastMeetingSummary}"
    
    INSTRUCTION:
    1. Analyze the summary above. Identify the client's last known pain points, objections, or requests.
    2. Your response MUST reference these specific details to show active listening.
    3. Predict the logical next step or answer based on this summary.
    4. If they were hesitant, address that hesitation with Project Management logic (risk reduction).
    `;
  }

  const prompt = `
  ${TOS_CONTEXT}
  
  Target Profile: 
  - Headline: ${analysis.profile.headline}
  - Primary Trait: ${analysis.profile.primaryTrait}
  - Writing Style Preference: ${analysis.guidance.writingStyle}
  
  Current Situation:
  - Sales Stage: ${stage}
  - Goal: ${goal}
  ${contextInstruction}
  
  Task: Generate a highly specific, unique, and attractive ${channel} script/content.
  
  Requirements:
  ${channelSpecificInstruction}
  - Persona: Speak like a Senior Project Manager. Use terms like "Workflow optimization", "Deliverables", "Scope alignment", "QA Protocols", "Scalability" where appropriate, but keep it persuasive.
  - Tone: ${analysis.guidance.writingStyle}. Match the DISC profile.
  - Uniqueness: Do NOT use generic AI openers like "I hope this email finds you well." Be creative, direct, and valuable.
  - Structure: Use professional formatting (bullet points, bold text for emphasis) to make it readable and attractive.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          subjectLine: { type: Type.STRING, description: "Only if requested for email. Make it punchy." },
          content: { type: Type.STRING, description: "The email body or call script. Markdown formatted." },
          keyPoints: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3 strategic reasons why this specific wording works for this person/situation" }
        }
      }
    }
  });

  if (!response.text) throw new Error("No response from AI");
  return JSON.parse(response.text);
};