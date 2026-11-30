import type { NextConfig } from "next";
import pkg from "./package.json";

const isMobileExport = process.env.MOBILE_EXPORT === "1";

const nextConfig: NextConfig = {
  output: isMobileExport ? "export" : "standalone",
  ...(isMobileExport ? { images: { unoptimized: true } } : {}),
  serverExternalPackages: ["node:sqlite"],
  env: {
    NEXT_PUBLIC_APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION || pkg.version,
    NEXT_PUBLIC_GITHUB_REPO: process.env.NEXT_PUBLIC_GITHUB_REPO || "FuzeHere/Finance-Note",
  },
};

export default nextConfig;
