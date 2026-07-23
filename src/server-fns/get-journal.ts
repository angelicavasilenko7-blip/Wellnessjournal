import { createServerFn } from "@tanstack/react-start";
import { getJournal } from "~/data/journal-store";
import type { JournalContent } from "~/types";

interface GetJournalRequest {
  journalId: string;
}

interface GetJournalResponse {
  journal: JournalContent | null;
}

export const getJournalById = createServerFn({ method: "GET" })
  .validator((data: unknown) => data as GetJournalRequest)
  .handler(async ({ data }): Promise<GetJournalResponse> => {
    const journal = getJournal(data.journalId);
    return { journal: journal ?? null };
  });
