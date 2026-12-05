/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      // Images are compressed in the browser first, so this is just a safety margin.
      bodySizeLimit: "4mb",
    },
  },
};

export default nextConfig;
