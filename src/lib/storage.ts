"use client";

import { buildQuoteFromQualification } from "@/lib/pdf";
import {
  ChatMessage,
  LeadRecord,
  LeadStatus,
  QualificationData,
} from "@/types/devisia";

const STORAGE_KEY = "devisia_leads_v1";

function createSeedLead(
  id: string,
  createdAt: string,
  status: LeadStatus,
  qualification: QualificationData,
): LeadRecord {
  const conversation: ChatMessage[] = [
    {
      id: `${id}-bot-1`,
      role: "bot",
      text: "Bonjour, je vais qualifier votre besoin en quelques questions.",
      timestamp: createdAt,
    },
    {
      id: `${id}-user-1`,
      role: "user",
      text: qualification.projectType,
      timestamp: createdAt,
    },
    {
      id: `${id}-bot-2`,
      role: "bot",
      text: "Quel resultat concret attendez-vous de ce projet ?",
      timestamp: createdAt,
    },
    {
      id: `${id}-user-2`,
      role: "user",
      text: qualification.details,
      timestamp: createdAt,
    },
  ];

  const quote = buildQuoteFromQualification(qualification);

  return {
    id,
    createdAt,
    status,
    qualification,
    conversation,
    quote,
  };
}

const seededLeads: LeadRecord[] = [
  createSeedLead(
    "lead-seed-1",
    new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    "Nouveau",
    {
      projectType: "Refonte de site vitrine",
      budget: "3 000 - 7 000 EUR",
      timeline: "Sous 30 jours",
      name: "Claire Dupont",
      email: "claire.dupont@atelierflora.fr",
      phone: "06 34 82 11 50",
      details: "Obtenir plus de prises de rendez-vous depuis mobile.",
      followUps: [
        "Le site doit integrer un module de reservation en ligne.",
        "Nous avons besoin d'un design premium qui rassure.",
      ],
    },
  ),
  createSeedLead(
    "lead-seed-2",
    new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    "Proposition envoyée",
    {
      projectType: "Automatisation des demandes de devis",
      budget: "1 000 - 3 000 EUR",
      timeline: "Dans les 2 semaines",
      name: "Yanis Benali",
      email: "contact@benali-energies.fr",
      phone: "07 71 15 46 20",
      details: "Filtrer les leads pour prioriser les chantiers rentables.",
      followUps: [
        "Nous souhaitons connecter le formulaire a notre CRM HubSpot.",
      ],
    },
  ),
  createSeedLead(
    "lead-seed-3",
    new Date(Date.now() - 1000 * 60 * 60 * 24 * 8).toISOString(),
    "Gagné",
    {
      projectType: "Generation de leads B2B",
      budget: "7 000 - 15 000 EUR",
      timeline: "Sous 60 jours",
      name: "Nathalie Perrin",
      email: "n.perrin@horizon-compta.fr",
      phone: "06 58 09 14 29",
      details:
        "Nous ciblons des dirigeants de TPE qui cherchent un accompagnement comptable.",
      followUps: [
        "Le chatbot doit differencier les independants et les societes.",
      ],
    },
  ),
];

function hasStorage() {
  return typeof window !== "undefined";
}

function sortByLatest(leads: LeadRecord[]): LeadRecord[] {
  return [...leads].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getLeads(): LeadRecord[] {
  if (!hasStorage()) {
    return sortByLatest(seededLeads);
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seededLeads));
    return sortByLatest(seededLeads);
  }

  try {
    const leads = JSON.parse(raw) as LeadRecord[];
    if (!Array.isArray(leads) || leads.length === 0) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seededLeads));
      return sortByLatest(seededLeads);
    }
    return sortByLatest(leads);
  } catch {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seededLeads));
    return sortByLatest(seededLeads);
  }
}

export function saveLeads(leads: LeadRecord[]) {
  if (!hasStorage()) {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
}

export function addLead(payload: {
  qualification: QualificationData;
  conversation: ChatMessage[];
  status?: LeadStatus;
}): LeadRecord {
  const leads = getLeads();
  const createdAt = new Date().toISOString();
  const quote = buildQuoteFromQualification(payload.qualification);

  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `lead-${Date.now()}`;

  const lead: LeadRecord = {
    id,
    createdAt,
    status: payload.status ?? "Nouveau",
    qualification: payload.qualification,
    conversation: payload.conversation,
    quote,
  };

  saveLeads([lead, ...leads]);
  return lead;
}

export function updateLeadStatus(id: string, status: LeadStatus): LeadRecord[] {
  const updated = getLeads().map((lead) =>
    lead.id === id ? { ...lead, status } : lead,
  );
  saveLeads(updated);
  return updated;
}

export function computeLeadStats(leads: LeadRecord[]) {
  const now = new Date();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 7);

  const thisWeek = leads.filter(
    (lead) => new Date(lead.createdAt).getTime() >= sevenDaysAgo.getTime(),
  ).length;

  const won = leads.filter((lead) => lead.status === "Gagné").length;
  const conversionRate = leads.length === 0 ? 0 : Math.round((won / leads.length) * 100);

  return {
    total: leads.length,
    thisWeek,
    conversionRate,
  };
}
