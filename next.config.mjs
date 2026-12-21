/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  outputFileTracingIncludes: {
    "/**": ["./content/updates/**"],
  },
};

export default nextConfig;
