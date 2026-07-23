import { createServerFn } from "@tanstack/react-start";
import OpenAI from "openai";
import { getTemplateById, getQuestionsForTemplate } from "~/data/templates";
import { getPromptForTemplate } from "~/data/prompts";
import { storeJournal } from "~/data/journal-store";
import type { GenerateRequest, GenerateResponse, JournalContent } from "~/types";

/**
 * Build a user message that includes the template name and all the user's
 * questionnaire answers formatted for the AI to work with.
 */
function buildUserMessage(
  templateName: string,
  answers: GenerateRequest["answers"],
  templateId: string,
): string {
  const questions = getQuestionsForTemplate(templateId);
  const questionMap = new Map(questions.map((q) => [q.id, q.text]));

  const answerLines = answers
    .filter((a) => a.answer.trim() !== "")
    .map((a) => {
      const questionText = questionMap.get(a.questionId) ?? a.questionId;
      return `- ${questionText}: ${a.answer}`;
    });

  return `Create a personalized "${templateName}" wellness journal based on these questionnaire answers:

${answerLines.join("\n")}

Make the journal feel truly personalized — reference specific details from the answers above.`;
}

/**
 * Fallback journal content returned when the AI call fails.
 * Provides a usable journal rather than crashing.
 */
function fallbackJournal(templateName: string): JournalContent {
  return {
    title: `Your ${templateName} Journal`,
    subtitle: "A personalized wellness companion",
    templateName,
    sections: [
      {
        heading: "Welcome",
        content:
          "We hit a snag generating your personalized journal. Here's a thoughtful template to get you started while we sort things out.",
        prompts: [
          "What are you grateful for in this moment?",
          "How do you want to feel by the end of today?",
          "What's one kind thing you can do for yourself?",
        ],
      },
      {
        heading: "Daily Reflection",
        content: "Use this space to check in with yourself.",
        prompts: [
          "How is your energy level right now?",
          "What's one thing on your mind?",
          "What would make today feel meaningful?",
        ],
      },
      {
        heading: "Looking Forward",
        content: "Set a gentle intention for what's ahead.",
        prompts: [
          "What's one small goal for tomorrow?",
          "Who or what supports you right now?",
          "What are you looking forward to?",
        ],
      },
    ],
  };
}

export const generateJournal = createServerFn({ method: "POST" })
  .validator((data: unknown) => data as GenerateRequest)
  .handler(async ({ data }): Promise<GenerateResponse> => {
    const { templateId, answers } = data;
    const template = getTemplateById(templateId);
    const templateName = template?.name ?? "Wellness";

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      const journal: JournalContent = {
        title: `Your ${templateName} Journal`,
        subtitle: "AI generation unavailable — using template defaults",
        templateName,
        sections: [
            {
              heading: "Welcome & Intention",
              content:
                "The AI journal generator is not configured yet. Please set the OPENAI_API_KEY environment variable to enable personalized journal generation. Until then, here are some universal prompts to get started.",
              prompts: [
                "What intention would you like to set for this journal?",
                "How are you feeling right now, in this moment?",
                "What's one thing you're grateful for today?",
              ],
            },
            {
              heading: "Daily Check-In",
              content: "Start each day with a clear picture of where you are.",
              prompts: [
                "How did you sleep last night?",
                "What is your energy level today (1–10)?",
                "What's one thing you're looking forward to?",
              ],
            },
            {
              heading: "Deep Reflection",
              content: "Go deeper into the patterns shaping your experience.",
              prompts: [
                "What challenge is most present in your mind today?",
                "What would you tell a close friend who felt this way?",
                "What is one small step you can take toward easing this?",
              ],
            },
            {
              heading: "Growth & Gratitude",
              content: "Celebrate progress and cultivate gratitude.",
              prompts: [
                "What went well today or this week?",
                "What are three things you appreciate about yourself?",
                "What did you learn about yourself recently?",
              ],
            },
            {
              heading: "Looking Ahead",
              content: "Set yourself up for a positive tomorrow.",
              prompts: [
                "What is your top priority for tomorrow?",
                "How can you be kind to yourself in the coming days?",
                "What support might you need, and who can you reach out to?",
              ],
            },
          ],
      };
      const journalId = storeJournal(journal);
      return { success: true, journal, journalId };
    }

    try {
      const openai = new OpenAI({ apiKey });
      const systemPrompt = getPromptForTemplate(templateId);
      const userMessage = buildUserMessage(templateName, answers, templateId);

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_tokens: 2000,
      });

      const raw = completion.choices[0]?.message?.content;
      if (!raw) {
        throw new Error("Empty response from AI");
      }

      const parsed = JSON.parse(raw) as JournalContent;

      // Basic validation: ensure required fields exist
      if (
        !parsed.title ||
        !parsed.subtitle ||
        !parsed.sections ||
        !Array.isArray(parsed.sections) ||
        parsed.sections.length === 0
      ) {
        throw new Error("AI response missing required fields");
      }

      // Ensure templateName is correct
      parsed.templateName = templateName;

      // Validate each section has required fields
      for (const section of parsed.sections) {
        if (
          !section.heading ||
          !section.content ||
          !section.prompts ||
          !Array.isArray(section.prompts)
        ) {
          throw new Error("AI response section missing required fields");
        }
      }

      return { success: true, journal: parsed, journalId: storeJournal(parsed) };
    } catch (error) {
      console.error("AI journal generation failed:", error);
      const fallback = fallbackJournal(templateName);
      return { success: true, journal: fallback, journalId: storeJournal(fallback) };
    }
  });
