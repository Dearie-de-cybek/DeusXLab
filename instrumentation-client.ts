import { initAnalytics } from "@/lib/analytics";

try {
  initAnalytics();
} catch (error) {
  // Analytics must never stop the site from starting.
  console.warn("Analytics did not start", error);
}
