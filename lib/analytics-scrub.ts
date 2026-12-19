// What is allowed to leave the browser. One PostHog project serves every DeusX app, so each event names its app.
export const APP = "website";

type Scrubbable = { event: string; properties: Record<string, unknown>; $set?: unknown; $set_once?: unknown };

/** Error messages can quote what someone typed: drop emails, query strings and long numbers, then cap. */
export function redact(text: string) {
  return text
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, "[email]")
    .replace(/[?#][^\s"')]+/g, "")
    .replace(/\+?\d[\d ().-]{6,}\d/g, "[number]")
    .slice(0, 200);
}

export function scrubEvent<E extends Scrubbable>(event: E | null): E | null {
  if (!event) return null;
  const properties: Record<string, unknown> = { ...event.properties, app: APP };
  // The admin panel is not part of the public site.
  if (/^\/admin(\/|$)/.test(String(properties.$pathname ?? ""))) return null;
  for (const [key, value] of Object.entries(properties)) {
    if (typeof value === "string" && /url|referrer/i.test(key)) properties[key] = value.split(/[?#]/)[0];
  }
  if (Array.isArray(properties.$exception_list)) {
    properties.$exception_list = properties.$exception_list.map((e: { value?: unknown }) =>
      typeof e.value === "string" ? { ...e, value: redact(e.value) } : e,
    );
  }
  delete properties.$exception_message;
  delete properties.$exception_values;
  return { ...event, properties, $set: undefined, $set_once: undefined };
}
