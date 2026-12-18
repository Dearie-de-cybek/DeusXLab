import { describe, expect, it } from "vitest";
import { scrubEvent } from "../lib/analytics-scrub";

describe("scrubEvent", () => {
  it("tags the app, strips query strings and redacts exception messages", () => {
    const out = scrubEvent({
      event: "$exception",
      properties: {
        $current_url: "https://x.test/contact?email=a@b.co#top",
        $exception_list: [{ type: "Error", value: "bad a@b.co +234 801 234 5678" }],
      },
      $set_once: { $initial_referrer: "r" },
    });
    expect(out?.properties).toEqual({
      app: "website",
      $current_url: "https://x.test/contact",
      $exception_list: [{ type: "Error", value: "bad [email] [number]" }],
    });
    expect(out?.$set_once).toBeUndefined();
  });

  it("drops admin pages", () => {
    expect(scrubEvent({ event: "$pageview", properties: { $pathname: "/admin/enquiries" } })).toBeNull();
    expect(scrubEvent({ event: "$pageview", properties: { $pathname: "/administrators" } })).not.toBeNull();
  });
});
