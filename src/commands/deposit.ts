import { Command } from 'commander';
import chalk from 'chalk';
import { apiGet } from '../utils.js';

export const depositCommand = new Command('deposit')
  .description('Get a Composer quote to deposit into a vault')
  .requiredOption('--vault <vault>', 'Vault contract address (used as toToken)')
  .requiredOption('--amount <amount>', 'Amount in human-readable units (e.g. 100)')
  .requiredOption('--from-chain <chainId>', 'Source chain ID (e.g. 8453 for Base)')
  .requiredOption('--from-token <token>', 'Source token address')
  .requiredOption('--to-chain <chainId>', 'Destination chain ID')
  .requiredOption('--decimals <decimals>', 'Token decimals (e.g. 6 for USDC)', '18')
  .requiredOption('--address <address>', 'Wallet address for the quote')
  .action(async (opts) => {
    const apiKey = process.env.LIFI_API_KEY;
    if (!apiKey) {
      console.error(chalk.red('Missing LIFI_API_KEY environment variable. Get one at https://portal.li.fi'));
      process.exit(1);
    }

    const amountWei = (parseFloat(opts.amount) * 10 ** parseInt(opts.decimals)).toFixed(0);

    const params = new URLSearchParams({
      fromChain: opts.fromChain,
      toChain: opts.toChain,
      fromToken: opts.fromToken,
      toToken: opts.vault,
      fromAmount: amountWei,
      integrator: 'earnkit',
      fromAddress: opts.address,
      toAddress: opts.address,
    });

    const url = `https://li.quest/v1/quote?${params.toString()}`;

    console.log(chalk.cyan('💰 Fetching deposit quote...'));

    let data: any;
    try {
      data = await apiGet(url, { 'x-lifi-api-key': apiKey });
    } catch (e: any) {
      console.error(chalk.red(`Failed to fetch quote: ${e.message}`));
      process.exit(1);
    }

    console.log(chalk.green('\n✅ Quote received:\n'));
    console.log(JSON.stringify(data, null, 2));
  });
