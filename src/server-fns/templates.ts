import { createServerFn } from "@tanstack/react-start";
import { templates } from "~/data/templates";

export const getTemplates = createServerFn({ method: "GET" }).handler(async () => {
  return templates;
});
