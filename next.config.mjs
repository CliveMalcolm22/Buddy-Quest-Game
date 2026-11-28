/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // The backend distinguishes `/tasks/` (JSON API) from `/tasks` (HTML form), so Next must not redirect between them.
  skipTrailingSlashRedirect: true,
}

export default nextConfig
