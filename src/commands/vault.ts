import { Command } from 'commander';
import chalk from 'chalk';
import { apiGet, formatApy, formatTvl } from '../utils.js';

export const vaultCommand = new Command('vault')
  .description('Get details for a specific vault')
  .requiredOption('--chain-id <id>', 'Chain ID (e.g. 8453 for Base)', parseInt)
  .requiredOption('--address <address>', 'Vault contract address')
  .option('--raw', 'Output raw JSON instead of formatted')
  .action(async (opts) => {
    const apiKey = process.env.LIFI_API_KEY;
    if (!apiKey) {
      console.error(chalk.red('Missing LIFI_API_KEY environment variable. Get one at https://portal.li.fi'));
      process.exit(1);
    }

    const url = `https://earn.li.fi/v1/earn/vaults/${opts.chainId}/${opts.address}`;

    let vault: any;
    try {
      vault = await apiGet(url, { 'x-lifi-api-key': apiKey });
    } catch (e: any) {
      console.error(chalk.red(`\n❌ Failed to fetch vault: ${e.message}`));
      return;
    }

    if (opts.raw) {
      console.log(JSON.stringify(vault, null, 2));
      return;
    }

    const apy = vault.analytics?.apy ?? {};
    const tvlUsd = vault.analytics?.tvl?.usd ? parseFloat(vault.analytics.tvl.usd) : undefined;
    const token = vault.underlyingTokens?.[0];

    console.log('');
    console.log(chalk.white.bold(vault.name ?? vault.slug));
    console.log(chalk.dim(vault.slug));
    console.log('');

    console.log(chalk.cyan('Protocol:  '), vault.protocol?.name ?? '-');
    console.log(chalk.cyan('Chain:     '), `${vault.network ?? '-'} (${vault.chainId})`);
    console.log(chalk.cyan('Address:   '), chalk.dim(vault.address));
    console.log(chalk.cyan('Token:     '), token ? `${token.symbol} (${token.decimals} decimals)` : '-');
    if (vault.tags?.length) console.log(chalk.cyan('Tags:      '), vault.tags.join(', '));
    console.log('');

    console.log(chalk.green.bold('APY'));
    console.log(`  Total:   ${formatApy(apy.total)}`);
    console.log(`  Base:    ${formatApy(apy.base)}`);
    if (apy.reward) console.log(`  Reward:  ${formatApy(apy.reward)}`);
    if (vault.analytics?.apy1d != null) console.log(`  1d avg:  ${formatApy(vault.analytics.apy1d)}`);
    if (vault.analytics?.apy7d != null) console.log(`  7d avg:  ${formatApy(vault.analytics.apy7d)}`);
    if (vault.analytics?.apy30d != null) console.log(`  30d avg: ${formatApy(vault.analytics.apy30d)}`);
    console.log('');

    console.log(chalk.yellow.bold('TVL'), formatTvl(tvlUsd));
    console.log('');

    console.log(chalk.white.bold('Capabilities'));
    console.log(`  Deposit:  ${vault.isTransactional ? chalk.green('✓ Available via Composer') : chalk.dim('— Not available')}`);
    console.log(`  Redeem:   ${vault.isRedeemable ? chalk.green('✓ Available via Composer') : chalk.dim('— Not available')}`);
    if (vault.depositPacks?.length) {
      console.log(`  Deposit packs: ${vault.depositPacks.map((p: any) => p.name).join(', ')}`);
    }
    if (vault.redeemPacks?.length) {
      console.log(`  Redeem packs:  ${vault.redeemPacks.map((p: any) => p.name).join(', ')}`);
    }
    console.log('');

    if (vault.protocol?.url) {
      console.log(chalk.dim(`Protocol URL: ${vault.protocol.url}`));
    }
    console.log(chalk.dim(`Updated: ${vault.analytics?.updatedAt ?? 'unknown'}`));
  });
