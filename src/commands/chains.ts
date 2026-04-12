import { Command } from 'commander';
import chalk from 'chalk';
import { apiGet } from '../utils.js';

export const chainsCommand = new Command('chains')
  .description('List chains with active vaults')
  .action(async () => {
    const apiKey = process.env.LIFI_API_KEY;
    if (!apiKey) {
      console.error(chalk.red('Missing LIFI_API_KEY environment variable. Get one at https://portal.li.fi'));
      process.exit(1);
    }

    console.log(chalk.cyan('🔗 Fetching active chains...'));

    let data: any;
    try {
      data = await apiGet('https://earn.li.fi/v1/earn/chains', { 'x-lifi-api-key': apiKey });
    } catch (e: any) {
      console.error(chalk.red(`\n❌ Failed: ${e.message}`));
      return;
    }

    const chains = data.data ?? data ?? [];
    if (!chains.length) {
      console.log(chalk.yellow('No chains found.'));
      return;
    }

    console.log(chalk.green(`\n${chains.length} chain(s) with active vaults:\n`));
    for (const c of chains) {
      const id = c.chainId ?? c.id ?? '?';
      const name = c.name ?? c.network ?? '?';
      const vaultCount = c.vaultCount ?? c.count ?? '';
      console.log(`  ${chalk.white.bold(String(id).padStart(6))}  ${name}${vaultCount ? chalk.dim(` (${vaultCount} vaults)`) : ''}`);
    }
  });
