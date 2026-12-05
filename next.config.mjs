// // `npm run build:static` sets STATIC_EXPORT=1 and produces plain HTML/CSS/JS in `out/`
// // for hosts without Node.js (GoDaddy shared hosting / cPanel). Normal builds are unchanged.
// const isStatic = process.env.STATIC_EXPORT === "1";

// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   reactStrictMode: true,
//   ...(isStatic && { output: "export", trailingSlash: true }),
//   env: { NEXT_PUBLIC_STATIC_EXPORT: isStatic ? "1" : "0" },
//   images: {
//     unoptimized: isStatic, // no image server on static hosting
//     formats: ["image/avif", "image/webp"],
//     deviceSizes: [640, 828, 1080, 1280, 1600, 1920, 2400],
//     remotePatterns: [{ protocol: "https", hostname: "images.pexels.com" }],
//   },
//   // three.js ships ESM; transpiling keeps tree-shaking predictable.
//   transpilePackages: ["three"],
//   experimental: {
//     optimizePackageImports: ["@react-three/drei", "motion"],
//   },
// };

// export default nextConfig;




// `npm run build:static` sets STATIC_EXPORT=1 and produces plain HTML/CSS/JS in `out/`
// for hosts without Node.js (GoDaddy shared hosting / cPanel). Normal builds are unchanged.
const isStatic = process.env.STATIC_EXPORT === "1";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // lets your phone load the dev server over Wi-Fi/hotspot (dev only; ignored in production)
  allowedDevOrigins: ["10.91.204.239"],
  ...(isStatic && { output: "export", trailingSlash: true }),
  env: { NEXT_PUBLIC_STATIC_EXPORT: isStatic ? "1" : "0" },
  images: {
    unoptimized: isStatic, // no image server on static hosting
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 828, 1080, 1280, 1600, 1920, 2400],
    remotePatterns: [{ protocol: "https", hostname: "images.pexels.com" }],
  },
  // three.js ships ESM; transpiling keeps tree-shaking predictable.
  transpilePackages: ["three"],
  experimental: {
    optimizePackageImports: ["@react-three/drei", "motion"],
  },
};

export default nextConfig;