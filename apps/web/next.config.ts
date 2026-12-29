import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const config: NextConfig = {
  poweredByHeader: false,
  // Stops Next.js writing its own AGENTS.md. CLAUDE.md is the one shared context file.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default createNextIntlPlugin('./src/i18n/request.ts')(config);
