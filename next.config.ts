import type { NextConfig } from 'next';
const config: NextConfig = { devIndicators: false, distDir:process.env.CHARGE_BUILD_DIR || '.next', turbopack:{root:process.cwd()} };
export default config;
