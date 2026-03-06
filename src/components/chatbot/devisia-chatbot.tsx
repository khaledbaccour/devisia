"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  CheckCircle2,
  Download,
  Loader2,
  SendHorizonal,
  Sparkles,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

import { downloadQuotePdf, formatCurrency } from "@/lib/pdf";
import { addLead } from "@/lib/storage";
import { ChatApiResponse, ChatMessage, LeadRecord, QualificationData } from "@/types/devisia";

type ChatbotVariant = "embedded" | "fullscreen";
type RequiredField = keyof Pick<
  QualificationData,
  "projectType" | "budget" | "timeline" | "name" | "email" | "phone" | "details"
>;

interface QuestionConfig {
  field: RequiredField;
  question: string;
  placeholder: string;
  quickReplies?: string[];
  validate?: (value: string) => boolean;
  validationMessage?: string;
}

interface DevisiaChatbotProps {
  variant?: ChatbotVariant;
  className?: string;
  onLeadCaptured?: (lead: LeadRecord) => void;
}

const MAX_AI_QUESTIONS = 2;

const requiredQuestions: QuestionConfig[] = [
  {
    field: "projectType",
    question: "Super. Quel type de projet souhaitez-vous lancer ?",
    placeholder: "Ex: Refonte de site vitrine",
    quickReplies: [
      "Refonte de site vitrine",
      "Automatisation de devis",
      "Génération de leads",
      "Chatbot SAV",
    ],
  },
  {
    field: "budget",
    question: "Quel budget prévoyez-vous pour ce projet ?",
    placeholder: "Sélectionnez ou précisez votre budget",
    quickReplies: [
      "Moins de 1 000 EUR",
      "1 000 - 3 000 EUR",
      "3 000 - 7 000 EUR",
      "7 000 - 15 000 EUR",
      "Plus de 15 000 EUR",
    ],
  },
  {
    field: "timeline",
    question: "Quel délai cible avez-vous en tête ?",
    placeholder: "Ex: Dans les 2 semaines",
    quickReplies: [
      "Cette semaine",
      "Dans les 2 semaines",
      "Sous 30 jours",
      "Sous 60 jours",
    ],
  },
  {
    field: "name",
    question: "Parfait. Quel est votre nom et prénom ?",
    placeholder: "Ex: Camille Martin",
  },
  {
    field: "email",
    question: "Quelle adresse email devons-nous utiliser pour vous envoyer le devis ?",
    placeholder: "Ex: contact@votresociete.fr",
    validate: (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
    validationMessage: "Merci de renseigner une adresse email valide.",
  },
  {
    field: "phone",
    question: "Pouvez-vous partager votre numéro de téléphone ?",
    placeholder: "Ex: 06 12 34 56 78",
    validate: (value: string) => /^\+?[0-9\s.-]{8,20}$/.test(value.trim()),
    validationMessage: "Merci de renseigner un numéro de téléphone valide.",
  },
  {
    field: "details",
    question: "Dernière précision: quel objectif concret voulez-vous atteindre ?",
    placeholder: "Ex: Doubler les demandes qualifiées en 3 mois",
  },
];

const initialQualification: QualificationData = {
  projectType: "",
  budget: "",
  timeline: "",
  name: "",
  email: "",
  phone: "",
  details: "",
  followUps: [],
};

function nowIso() {
  return new Date().toISOString();
}

function createMessage(role: "bot" | "user", text: string): ChatMessage {
  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${role}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    role,
    text,
    timestamp: nowIso(),
  };
}

function formatTime(timestamp: string) {
  return new Date(timestamp).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function cx(...values: Array<string | undefined | false>) {
  return values.filter(Boolean).join(" ");
}

export function DevisiaChatbot({
  variant = "embedded",
  className,
  onLeadCaptured,
}: DevisiaChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [qualification, setQualification] = useState<QualificationData>(initialQualification);
  const [step, setStep] = useState(0);
  const [typing, setTyping] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [askedAiQuestions, setAskedAiQuestions] = useState<string[]>([]);
  const [followUps, setFollowUps] = useState<string[]>([]);
  const [completedLead, setCompletedLead] = useState<LeadRecord | null>(null);

  const chatRef = useRef<HTMLDivElement | null>(null);
  const initializedRef = useRef(false);

  const currentQuestion = requiredQuestions[step] ?? null;
  const completed = completedLead !== null;
  const isAiPhase = step >= requiredQuestions.length && !completed;

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      const welcome = createMessage(
        "bot",
        "Bonjour, je suis DevisIA. En moins de 2 minutes, je vais qualifier votre besoin et préparer un devis PDF.",
      );

      const firstQuestion = createMessage("bot", requiredQuestions[0].question);
      setMessages([welcome, firstQuestion]);
      return;
    }
  }, []);

  useEffect(() => {
    const node = chatRef.current;
    if (!node) {
      return;
    }

    node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  const inputPlaceholder = useMemo(() => {
    if (completed) {
      return "Qualification terminée";
    }
    if (isAiPhase) {
      return "Décrivez votre besoin avec précision";
    }
    return currentQuestion?.placeholder ?? "Votre réponse";
  }, [completed, currentQuestion, isAiPhase]);

  async function askBot(question: string) {
    setTyping(true);
    await new Promise((resolve) => setTimeout(resolve, 700));
    const botMessage = createMessage("bot", question);
    setMessages((prev) => [...prev, botMessage]);
    setTyping(false);
  }

  async function requestAiQuestion(
    nextMessages: ChatMessage[],
    nextQualification: QualificationData,
    previousQuestions: string[],
  ): Promise<string> {
    const fallback =
      previousQuestions.length === 0
        ? "Pouvez-vous préciser le principal blocage qui vous empêche d'atteindre cet objectif aujourd'hui ?"
        : "S'il fallait prioriser une seule fonctionnalité au lancement, laquelle choisiriez-vous ?";

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: nextMessages,
          qualification: nextQualification,
          previousQuestions,
        }),
      });

      if (!response.ok) {
        return fallback;
      }

      const data = (await response.json()) as ChatApiResponse;
      return data.question || fallback;
    } catch {
      return fallback;
    }
  }

  async function completeQualification(
    nextMessages: ChatMessage[],
    nextQualification: QualificationData,
  ) {
    const completedQualification: QualificationData = {
      ...nextQualification,
      followUps,
    };

    const lead = addLead({
      qualification: completedQualification,
      conversation: nextMessages,
      status: "Nouveau",
    });

    setCompletedLead(lead);
    onLeadCaptured?.(lead);

    const botSummary = createMessage(
      "bot",
      `Merci ${lead.qualification.name}, votre devis prévisionnel est prêt (${formatCurrency(
        lead.quote.total,
      )}). Vous pouvez le télécharger juste en dessous.`,
    );

    setMessages((prev) => [...prev, botSummary]);
  }

  async function processUserAnswer(answer: string) {
    const trimmed = answer.trim();
    if (!trimmed || typing || sending || completed) {
      return;
    }

    setSending(true);
    setErrorText("");

    const userMessage = createMessage("user", trimmed);
    const messageWithUser = [...messages, userMessage];
    setMessages(messageWithUser);
    setInputValue("");

    if (isAiPhase) {
      const updatedFollowUps = [...followUps, trimmed];
      setFollowUps(updatedFollowUps);

      const canAskAnother = askedAiQuestions.length < MAX_AI_QUESTIONS;

      if (canAskAnother) {
        const nextQualification = { ...qualification, followUps: updatedFollowUps };
        const aiQuestion = await requestAiQuestion(
          messageWithUser,
          nextQualification,
          askedAiQuestions,
        );

        setAskedAiQuestions((prev) => [...prev, aiQuestion]);
        await askBot(aiQuestion);
      } else {
        await completeQualification(messageWithUser, {
          ...qualification,
          followUps: updatedFollowUps,
        });
      }

      setSending(false);
      return;
    }

    if (!currentQuestion) {
      setSending(false);
      return;
    }

    if (currentQuestion.validate && !currentQuestion.validate(trimmed)) {
      setMessages((prev) => prev.slice(0, -1));
      setInputValue(trimmed);
      setErrorText(currentQuestion.validationMessage ?? "Champ invalide.");
      setSending(false);
      return;
    }

    const updatedQualification = {
      ...qualification,
      [currentQuestion.field]: trimmed,
    } as QualificationData;

    setQualification(updatedQualification);
    const nextStep = step + 1;
    setStep(nextStep);

    if (nextStep < requiredQuestions.length) {
      await askBot(requiredQuestions[nextStep].question);
      setSending(false);
      return;
    }

    const aiQuestion = await requestAiQuestion(
      messageWithUser,
      updatedQualification,
      askedAiQuestions,
    );

    setAskedAiQuestions([aiQuestion]);
    await askBot(aiQuestion);
    setSending(false);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void processUserAnswer(inputValue);
  }

  return (
    <section
      className={cx(
        "devisia-surface relative overflow-hidden rounded-2xl",
        variant === "fullscreen" ? "h-[calc(100vh-8rem)]" : "h-[640px]",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#a78bfa1f] to-transparent" />

      <header className="relative z-10 flex items-center justify-between border-b border-[#ddd6fe] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7c3aed] text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-[#1e1b4b]">Assistant DevisIA</p>
            <p className="text-xs text-[#4c1d95]">Qualification IA en direct</p>
          </div>
        </div>
        <div className="rounded-full bg-[#ecfeff] px-3 py-1 text-xs font-semibold text-[#0e7490]">
          En ligne
        </div>
      </header>

      <div ref={chatRef} className="relative z-10 h-[calc(100%-11.25rem)] overflow-y-auto px-3 py-4 sm:px-5">
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {messages.map((message) => (
              <motion.article
                key={message.id}
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className={cx(
                  "flex",
                  message.role === "user" ? "justify-end" : "justify-start",
                )}
              >
                <div
                  className={cx(
                    "max-w-[88%] rounded-2xl px-4 py-2.5 text-sm sm:max-w-[78%]",
                    message.role === "user"
                      ? "rounded-tr-md bg-[#7c3aed] text-white"
                      : "rounded-tl-md border border-[#e9d5ff] bg-white text-[#1e1b4b]",
                  )}
                >
                  <div className="mb-1 flex items-center gap-2">
                    {message.role === "bot" ? (
                      <Bot className="h-3.5 w-3.5 text-[#7c3aed]" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5 text-white/80" />
                    )}
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] opacity-75">
                      {message.role === "bot" ? "DevisIA" : "Vous"}
                    </p>
                  </div>
                  <p>{message.text}</p>
                  <p
                    className={cx(
                      "mt-1 text-right text-[10px] opacity-65",
                      message.role === "bot" ? "text-[#4c1d95]" : "text-white/80",
                    )}
                  >
                    {formatTime(message.timestamp)}
                  </p>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>

          {typing ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex justify-start"
            >
              <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-md border border-[#e9d5ff] bg-white px-4 py-3 text-[#7c3aed]">
                <span className="text-sm">DevisIA écrit</span>
                <div className="flex items-center gap-1">
                  {[0, 1, 2].map((index) => (
                    <motion.span
                      key={index}
                      className="h-1.5 w-1.5 rounded-full bg-[#7c3aed]"
                      animate={{ opacity: [0.2, 1, 0.2], y: [0, -2, 0] }}
                      transition={{
                        duration: 0.8,
                        repeat: Number.POSITIVE_INFINITY,
                        delay: index * 0.12,
                      }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          ) : null}
        </div>
      </div>

      <footer className="relative z-10 border-t border-[#ddd6fe] bg-white/70 p-3 backdrop-blur-sm sm:p-4">
        {completedLead ? (
          <div className="space-y-2 rounded-xl border border-[#c4b5fd] bg-[#f5f3ff] p-3">
            <p className="text-sm font-semibold text-[#4c1d95]">
              Devis généré pour {completedLead.qualification.name}
            </p>
            <p className="text-xs text-[#5b21b6]">Montant estimé: {formatCurrency(completedLead.quote.total)}</p>
            <button
              type="button"
              onClick={() =>
                downloadQuotePdf(completedLead.qualification, completedLead.quote)
              }
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#06b6d4] px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0891b2]"
            >
              <Download className="h-4 w-4" />
              Télécharger le PDF
            </button>
          </div>
        ) : (
          <form className="space-y-3" onSubmit={onSubmit}>
            {currentQuestion?.quickReplies && !isAiPhase ? (
              <div className="flex flex-wrap gap-2">
                {currentQuestion.quickReplies.map((reply) => (
                  <button
                    key={reply}
                    type="button"
                    className="min-h-11 cursor-pointer rounded-full border border-[#c4b5fd] bg-white px-3 py-1.5 text-xs font-semibold text-[#4c1d95] transition-colors duration-200 hover:border-[#7c3aed] hover:text-[#7c3aed]"
                    onClick={() => {
                      setInputValue(reply);
                      void processUserAnswer(reply);
                    }}
                    disabled={typing || sending}
                  >
                    {reply}
                  </button>
                ))}
              </div>
            ) : null}

            <div className="flex items-end gap-2">
              <label htmlFor="chat-input" className="sr-only">
                Votre réponse
              </label>
              <input
                id="chat-input"
                type="text"
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                placeholder={inputPlaceholder}
                disabled={typing || sending || completed}
                className="min-h-11 flex-1 rounded-xl border border-[#c4b5fd] bg-white px-4 py-2 text-sm text-[#1e1b4b] outline-none transition-colors duration-200 placeholder:text-[#7e69ab] focus:border-[#7c3aed]"
              />
              <button
                type="submit"
                disabled={typing || sending || !inputValue.trim()}
                className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-xl bg-[#7c3aed] text-white transition-colors duration-200 hover:bg-[#6d28d9] disabled:cursor-not-allowed disabled:opacity-55"
                aria-label="Envoyer la réponse"
              >
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <SendHorizonal className="h-4 w-4" />}
              </button>
            </div>
            {errorText ? <p className="text-xs text-[#dc2626]">{errorText}</p> : null}
          </form>
        )}
      </footer>
    </section>
  );
}
