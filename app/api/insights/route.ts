import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

// Verify system API key availability
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined in the environment secrets.");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

export async function POST(req: NextRequest) {
  try {
    const { clientData, contextPrompt } = await req.json();

    if (!clientData) {
      return NextResponse.json(
        { error: "Client performance data is required." },
        { status: 400 }
      );
    }

    const ai = getGeminiClient();

    const formattedPrompt = `
      You are an elite Performance Marketing Operations & Creative Analyst at Araby Brand.
      Analyze the following client workspace performance data and generate automated insights, winning patterns, and budget/creative testing recommendations.
      
      Client: ${clientData.name}
      Industry: ${clientData.industry}
      Monthly Target ROAS: ${clientData.targetRoas}x
      Overall Channel Budget: ${clientData.monthlyBudget}
      
      Current Channel Metrics:
      ${JSON.stringify(clientData.channels, null, 2)}
      
      Top Performing Creatives:
      ${JSON.stringify(clientData.creatives, null, 2)}

      User Directive / Question: ${contextPrompt || "Generate exhaustive performance review, creative fatigue status, hook rate warnings, scaling opportunities, and concrete creative briefs to test."}
      
      Formatting Instructions:
      - Write in a highly confident, expert performance marketing tone suitable for Araby Brand's high-value clients and marketing operations team.
      - Structure with clear section names using clean markdown.
      - Write specific, actionable insights, NOT vague suggestions. E.g., name the exact platform (Meta vs TikTok), formats, recommend specific shifts (e.g. "move $5k to Meta carousels because Hook Rate is 45% compared to static"), and give new creative testing scripts (Hooks and CTAs).
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: formattedPrompt,
      config: {
        systemInstruction: "You are the Lead Creative strategist and Performance Director at Araby Brand. Your insights are razor-sharp, data-first, and highly actionable. Avoid high-level marketing buzzwords. Focus on thumb-stop rates, hook rates, creative fatigue detection, and scale opportunities.",
      }
    });

    return NextResponse.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Insights generation error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to generate AI insights. Check your API key setup." },
      { status: 500 }
    );
  }
}
