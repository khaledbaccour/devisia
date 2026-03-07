import Link from "next/link";
import {
  BrainCircuit,
  ChartColumnIncreasing,
  FileBadge2,
  ShieldCheck,
} from "lucide-react";

import { DevisiaChatbot } from "@/components/chatbot/devisia-chatbot";

type Props = {
  params: Promise<{ locale: string }>;
};

const features = [
  {
    title: "Qualification intelligente",
    description:
      "Le bot adapte ses questions en temps réel avec Gemini pour identifier les projets les plus rentables.",
    icon: BrainCircuit,
  },
  {
    title: "Devis PDF instantané",
    description:
      "Chaque conversation produit une proposition claire et téléchargeable, prête à être envoyée au prospect.",
    icon: FileBadge2,
  },
  {
    title: "Pipeline de leads structuré",
    description:
      "Retrouver vos leads dans un tableau de bord lisible avec statut, budget et historique conversationnel.",
    icon: ChartColumnIncreasing,
  },
  {
    title: "Déploiement sans friction",
    description:
      "Ajoutez DevisIA en widget sur votre site et commencez à capter des demandes qualifiées en moins d'une heure.",
    icon: ShieldCheck,
  },
];

const pricing = [
  {
    name: "Gratuit",
    price: "0 EUR",
    subtitle: "Pour valider votre marché",
    features: ["30 conversations/mois", "1 modèle de devis PDF", "Support email"],
    highlighted: false,
  },
  {
    name: "Pro",
    price: "39 EUR/mois",
    subtitle: "Pour les PME en croissance",
    features: [
      "Conversations illimitées",
      "Questions IA avancées",
      "Dashboard complet",
      "Export des leads",
    ],
    highlighted: true,
  },
  {
    name: "Entreprise",
    price: "Sur devis",
    subtitle: "Pour équipes multi-sites",
    features: [
      "Multi-utilisateurs",
      "Connexion CRM",
      "SLA prioritaire",
      "Accompagnement onboarding",
    ],
    highlighted: false,
  },
];

export default async function Home({ params }: Props) {
  const { locale } = await params;
  const lang = locale || "fr";

  return (
    <main className="pb-16">
      <section className="devisia-container pt-5 sm:pt-6">
        <nav className="devisia-surface sticky top-4 z-30 flex items-center justify-between rounded-2xl px-3 py-2.5 backdrop-blur-md sm:px-5">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7c3aed] text-white">
              <BrainCircuit className="h-4 w-4" />
            </span>
            <span className="text-lg font-semibold text-[#1e1b4b]">DevisIA</span>
          </Link>
          <div className="hidden items-center gap-5 text-sm font-semibold text-[#4c1d95] md:flex">
            <a href="#fonctionnalites" className="transition-opacity hover:opacity-70">
              Fonctionnalités
            </a>
            <a href="#tarifs" className="transition-opacity hover:opacity-70">
              Tarifs
            </a>
            <Link href="/dashboard" className="transition-opacity hover:opacity-70">
              Dashboard
            </Link>
          </div>
          <Link
            href="/demo"
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-[#06b6d4] px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0891b2]"
          >
            Essayer gratuitement
          </Link>
        </nav>
      </section>

      <section className="devisia-container mt-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <span className="inline-flex rounded-full border border-[#c4b5fd] bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.11em] text-[#6d28d9]">
            Assistant IA pour TPE & PME françaises
          </span>
          <h1 className="mt-5 text-4xl leading-tight font-semibold text-[#1e1b4b] sm:text-5xl">
            Transformez vos visiteurs en clients qualifiés
          </h1>
          <p className="mt-5 max-w-xl text-lg text-[#4c1d95]">
            DevisIA qualifie vos prospects, adapte ses questions avec Gemini et génère un devis
            PDF prêt à envoyer. Vous captez plus de leads sérieux sans perdre du temps.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/demo"
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-[#7c3aed] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#6d28d9]"
            >
              Lancer la démo
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-[#c4b5fd] bg-white px-5 py-2.5 text-sm font-semibold text-[#5b21b6] transition-colors duration-200 hover:bg-[#f5f3ff]"
            >
              Voir le dashboard
            </Link>
          </div>
          <div className="mt-8 grid gap-3 text-sm text-[#4c1d95] sm:grid-cols-3">
            <article className="devisia-surface rounded-xl p-3">
              <p className="text-2xl font-semibold text-[#7c3aed]">+43%</p>
              <p>de leads qualifiés</p>
            </article>
            <article className="devisia-surface rounded-xl p-3">
              <p className="text-2xl font-semibold text-[#7c3aed]">2 min</p>
              <p>pour créer un devis</p>
            </article>
            <article className="devisia-surface rounded-xl p-3">
              <p className="text-2xl font-semibold text-[#7c3aed]">24/7</p>
              <p>qualification automatisée</p>
            </article>
          </div>
        </div>

        <aside className="devisia-surface rounded-3xl p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-[#4c1d95]">Aperçu en direct</p>
            <Link href="/demo" className="text-sm font-semibold text-[#06b6d4] hover:underline">
              Plein écran
            </Link>
          </div>
          <DevisiaChatbot variant="embedded" className="h-[580px]" />
        </aside>
      </section>

      <section id="fonctionnalites" className="devisia-container mt-16">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.1em] text-[#6d28d9]">
              Pourquoi DevisIA
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-[#1e1b4b]">
              Pensé pour les indépendants et petites équipes
            </h2>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {features.map((feature) => (
            <article key={feature.title} className="devisia-surface rounded-2xl p-5">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#ede9fe] text-[#6d28d9]">
                <feature.icon className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-semibold text-[#1e1b4b]">{feature.title}</h3>
              <p className="mt-2 text-sm text-[#4c1d95]">{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="tarifs" className="devisia-container mt-16">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.1em] text-[#6d28d9]">Tarifs</p>
          <h2 className="mt-2 text-3xl font-semibold text-[#1e1b4b]">
            Une offre claire pour chaque étape de votre croissance
          </h2>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {pricing.map((tier) => (
            <article
              key={tier.name}
              className={`rounded-2xl border p-5 ${
                tier.highlighted
                  ? "border-[#7c3aed] bg-white"
                  : "border-[#ddd6fe] bg-white/75"
              }`}
            >
              <p className="text-sm font-semibold text-[#6d28d9]">{tier.name}</p>
              <p className="mt-2 text-3xl font-semibold text-[#1e1b4b]">{tier.price}</p>
              <p className="mt-1 text-sm text-[#4c1d95]">{tier.subtitle}</p>
              <ul className="mt-4 space-y-2 text-sm text-[#4c1d95]">
                {tier.features.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#7c3aed]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className={`mt-6 inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition-colors duration-200 ${
                  tier.highlighted
                    ? "bg-[#7c3aed] text-white hover:bg-[#6d28d9]"
                    : "bg-[#f5f3ff] text-[#6d28d9] hover:bg-[#ede9fe]"
                }`}
              >
                Choisir {tier.name}
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="devisia-container mt-16">
        <div className="rounded-3xl border border-[#c4b5fd] bg-gradient-to-r from-[#ede9fe] via-white to-[#ecfeff] p-6 sm:p-9">
          <h2 className="text-3xl font-semibold text-[#1e1b4b]">
            Activez votre assistant DevisIA dès aujourd'hui
          </h2>
          <p className="mt-2 max-w-2xl text-[#4c1d95]">
            Déployez un chatbot de qualification en quelques minutes, récoltez des leads exploitables et
            envoyez des devis automatiquement.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/demo"
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-[#06b6d4] px-5 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0891b2]"
            >
              Essayer gratuitement
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-[#7c3aed] px-5 py-2 text-sm font-semibold text-[#6d28d9] transition-colors duration-200 hover:bg-white"
            >
              Voir un exemple de dashboard
            </Link>
          </div>
        </div>
      </section>

      <footer className="devisia-container mt-12 border-t border-[#ddd6fe] pt-6 text-sm text-[#4c1d95]">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8">
          <p>© {new Date().getFullYear()} DevisIA. Tous droits réservés.</p>
          <div className="flex items-center gap-4">
            <a href="#fonctionnalites" className="hover:underline">
              Fonctionnalités
            </a>
            <a href="#tarifs" className="hover:underline">
              Tarifs
            </a>
            <Link href="/demo" className="hover:underline">
              Démo
            </Link>
            <Link href="/dashboard" className="hover:underline">
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
