#!/usr/bin/env node
import { Command } from 'commander';
import { discoverCommand } from './commands/discover.js';
import { depositCommand } from './commands/deposit.js';
import { portfolioCommand } from './commands/portfolio.js';
import { scaffoldCommand } from './commands/scaffold.js';
import { chainsCommand } from './commands/chains.js';
import { protocolsCommand } from './commands/protocols.js';
import { vaultCommand } from './commands/vault.js';

const program = new Command();

program
  .name('earnkit')
  .description('CLI for LI.FI Earn Data API — discover vaults, deposit, track portfolio')
  .version('0.1.0');

program.addCommand(discoverCommand);
program.addCommand(vaultCommand);
program.addCommand(depositCommand);
program.addCommand(portfolioCommand);
program.addCommand(scaffoldCommand);
program.addCommand(chainsCommand);
program.addCommand(protocolsCommand);

program.parseAsync(process.argv);
