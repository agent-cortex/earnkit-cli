import { Command } from 'commander';
import chalk from 'chalk';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

const TEMPLATES: Record<string, () => Record<string, string>> = {
  'yield-dashboard': () => ({
    'package.json': JSON.stringify({
      name: 'yield-dashboard',
      version: '0.1.0',
      type: 'module',
      scripts: { dev: 'tsx src/index.ts', build: 'tsc' },
      dependencies: { chalk: '^5.3.0', 'cli-table3': '^0.6.3', 'node-fetch': '^3.3.2' },
      devDependencies: { tsx: '^4.16.0', typescript: '^5.5.0' },
    }, null, 2),
    'src/index.ts': `import fetch from 'node-fetch';
import chalk from 'chalk';

const EARN_API = 'https://earn.li.fi/v1';

async function getVaults(chain?: string) {
  const params = chain ? \`?chain=\${chain}\` : '';
  const res = await fetch(\`\${EARN_API}/vaults\${params}\`);
  return res.json();
}

async function getPositions(wallet: string, chain?: string) {
  const params = new URLSearchParams({ wallet });
  if (chain) params.set('chain', chain);
  const res = await fetch(\`\${EARN_API}/positions?\${params}\`);
  return res.json();
}

// Example usage
const vaults = await getVaults('Ethereum');
console.log(chalk.green('Vaults:'), JSON.stringify(vaults, null, 2));
`,
    'tsconfig.json': JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        module: 'ES2022',
        moduleResolution: 'node',
        outDir: './dist',
        rootDir: './src',
        strict: true,
        esModuleInterop: true,
        skipLibCheck: true,
      },
      include: ['src/**/*'],
    }, null, 2),
    'README.md': `# Yield Dashboard

A starter project pre-wired with the LI.FI Earn Data API.

## Quick Start

\`\`\`bash
npm install
npm run dev
\`\`\`

## APIs Used

- **Earn Data API**: \`https://earn.li.fi/v1\` (no auth required)
- **Composer**: \`https://li.quest/v1\` (requires API key from https://portal.li.fi)
`,
  }),

  'yield-agent': () => ({
    'package.json': JSON.stringify({
      name: 'yield-agent',
      version: '0.1.0',
      type: 'module',
      scripts: { dev: 'tsx src/index.ts', build: 'tsc' },
      dependencies: { chalk: '^5.3.0', 'node-fetch': '^3.3.2' },
      devDependencies: { tsx: '^4.16.0', typescript: '^5.5.0' },
    }, null, 2),
    'src/index.ts': `import fetch from 'node-fetch';
import chalk from 'chalk';

const EARN_API = 'https://earn.li.fi/v1';

interface Vault {
  chain?: string;
  protocol?: string;
  token?: string;
  apy?: number;
  tvl?: number;
}

async function findBestVaults(minApy: number = 0.05): Promise<Vault[]> {
  const res = await fetch(\`\${EARN_API}/vaults\`);
  const data: any = await res.json();
  const vaults: Vault[] = data.vaults ?? data ?? [];
  return vaults.filter((v: Vault) => (v.apy ?? 0) >= minApy);
}

// Simple agent loop
async function run() {
  console.log(chalk.cyan('🤖 Yield agent scanning for best vaults...'));
  const best = await findBestVaults(0.10);
  console.log(chalk.green(\`Found \${best.length} vaults with APY >= 10%\`));
  for (const v of best.slice(0, 5)) {
    console.log(\`  \${v.protocol} on \${v.chain}: \${((v.apy ?? 0) * 100).toFixed(2)}% APY\`);
  }
}

run().catch(console.error);
`,
    'tsconfig.json': JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        module: 'ES2022',
        moduleResolution: 'node',
        outDir: './dist',
        rootDir: './src',
        strict: true,
        esModuleInterop: true,
        skipLibCheck: true,
      },
      include: ['src/**/*'],
    }, null, 2),
    'README.md': `# Yield Agent

An autonomous yield-finding agent powered by the LI.FI Earn Data API.

## Quick Start

\`\`\`bash
npm install
npm run dev
\`\`\`

## How It Works

1. Queries the Earn Data API for vaults
2. Filters by minimum APY
3. Reports the best opportunities

## Extend It

- Add deposit logic via the Composer API (needs API key from https://portal.li.fi)
- Add periodic scanning with setInterval
- Add notifications (Telegram, Discord, etc.)
`,
  }),
};

export const scaffoldCommand = new Command('scaffold')
  .description('Generate a starter project with Earn API pre-wired')
  .requiredOption('--template <template>', 'Template: yield-dashboard or yield-agent')
  .option('--name <name>', 'Project directory name (default: template name)')
  .action(async (opts) => {
    const templateFn = TEMPLATES[opts.template];
    if (!templateFn) {
      console.error(chalk.red(`Unknown template "${opts.template}". Available: ${Object.keys(TEMPLATES).join(', ')}`));
      process.exit(1);
    }

    const dirName = opts.name || opts.template;
    const dir = join(process.cwd(), dirName);

    if (existsSync(dir)) {
      console.error(chalk.red(`Directory "${dirName}" already exists.`));
      process.exit(1);
    }

    mkdirSync(dir, { recursive: true });

    console.log(chalk.cyan(`🏗️  Scaffolding ${opts.template} into ./${dirName}...`));

    const files = templateFn();
    for (const [filePath, content] of Object.entries(files)) {
      const fullPath = join(dir, filePath);
      const parts = filePath.split('/');
      if (parts.length > 1) {
        mkdirSync(join(dir, ...parts.slice(0, -1)), { recursive: true });
      }
      writeFileSync(fullPath, content);
    }

    console.log(chalk.green(`\n✅ Created ${dirName}/ with ${Object.keys(files).length} files\n`));
    console.log(chalk.white('Next steps:'));
    console.log(`  cd ${dirName}`);
    console.log('  npm install');
    console.log('  npm run dev');
  });
