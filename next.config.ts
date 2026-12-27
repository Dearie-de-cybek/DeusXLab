import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 90] },
  // Server routes read these at run time, so they must ship with the functions.
  outputFileTracingIncludes: { "/**": ["./data/*.json"], "/uploads/\\[name\\]": ["./data/uploads/**"] },
  experimental: { agentUpgrade: "security" },
  async rewrites() {
    return [
      { source: "/.well-known/llms.txt", destination: "/llms.txt" },
      { source: "/:page(capabilities|work|products|method|careers|contact).md", destination: "/api/llms/:page" },
      { source: "/work/:slug.md", destination: "/api/llms/work/:slug" },
    ];
  },
  async headers() {
    const llmLink = {
      key: "Link",
      value: '</llms.txt>; rel="alternate"; type="text/plain"; title="DeusX Lab LLM Context"',
    };
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      { source: "/", headers: [llmLink] },
      { source: "/:page(capabilities|work|products|method|careers|contact)", headers: [llmLink] },
      { source: "/work/:slug", headers: [llmLink] },
    ];
  },
};

export default config;
