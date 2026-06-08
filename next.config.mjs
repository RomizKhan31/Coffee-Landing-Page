/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',       // Static HTML export for Netlify
  trailingSlash: true,    // Netlify-friendly URLs
  images: {
    unoptimized: true,    // Required for static export
  },
};

export default nextConfig;
