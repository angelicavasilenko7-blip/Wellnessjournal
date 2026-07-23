import type { Template, Question } from "~/types";

export const templates: Template[] = [
  {
    id: "general-wellness",
    name: "General Wellness",
    emoji: "🌿",
    description:
      "Daily holistic wellness journaling for mind, body, and spirit.",
    questionIds: [
      "q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "q9", "q10",
      "q_gw_1", "q_gw_2", "q_gw_3",
    ],
  },
  {
    id: "burnout-recovery",
    name: "Burnout Recovery",
    emoji: "🕯️",
    description:
      "Guided recovery and resilience prompts to help you heal and rebuild.",
    questionIds: [
      "q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "q9", "q10",
      "q_br_1", "q_br_2", "q_br_3",
    ],
  },
  {
    id: "healthcare-heroes",
    name: "Healthcare Heroes",
    emoji: "🩺",
    description:
      "Tailored for EMTs, paramedics, and nurses — wellness that fits your shift.",
    questionIds: [
      "q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "q9", "q10",
      "q_hh_1", "q_hh_2", "q_hh_3",
    ],
  },
  {
    id: "mental-health",
    name: "Mental Health",
    emoji: "🧠",
    description:
      "Therapeutic self-reflection framework grounded in evidence-based practice.",
    questionIds: [
      "q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "q9", "q10",
      "q_mh_1", "q_mh_2", "q_mh_3",
    ],
  },
  {
    id: "productivity",
    name: "Productivity",
    emoji: "⚡",
    description:
      "Focus, goals, and mindful productivity — journal your way to better output.",
    questionIds: [
      "q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "q9", "q10",
      "q_pr_1", "q_pr_2", "q_pr_3",
    ],
  },
];

export const questions: Question[] = [
  // --- Base questions (all templates) ---
  {
    id: "q1",
    text: "How would you describe your current stress level?",
    type: "select",
    options: ["Low — feeling calm", "Moderate — manageable", "High — noticeably tense", "Severe — overwhelming"],
    placeholder: "Select your stress level",
  },
  {
    id: "q2",
    text: "How many hours of quality sleep do you typically get?",
    type: "select",
    options: ["Less than 5 hours", "5–6 hours", "7–8 hours", "More than 8 hours"],
    placeholder: "Select your sleep range",
  },
  {
    id: "q3",
    text: "How often do you make time for self-reflection?",
    type: "select",
    options: ["Rarely or never", "A few times a month", "Once or twice a week", "Daily"],
    placeholder: "Select frequency",
  },
  {
    id: "q4",
    text: "What area of your life needs the most attention right now?",
    type: "select",
    options: ["Physical health", "Emotional well-being", "Relationships", "Career / purpose", "Daily habits"],
    placeholder: "Select focus area",
  },
  {
    id: "q5",
    text: "What brings you the most joy or fulfillment?",
    type: "textarea",
    placeholder: "Describe what lights you up...",
  },
  {
    id: "q6",
    text: "What is your biggest challenge or obstacle at the moment?",
    type: "textarea",
    placeholder: "Share what's holding you back...",
  },
  {
    id: "q7",
    text: "On a scale of 1–10, how satisfied are you with your current daily routine?",
    type: "scale",
    options: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
    placeholder: "Pick a number",
  },
  {
    id: "q8",
    text: "How would you like to feel three months from now?",
    type: "textarea",
    placeholder: "Describe your desired state...",
  },
  {
    id: "q9",
    text: "What support systems do you currently have in place?",
    type: "select",
    options: [
      "Close friends or family",
      "Therapist or coach",
      "Support groups",
      "Self-guided (books, apps, etc.)",
      "Limited support right now",
    ],
    placeholder: "Select what applies",
  },
  {
    id: "q10",
    text: "What's one small change you'd like to make starting this week?",
    type: "textarea",
    placeholder: "Name one actionable change...",
  },

  // --- General Wellness specific ---
  {
    id: "q_gw_1",
    text: "How would you describe your relationship with your body right now?",
    type: "select",
    options: ["Connected and grateful", "Neutral", "Strained or disconnected", "I'd rather not say"],
    placeholder: "Select how you feel",
  },
  {
    id: "q_gw_2",
    text: "Which wellness practice would you most like to build a habit around?",
    type: "select",
    options: ["Morning routine / ritual", "Movement or exercise", "Mindfulness or meditation", "Nutrition and hydration", "Digital detox / rest"],
    placeholder: "Select a practice",
  },
  {
    id: "q_gw_3",
    text: "What does 'feeling well' look and feel like for you personally?",
    type: "textarea",
    placeholder: "Describe your vision of wellness...",
  },

  // --- Burnout Recovery specific ---
  {
    id: "q_br_1",
    text: "How long have you been feeling burned out or depleted?",
    type: "select",
    options: ["Weeks", "Months", "Over a year", "I'm not sure — it crept up on me"],
    placeholder: "Select timeframe",
  },
  {
    id: "q_br_2",
    text: "What activities — even small ones — help you feel even slightly restored?",
    type: "textarea",
    placeholder: "List anything that helps, no matter how small...",
  },
  {
    id: "q_br_3",
    text: "Is there a boundary you've been wanting to set but haven't been able to?",
    type: "textarea",
    placeholder: "Describe the boundary and what's holding you back...",
  },

  // --- Healthcare Heroes specific ---
  {
    id: "q_hh_1",
    text: "How many shifts did you work this past week?",
    type: "select",
    options: ["0–2 (light week)", "3–4 (typical)", "5+ (heavy week)", "I'm on call / variable schedule"],
    placeholder: "Select your schedule",
  },
  {
    id: "q_hh_2",
    text: "Rate your current level of compassion satisfaction — the sense of meaning you get from your work:",
    type: "select",
    options: ["High — I feel fulfilled by my work", "Moderate — some days are good", "Low — I'm struggling to find meaning", "Very low — I feel numb or disconnected"],
    placeholder: "Select your level",
  },
  {
    id: "q_hh_3",
    text: "Is there a recent call, patient, or situation that's been weighing on you?",
    type: "textarea",
    placeholder: "Optional — share only what feels okay to write about...",
  },

  // --- Mental Health specific ---
  {
    id: "q_mh_1",
    text: "How would you describe your overall mood over the past week?",
    type: "select",
    options: ["Mostly stable", "Up and down", "Generally low", "Highly variable or intense"],
    placeholder: "Select your mood pattern",
  },
  {
    id: "q_mh_2",
    text: "Are you currently working with a therapist or mental health professional?",
    type: "select",
    options: ["Yes, regularly", "Yes, occasionally", "Not currently, but I have before", "No, this is my first step"],
    placeholder: "Select what applies",
  },
  {
    id: "q_mh_3",
    text: "What coping strategies have you tried, and which ones actually help?",
    type: "textarea",
    placeholder: "Share what's worked for you — or what hasn't...",
  },

  // --- Productivity specific ---
  {
    id: "q_pr_1",
    text: "What is your biggest productivity challenge right now?",
    type: "select",
    options: ["Procrastination / getting started", "Distractions and interruptions", "Overcommitment / too many priorities", "Perfectionism / over-editing", "Energy management / burnout"],
    placeholder: "Select your challenge",
  },
  {
    id: "q_pr_2",
    text: "What's one big goal or project you'd love to make meaningful progress on?",
    type: "textarea",
    placeholder: "Describe the goal or project...",
  },
  {
    id: "q_pr_3",
    text: "When during the day do you feel most focused and productive?",
    type: "select",
    options: ["Early morning", "Late morning", "Afternoon", "Evening or night", "It varies a lot"],
    placeholder: "Select your peak time",
  },
];

export function getTemplateById(id: string): Template | undefined {
  return templates.find((t) => t.id === id);
}

export function getQuestionsForTemplate(templateId: string): Question[] {
  const template = getTemplateById(templateId);
  if (!template) return questions;
  return template.questionIds
    .map((qid) => questions.find((q) => q.id === qid))
    .filter((q): q is Question => q !== undefined);
}
