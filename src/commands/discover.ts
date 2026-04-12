import { Command } from 'commander';
import chalk from 'chalk';
import Table from 'cli-table3';
import { apiGet, formatApy, formatTvl } from '../utils.js';

export const discoverCommand = new Command('discover')
  .description('Find yield vaults via LI.FI Earn Data API')
  .option('--chain-id <id>', 'Filter by chain ID (e.g. 8453 for Base, 1 for Ethereum)', parseInt)
  .option('--asset <asset>', 'Filter by underlying token symbol (e.g. USDC, ETH)')
  .option('--min-tvl <usd>', 'Minimum TVL in USD (e.g. 100000 for $100K+)', parseFloat)
  .option('--protocol <protocol>', 'Filter by protocol name (e.g. morpho-v1, aave-v3)')
  .option('--sort-by <field>', 'Sort by: apy or tvl', (v) => {
    if (!['apy', 'tvl'].includes(v)) throw new Error('sort-by must be "apy" or "tvl"');
    return v;
  })
  .option('--limit <n>', 'Max results (1-100)', parseInt)
  .option('--cursor <cursor>', 'Pagination cursor from previous response')
  .option('--raw', 'Output raw JSON instead of table')
  .action(async (opts) => {
    const apiKey = process.env.LIFI_API_KEY;
    if (!apiKey) {
      console.error(chalk.red('Missing LIFI_API_KEY environment variable. Get one at https://portal.li.fi'));
      process.exit(1);
    }

    console.log(chalk.cyan('🔍 Discovering vaults via LI.FI Earn Data API...'));

    const params = new URLSearchParams();
    if (opts.chainId) params.set('chainId', String(opts.chainId));
    if (opts.asset) params.set('asset', opts.asset);
    if (opts.minTvl) params.set('minTvlUsd', String(opts.minTvl));
    if (opts.protocol) params.set('protocol', opts.protocol);
    if (opts.sortBy) params.set('sortBy', opts.sortBy);
    if (opts.limit) params.set('limit', String(opts.limit));
    if (opts.cursor) params.set('cursor', opts.cursor);

    const url = `https://earn.li.fi/v1/earn/vaults?${params.toString()}`;

    let data: any;
    try {
      data = await apiGet(url, { 'x-lifi-api-key': apiKey });
    } catch (e: any) {
      console.error(chalk.red(`\n❌ Failed to fetch vaults: ${e.message}`));
      return;
    }

    const vaults = data.data ?? [];

    if (!Array.isArray(vaults) || !vaults.length) {
      console.log(chalk.yellow('No vaults found matching your criteria.'));
      return;
    }

    if (opts.raw) {
      console.log(JSON.stringify(data, null, 2));
      return;
    }

    const table = new Table({
      head: [
        chalk.white.bold('Name'),
        chalk.white.bold('Chain'),
        chalk.white.bold('Protocol'),
        chalk.white.bold('Token'),
        chalk.white.bold('APY'),
        chalk.white.bold('Base'),
        chalk.white.bold('Reward'),
        chalk.white.bold('TVL'),
        chalk.white.bold('Deposit'),
      ],
      style: { head: [], border: [] },
    });

    for (const v of vaults) {
      const token = v.underlyingTokens?.[0]?.symbol ?? '-';
      const protocol = v.protocol?.name ?? '-';
      const apy = v.analytics?.apy;
      const tvlUsd = v.analytics?.tvl?.usd ? parseFloat(v.analytics.tvl.usd) : undefined;

      table.push([
        (v.name ?? v.slug ?? '-').slice(0, 20),
        v.network ?? v.chainId ?? '-',
        protocol,
        token,
        formatApy(apy?.total),
        chalk.dim(apy?.base != null ? `${apy.base.toFixed(2)}%` : '-'),
        chalk.dim(apy?.reward ? `${apy.reward.toFixed(2)}%` : '-'),
        formatTvl(tvlUsd),
        v.isTransactional ? chalk.green('✓') : chalk.dim('—'),
      ]);
    }

    console.log(`\nFound ${vaults.length} vault(s)${data.total ? ` of ${data.total} total` : ''}\n`);
    console.log(table.toString());

    if (data.nextCursor) {
      console.log(chalk.dim(`\nNext page: --cursor ${data.nextCursor}`));
    }
  });
