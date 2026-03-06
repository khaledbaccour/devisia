import Link from "next/link";
import { ArrowLeft, MonitorSmartphone } from "lucide-react";

import { DevisiaChatbot } from "@/components/chatbot/devisia-chatbot";

export default function DemoPage() {
  return (
    <main className="devisia-container py-6 sm:py-8">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.1em] text-[#6d28d9]">Mode démo</p>
          <h1 className="mt-1 text-3xl font-semibold text-[#1e1b4b]">Expérience chatbot plein écran</h1>
          <p className="mt-2 text-sm text-[#4c1d95]">
            Simulez un parcours complet de qualification puis générez un devis PDF téléchargeable.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#c4b5fd] bg-white px-4 py-2 text-sm font-semibold text-[#5b21b6] transition-colors duration-200 hover:bg-[#f5f3ff]"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour accueil
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#06b6d4] px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0891b2]"
          >
            <MonitorSmartphone className="h-4 w-4" />
            Voir les leads
          </Link>
        </div>
      </header>

      <DevisiaChatbot variant="fullscreen" />
    </main>
  );
}
