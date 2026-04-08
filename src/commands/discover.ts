import { Command } from 'commander';
import chalk from 'chalk';
import Table from 'cli-table3';
import { apiGet, formatPct, formatTvl } from '../utils.js';

export const discoverCommand = new Command('discover')
  .description('Find yield vaults via LI.FI Earn Data API')
  .option('--chain <chain>', 'Filter by chain name (e.g. Ethereum, Polygon)')
  .option('--token <token>', 'Filter by token symbol (e.g. USDC, ETH)')
  .option('--min-apy <apy>', 'Minimum APY (e.g. 0.05 for 5%)', parseFloat)
  .option('--protocol <protocol>', 'Filter by protocol name')
  .action(async (opts) => {
    console.log(chalk.cyan('🔍 Discovering vaults via LI.FI Earn Data API...'));

    const params = new URLSearchParams();
    if (opts.chain) params.set('chain', opts.chain);
    if (opts.token) params.set('token', opts.token);
    if (opts.protocol) params.set('protocol', opts.protocol);

    const url = `https://earn.li.fi/v1/vaults?${params.toString()}`;

    let data: any;
    try {
      data = await apiGet(url);
    } catch (e: any) {
      console.error(chalk.red(`\n❌ Failed to fetch vaults: ${e.message}`));
      console.error(chalk.yellow('\nThe Earn Data API (earn.li.fi) may not be fully deployed yet.'));
      console.error(chalk.yellow('Try again later or check https://docs.li.fi for the latest API status.'));
      console.log(chalk.dim('\nℹ  The Composer deposit command works via li.quest — try: earnkit deposit --help'));
      return;
    }

    // Handle various response shapes
    const vaults = (data.vaults ?? data.items ?? data.results ?? data ?? []).filter((v: any) => {
      if (opts.minApy !== undefined && v.apy !== undefined && v.apy < opts.minApy) return false;
      return true;
    });

    if (!Array.isArray(vaults) || !vaults.length) {
      console.log(chalk.yellow('No vaults found matching your criteria.'));
      return;
    }

    const table = new Table({
      head: [
        chalk.white.bold('Chain'),
        chalk.white.bold('Protocol'),
        chalk.white.bold('Token'),
        chalk.white.bold('APY'),
        chalk.white.bold('TVL'),
      ],
      style: { head: [], border: [] },
    });

    for (const v of vaults) {
      table.push([
        v.chain || v.chainId || v.chainName || '-',
        v.protocol || v.project || v.name || '-',
        v.token || v.symbol || v.tokenSymbol || '-',
        formatPct(v.apy ?? v.baseApy ?? v.totalApy),
        formatTvl(v.tvl ?? v.tvlUsd ?? v.totalTvl),
      ]);
    }

    console.log(`\nFound ${vaults.length} vault(s)\n`);
    console.log(table.toString());
  });
