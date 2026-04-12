import { Command } from 'commander';
import chalk from 'chalk';
import { apiGet } from '../utils.js';

export const protocolsCommand = new Command('protocols')
  .description('List protocols with active vaults')
  .action(async () => {
    const apiKey = process.env.LIFI_API_KEY;
    if (!apiKey) {
      console.error(chalk.red('Missing LIFI_API_KEY environment variable. Get one at https://portal.li.fi'));
      process.exit(1);
    }

    console.log(chalk.cyan('📋 Fetching active protocols...'));

    let data: any;
    try {
      data = await apiGet('https://earn.li.fi/v1/earn/protocols', { 'x-lifi-api-key': apiKey });
    } catch (e: any) {
      console.error(chalk.red(`\n❌ Failed: ${e.message}`));
      return;
    }

    const protocols = data.data ?? data ?? [];
    if (!protocols.length) {
      console.log(chalk.yellow('No protocols found.'));
      return;
    }

    console.log(chalk.green(`\n${protocols.length} protocol(s) with active vaults:\n`));
    for (const p of protocols) {
      const name = p.name ?? p.slug ?? '?';
      const slug = p.slug ?? '';
      const vaultCount = p.vaultCount ?? p.count ?? '';
      console.log(`  ${chalk.white.bold(name)}${slug && slug !== name ? chalk.dim(` (${slug})`) : ''}${vaultCount ? chalk.dim(` — ${vaultCount} vaults`) : ''}`);
    }
  });
