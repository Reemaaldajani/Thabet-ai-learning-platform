/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  reactStrictMode: true,
  serverExternalPackages: ["pdf-parse", "officeparser"],
};

export default nextConfig;
