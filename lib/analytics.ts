import posthog from "posthog-js";
import { scrubEvent } from "./analytics-scrub";

/** Does nothing unless NEXT_PUBLIC_POSTHOG_KEY was set at build time. */
export function initAnalytics() {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;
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
  if (posthog.__loaded) posthog.capture("contact_form_submitted");
}
