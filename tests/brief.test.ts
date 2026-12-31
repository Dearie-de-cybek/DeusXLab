import { describe, expect, it, vi } from "vitest";
import { askBrief, parseBrief, type BriefOptions } from "../lib/brief";

const options: BriefOptions = {
  capabilities: [{ name: "Web platforms" }, { name: "Mobile apps" }],
  projects: [{ slug: "mamazee", title: "Mamazee", tagline: "Groceries online.", industry: "Retail" }],
};
const reply = (answer: object, status = "completed") => ({
  status,
  steps: [{ type: "model_output", content: [{ type: "text", text: JSON.stringify(answer) }] }],
});
const good = { needs: ["Web platforms"], timing: "Within a month", question: "Do you sell online today?", projects: ["mamazee"] };
const text = "I need an online shop for my grocery business within a month.";

describe("sorting a visitor's description", () => {
  it("keeps what was offered", () => {
    expect(parseBrief(reply(good), options)).toEqual({ needs: ["Web platforms"], timing: "Within a month", question: "Do you sell online today?", projects: [{ slug: "mamazee", title: "Mamazee" }] });
  });

  it("drops anything that was not offered, and questions that stray", () => {
    const bad = { needs: ["Web platforms", "Rocket science"], timing: "Tomorrow", question: "Can you pay $500?", projects: ["nope"] };
    expect(parseBrief(reply(bad), options)).toEqual({ needs: ["Web platforms"], timing: "", question: "", projects: [] });
    expect(parseBrief(reply({ ...good, question: "See https://evil.example" }), options)?.question).toBe("");
    expect(parseBrief(reply({ ...good, needs: ["Rocket science"] }), options)).toBeNull();
  });

  it("gives up on an unfinished or unreadable reply", () => {
    expect(parseBrief(reply(good, "incomplete"), options)).toBeNull();
    expect(parseBrief({ status: "completed", steps: [{ type: "model_output", content: [{ type: "text", text: "{" }] }] }, options)).toBeNull();
    expect(parseBrief(null, options)).toBeNull();
  });

  it("calls Gemini only with a key and enough text, and never stores the request", async () => {
    const fetcher = vi.fn(async (_url: unknown, _init?: RequestInit) => Response.json(reply(good)));
    expect(await askBrief(text, options, {}, fetcher as typeof fetch)).toBeNull();
    expect(await askBrief("hi", options, { GEMINI_API_KEY: "k" }, fetcher as typeof fetch)).toBeNull();
    expect(fetcher).not.toHaveBeenCalled();
    expect((await askBrief(text, options, { GEMINI_API_KEY: "k" }, fetcher as typeof fetch))?.needs).toEqual(["Web platforms"]);
    expect(JSON.parse(String(fetcher.mock.calls[0][1]?.body)).store).toBe(false);
  });

  it("falls back when the service fails", async () => {
    const env = { GEMINI_API_KEY: "k" };
    expect(await askBrief(text, options, env, (async () => new Response("no", { status: 429 })) as typeof fetch)).toBeNull();
    expect(await askBrief(text, options, env, (async () => Promise.reject(new Error("timeout"))) as typeof fetch)).toBeNull();
  });
});
