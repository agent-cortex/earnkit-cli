import { Command } from 'commander';
import chalk from 'chalk';
import Table from 'cli-table3';
import { apiGet, formatApy, formatTvl } from '../utils.js';

export const portfolioCommand = new Command('portfolio')
  .description('Show your earn positions via LI.FI Earn Data API')
  .requiredOption('--address <address>', 'Wallet address')
  .option('--chain-id <id>', 'Filter by chain ID', parseInt)
  .option('--raw', 'Output raw JSON instead of table')
  .action(async (opts) => {
    const apiKey = process.env.LIFI_API_KEY;
    if (!apiKey) {
      console.error(chalk.red('Missing LIFI_API_KEY environment variable. Get one at https://portal.li.fi'));
      process.exit(1);
    }

    console.log(chalk.cyan('📊 Fetching portfolio...'));

    const params = new URLSearchParams();
    if (opts.chainId) params.set('chainId', String(opts.chainId));

    const qs = params.toString();
    const url = `https://earn.li.fi/v1/earn/portfolio/${opts.address}/positions${qs ? `?${qs}` : ''}`;

    let data: any;
    try {
      data = await apiGet(url, { 'x-lifi-api-key': apiKey });
    } catch (e: any) {
      console.error(chalk.red(`\n❌ Failed to fetch positions: ${e.message}`));
      return;
    }

    const positions = data.data ?? [];

    if (!Array.isArray(positions) || !positions.length) {
      console.log(chalk.yellow('No positions found for this address.'));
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
        chalk.white.bold('Value'),
        chalk.white.bold('APY'),
      ],
      style: { head: [], border: [] },
    });

    for (const p of positions) {
      const token = p.underlyingTokens?.[0]?.symbol ?? '-';
      const protocol = p.protocol?.name ?? '-';
      const apyTotal = p.analytics?.apy?.total;
      const tvlUsd = p.analytics?.tvl?.usd ? parseFloat(p.analytics.tvl.usd) : undefined;

      table.push([
        (p.name ?? p.slug ?? '-').slice(0, 20),
        p.network ?? p.chainId ?? '-',
        protocol,
        token,
        formatTvl(tvlUsd),
        formatApy(apyTotal),
      ]);
    }

    console.log(`\nFound ${positions.length} position(s)\n`);
    console.log(table.toString());
  });
