import { jsPDF } from "jspdf";

import { LeadQuote, QualificationData, QuoteLine } from "@/types/devisia";

const budgetMap: Record<string, number> = {
  "Moins de 1 000 EUR": 950,
  "1 000 - 3 000 EUR": 2200,
  "3 000 - 7 000 EUR": 5100,
  "7 000 - 15 000 EUR": 9800,
  "Plus de 15 000 EUR": 18000,
};

const currency = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

export function estimateBudgetValue(budget: string): number {
  return budgetMap[budget] ?? 2500;
}

export function buildQuoteFromQualification(
  qualification: QualificationData,
): LeadQuote {
  const baseAmount = estimateBudgetValue(qualification.budget);

  const lines: QuoteLine[] = [
    {
      label: `Accompagnement ${qualification.projectType.toLowerCase()}`,
      amount: Math.round(baseAmount * 0.62),
    },
    {
      label: "Configuration et automatisation du chatbot IA",
      amount: Math.round(baseAmount * 0.24),
    },
    {
      label: "Suivi de performance et optimisation sur 30 jours",
      amount: Math.round(baseAmount * 0.14),
    },
  ];

  const total = lines.reduce((sum, line) => sum + line.amount, 0);
  const generatedAt = new Date().toISOString();
  const shortDate = new Date(generatedAt).toLocaleDateString("fr-FR");

  const summary = [
    `Projet: ${qualification.projectType}`,
    `Budget indicatif: ${qualification.budget}`,
    `Delai souhaite: ${qualification.timeline}`,
    qualification.details ? `Objectif principal: ${qualification.details}` : "",
  ]
    .filter(Boolean)
    .join(" | ");

  const fileName = `devis-${qualification.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")}-${shortDate.replace(/\//g, "-")}.pdf`;

  return {
    id: `quote-${Date.now()}`,
    generatedAt,
    summary,
    lines,
    total,
    fileName,
  };
}

export function downloadQuotePdf(qualification: QualificationData, quote: LeadQuote) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });

  doc.setFontSize(20);
  doc.text("DevisIA - Proposition commerciale", 15, 22);

  doc.setFontSize(10);
  doc.text(`Emis le ${new Date(quote.generatedAt).toLocaleDateString("fr-FR")}`, 15, 30);
  doc.text(`Reference: ${quote.id.toUpperCase()}`, 15, 35);

  doc.setFontSize(12);
  doc.text("Client", 15, 48);
  doc.setFontSize(10);
  doc.text(`Nom: ${qualification.name}`, 15, 54);
  doc.text(`Email: ${qualification.email}`, 15, 59);
  doc.text(`Telephone: ${qualification.phone}`, 15, 64);

  doc.setFontSize(12);
  doc.text("Contexte", 15, 76);
  doc.setFontSize(10);
  const wrappedSummary = doc.splitTextToSize(quote.summary, 175);
  doc.text(wrappedSummary, 15, 82);

  let y = 98 + wrappedSummary.length * 4;
  doc.setFontSize(12);
  doc.text("Prestations", 15, y);
  y += 8;

  quote.lines.forEach((line) => {
    doc.setFontSize(10);
    doc.text(line.label, 15, y);
    doc.text(currency.format(line.amount), 180, y, { align: "right" });
    y += 7;
  });

  y += 2;
  doc.setDrawColor(204, 204, 204);
  doc.line(15, y, 180, y);
  y += 8;

  doc.setFontSize(12);
  doc.text("Total estime", 15, y);
  doc.text(currency.format(quote.total), 180, y, { align: "right" });

  y += 14;
  doc.setFontSize(10);
  const nextStep =
    "Prochaine etape: validation du cadrage + lancement de votre tunnel de qualification sous 7 jours.";
  doc.text(doc.splitTextToSize(nextStep, 175), 15, y);

  doc.save(quote.fileName);
}

export function formatCurrency(amount: number): string {
  return currency.format(amount);
}
