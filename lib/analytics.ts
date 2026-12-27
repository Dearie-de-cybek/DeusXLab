import type { PostHog } from "posthog-js";
import { scrubEvent } from "./analytics-scrub";

let client: Promise<PostHog> | null = null;

/** Does nothing unless NEXT_PUBLIC_POSTHOG_KEY was set at build time. */
export function initAnalytics() {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;
  // The library is large, so it is fetched once the page has settled. Errors thrown before then are kept and sent.
  const early: unknown[] = [];
  const keep = (e: ErrorEvent | PromiseRejectionEvent) => early.push("reason" in e ? e.reason : e.error);
  window.addEventListener("error", keep);
  window.addEventListener("unhandledrejection", keep);
  client = new Promise<void>((done) => window.setTimeout(done, 2500))
    .then(() => import("posthog-js"))
    .then(({ default: posthog }) => {
      start(posthog, key);
      window.removeEventListener("error", keep);
      window.removeEventListener("unhandledrejection", keep);
      early.forEach((e) => posthog.captureException(e));
      return posthog;
    });
  client.catch((error) => console.warn("Analytics did not start", error));
}

function start(posthog: PostHog, key: string) {
  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
    // No consent banner on this site, so nothing is written to cookies or browser storage.
    persistence: "memory",
    person_profiles: "never",
    autocapture: false,
    capture_pageview: "history_change",
    capture_pageleave: false,
    capture_exceptions: true,
    capture_performance: false,
    capture_heatmaps: false,
    capture_dead_clicks: false,
    rageclick: false,
    disable_session_recording: true,
    advanced_disable_feature_flags: true,
    mask_personal_data_properties: true,
    // Feedback surveys: publish one in the PostHog dashboard, targeted at this site's URL, and it shows here.
    disable_surveys: false,
    before_send: scrubEvent,
  });
}

/** The enquiry was accepted. Deliberately takes no arguments: nothing from the form is ever sent. */
export function trackContactSubmitted() {
  client?.then((posthog) => posthog.capture("contact_form_submitted")).catch(() => {});
}
