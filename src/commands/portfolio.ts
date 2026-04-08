import { Command } from 'commander';
import chalk from 'chalk';
import Table from 'cli-table3';
import { apiGet, formatPct, formatTvl } from '../utils.js';

export const portfolioCommand = new Command('portfolio')
  .description('Show your earn positions via LI.FI Earn Data API')
  .requiredOption('--address <address>', 'Wallet address')
  .option('--chain <chain>', 'Filter by chain')
  .action(async (opts) => {
    console.log(chalk.cyan('📊 Fetching portfolio...'));

    const params = new URLSearchParams({ wallet: opts.address });
    if (opts.chain) params.set('chain', opts.chain);

    const url = `https://earn.li.fi/v1/positions?${params.toString()}`;

    let data: any;
    try {
      data = await apiGet(url);
    } catch (e: any) {
      console.error(chalk.red(`\n❌ Failed to fetch positions: ${e.message}`));
      console.error(chalk.yellow('\nThe Earn Data API (earn.li.fi) may not be fully deployed yet.'));
      console.error(chalk.yellow('Try again later or check https://docs.li.fi for the latest API status.'));
      return;
    }

    const positions = data.positions ?? data.items ?? data.results ?? data ?? [];

    if (!Array.isArray(positions) || !positions.length) {
      console.log(chalk.yellow('No positions found for this address.'));
      return;
    }

    const table = new Table({
      head: [
        chalk.white.bold('Chain'),
        chalk.white.bold('Protocol'),
        chalk.white.bold('Token'),
        chalk.white.bold('Value'),
        chalk.white.bold('APY'),
      ],
      style: { head: [], border: [] },
    });

    for (const p of positions) {
      table.push([
        p.chain || p.chainId || p.chainName || '-',
        p.protocol || p.project || p.name || '-',
        p.token || p.symbol || p.tokenSymbol || '-',
        formatTvl(p.valueUsd ?? p.value ?? p.tvlUsd),
        formatPct(p.apy ?? p.baseApy ?? p.totalApy),
      ]);
    }

    console.log(`\nFound ${positions.length} position(s)\n`);
    console.log(table.toString());
  });
