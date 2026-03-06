import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

import { ChatApiPayload } from "@/types/devisia";

const FALLBACK_QUESTIONS = [
  "Quel resultat concret attendez-vous une fois ce projet deploye ?",
  "Y a-t-il une contrainte metier a anticiper avant de lancer la prestation ?",
  "Quel est le principal critere qui vous fera choisir votre prestataire ?",
];

function sanitizeQuestion(text: string): string {
  const compact = text.replace(/\s+/g, " ").trim();
  if (!compact) {
    return FALLBACK_QUESTIONS[0];
  }

  const withoutPrefix = compact
    .replace(/^question\s*:\s*/i, "")
    .replace(/^suivi\s*:\s*/i, "");

  return withoutPrefix.length > 180
    ? `${withoutPrefix.slice(0, 176).trimEnd()} ?`
    : withoutPrefix;
}

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "La clé Gemini est absente du serveur." },
        { status: 500 },
      );
    }

    const body = (await request.json()) as ChatApiPayload;

    if (!body || !Array.isArray(body.messages)) {
      return NextResponse.json(
        { error: "Payload invalide pour la génération IA." },
        { status: 400 },
      );
    }

    const model = new GoogleGenerativeAI(apiKey).getGenerativeModel({
      model: "gemini-1.5-flash",
    });

    const conversation = body.messages
      .slice(-10)
      .map((message) => `${message.role === "bot" ? "Assistant" : "Client"}: ${message.text}`)
      .join("\n");

    const qualificationContext = [
      `Type de projet: ${body.qualification.projectType ?? "Non précisé"}`,
      `Budget: ${body.qualification.budget ?? "Non précisé"}`,
      `Délai: ${body.qualification.timeline ?? "Non précisé"}`,
      `Objectif: ${body.qualification.details ?? "Non précisé"}`,
    ].join("\n");

    const asked = body.previousQuestions.join(" | ");

    const prompt = `Tu es DevisIA, un assistant de qualification commerciale B2B pour PME françaises.

Ta mission: générer UNE seule question de suivi pertinente, claire et conversationnelle pour obtenir une meilleure compréhension du besoin client.

Règles obligatoires:
- Réponds uniquement avec la question, sans intro ni puce.
- Français professionnel, ton naturel, maximum 180 caractères.
- Ne redemande jamais nom, email, téléphone, budget, délai ou type de projet.
- Évite de reformuler une question déjà posée.

Contexte de qualification:
${qualificationContext}

Questions déjà posées:
${asked || "Aucune"}

Extrait conversation:
${conversation}

Retourne maintenant UNE question de suivi.`;

    const result = await model.generateContent(prompt);
    const question = sanitizeQuestion(result.response.text());

    return NextResponse.json({ question });
  } catch (error) {
    const randomFallback =
      FALLBACK_QUESTIONS[Math.floor(Math.random() * FALLBACK_QUESTIONS.length)];

    return NextResponse.json(
      {
        question: randomFallback,
        error:
          error instanceof Error
            ? error.message
            : "Erreur inconnue lors de la génération IA.",
      },
      { status: 200 },
    );
  }
}
