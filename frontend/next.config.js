/** @type {import('next').NextConfig} */
const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:4000";

const nextConfig = {
  reactStrictMode: true,
  // The folder ../shared holds types and small helpers used by both the frontend and the backend.
  experimental: { externalDir: true },
  // The browser always talks to the frontend address. Requests to /api are passed on to the backend,
  // so the login cookie belongs to one site and no CORS setup is needed.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` }];
  },
};
module.exports = nextConfig;
