"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Download,
  Funnel,
  Mail,
  Phone,
  TrendingUp,
  UserRound,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { downloadQuotePdf, formatCurrency } from "@/lib/pdf";
import { computeLeadStats, getLeads, updateLeadStatus } from "@/lib/storage";
import { LeadRecord, LeadStatus } from "@/types/devisia";

const statuses: LeadStatus[] = [
  "Nouveau",
  "Contacté",
  "Proposition envoyée",
  "Gagné",
  "Perdu",
];

function formatDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function statusColor(status: LeadStatus) {
  switch (status) {
    case "Gagné":
      return "bg-emerald-100 text-emerald-700";
    case "Perdu":
      return "bg-rose-100 text-rose-700";
    case "Proposition envoyée":
      return "bg-cyan-100 text-cyan-700";
    case "Contacté":
      return "bg-amber-100 text-amber-700";
    default:
      return "bg-violet-100 text-violet-700";
  }
}

export default function DashboardPage() {
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [selectedLeadId, setSelectedLeadId] = useState("");

  useEffect(() => {
    const storedLeads = getLeads();
    setLeads(storedLeads);
    if (storedLeads[0]) {
      setSelectedLeadId(storedLeads[0].id);
    }
  }, []);

  const selectedLead = useMemo(
    () => leads.find((lead) => lead.id === selectedLeadId) ?? leads[0],
    [leads, selectedLeadId],
  );

  const stats = useMemo(() => computeLeadStats(leads), [leads]);

  function onStatusChange(leadId: string, status: LeadStatus) {
    const updated = updateLeadStatus(leadId, status);
    setLeads(updated);
  }

  return (
    <main className="devisia-container py-6 sm:py-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.1em] text-[#6d28d9]">Dashboard</p>
          <h1 className="mt-1 text-3xl font-semibold text-[#1e1b4b]">Leads capturés par DevisIA</h1>
          <p className="mt-2 text-sm text-[#4c1d95]">
            Suivez vos demandes qualifiées, consultez les conversations et récupérez les devis PDF.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#c4b5fd] bg-white px-4 py-2 text-sm font-semibold text-[#5b21b6] transition-colors duration-200 hover:bg-[#f5f3ff]"
          >
            <ArrowLeft className="h-4 w-4" />
            Accueil
          </Link>
          <Link
            href="/demo"
            className="inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-[#06b6d4] px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0891b2]"
          >
            Nouvelle démo
          </Link>
        </div>
      </header>

      <section className="mb-6 grid gap-3 sm:grid-cols-3">
        <article className="devisia-surface rounded-2xl p-4">
          <p className="text-sm text-[#4c1d95]">Total leads</p>
          <p className="mt-1 text-3xl font-semibold text-[#1e1b4b]">{stats.total}</p>
        </article>
        <article className="devisia-surface rounded-2xl p-4">
          <p className="text-sm text-[#4c1d95]">Cette semaine</p>
          <p className="mt-1 flex items-center gap-2 text-3xl font-semibold text-[#1e1b4b]">
            {stats.thisWeek}
            <span className="rounded-md bg-[#ecfeff] px-2 py-1 text-xs font-semibold text-[#0e7490]">
              <CalendarDays className="mr-1 inline h-3.5 w-3.5" />
              7 jours
            </span>
          </p>
        </article>
        <article className="devisia-surface rounded-2xl p-4">
          <p className="text-sm text-[#4c1d95]">Taux de conversion</p>
          <p className="mt-1 flex items-center gap-2 text-3xl font-semibold text-[#1e1b4b]">
            {stats.conversionRate}%
            <TrendingUp className="h-5 w-5 text-[#06b6d4]" />
          </p>
        </article>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <div className="devisia-surface rounded-2xl p-3 sm:p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#1e1b4b]">Pipeline des demandes</h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#ede9fe] px-3 py-1 text-xs font-semibold text-[#5b21b6]">
              <Funnel className="h-3.5 w-3.5" />
              {leads.length} entrées
            </span>
          </div>
          <div className="space-y-2">
            {leads.map((lead) => (
              <button
                key={lead.id}
                type="button"
                onClick={() => setSelectedLeadId(lead.id)}
                className={`w-full cursor-pointer rounded-xl border p-3 text-left transition-colors duration-200 ${
                  selectedLead?.id === lead.id
                    ? "border-[#7c3aed] bg-[#f5f3ff]"
                    : "border-[#ddd6fe] bg-white hover:bg-[#faf5ff]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-[#1e1b4b]">{lead.qualification.name}</p>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusColor(lead.status)}`}
                  >
                    {lead.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#4c1d95]">{lead.qualification.projectType}</p>
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#6d28d9]">
                  <span>{lead.qualification.budget}</span>
                  <span>{formatDate(lead.createdAt)}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="devisia-surface rounded-2xl p-4 sm:p-5">
          {selectedLead ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ddd6fe] pb-4">
                <div>
                  <h2 className="text-xl font-semibold text-[#1e1b4b]">{selectedLead.qualification.name}</h2>
                  <p className="text-sm text-[#4c1d95]">{selectedLead.qualification.projectType}</p>
                </div>
                <select
                  value={selectedLead.status}
                  onChange={(event) =>
                    onStatusChange(selectedLead.id, event.target.value as LeadStatus)
                  }
                  className="min-h-11 rounded-xl border border-[#c4b5fd] bg-white px-3 py-2 text-sm font-semibold text-[#5b21b6] outline-none"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4 grid gap-2 text-sm text-[#4c1d95] sm:grid-cols-2">
                <p className="inline-flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#6d28d9]" />
                  {selectedLead.qualification.email}
                </p>
                <p className="inline-flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[#6d28d9]" />
                  {selectedLead.qualification.phone}
                </p>
                <p className="inline-flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[#6d28d9]" />
                  Créé le {formatDate(selectedLead.createdAt)}
                </p>
                <p className="inline-flex items-center gap-2">
                  <UserRound className="h-4 w-4 text-[#6d28d9]" />
                  Délai: {selectedLead.qualification.timeline}
                </p>
              </div>

              <div className="mt-5 rounded-xl border border-[#ddd6fe] bg-white p-3">
                <h3 className="text-sm font-semibold text-[#1e1b4b]">Conversation</h3>
                <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
                  {selectedLead.conversation.map((message) => (
                    <article
                      key={message.id}
                      className={`rounded-lg px-3 py-2 text-sm ${
                        message.role === "user"
                          ? "ml-8 bg-[#7c3aed] text-white"
                          : "mr-8 border border-[#e9d5ff] bg-[#faf5ff] text-[#4c1d95]"
                      }`}
                    >
                      <p>{message.text}</p>
                    </article>
                  ))}
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-[#ddd6fe] bg-white p-3">
                <h3 className="text-sm font-semibold text-[#1e1b4b]">Devis généré</h3>
                <p className="mt-2 text-sm text-[#4c1d95]">{selectedLead.quote.summary}</p>
                <ul className="mt-3 space-y-1.5 text-sm text-[#4c1d95]">
                  {selectedLead.quote.lines.map((line) => (
                    <li key={line.label} className="flex items-center justify-between gap-2">
                      <span>{line.label}</span>
                      <strong className="text-[#1e1b4b]">{formatCurrency(line.amount)}</strong>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 border-t border-[#ddd6fe] pt-3 text-sm font-semibold text-[#1e1b4b]">
                  Total: {formatCurrency(selectedLead.quote.total)}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadQuotePdf(selectedLead.qualification, selectedLead.quote)
                  }
                  className="mt-4 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#06b6d4] px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0891b2]"
                >
                  <Download className="h-4 w-4" />
                  Télécharger le devis PDF
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-[#4c1d95]">Aucun lead disponible.</p>
          )}
        </div>
      </section>
    </main>
  );
}
