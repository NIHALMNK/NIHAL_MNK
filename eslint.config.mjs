import nextConfig from "eslint-config-next/core-web-vitals";

const eslintConfig = [
  { ignores: [".next/**", "node_modules/**", "docs/**", "next-env.d.ts"] },
  ...nextConfig,
];

export default eslintConfig;
