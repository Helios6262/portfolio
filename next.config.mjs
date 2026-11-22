/** @type {import('next').NextConfig} */
const nextConfig = {
  // The site is exported as plain files (the "out" folder). No server, no database.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
