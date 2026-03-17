#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { initCommand } from './commands/init';
import { addCommand } from './commands/add';
import { useCommand } from './commands/use';
import { listCommand } from './commands/list';
import { removeCommand } from './commands/remove';
import { exportCommand } from './commands/export';

const program = new Command();

program
  .name('envault')
  .description('Secure environment variable management for developers')
  .version('0.1.0');

program
  .command('init')
  .description('Initialize envault in the current project')
  .action(initCommand);

program
  .command('add <name>')
  .description('Add a new environment configuration')
  .action(addCommand);

program
  .command('use <name>')
  .description('Switch to a specific environment')
  .action(useCommand);

program
  .command('list')
  .alias('ls')
  .description('List all environment configurations')
  .action(listCommand);

program
  .command('remove <name>')
  .alias('rm')
  .description('Remove an environment configuration')
  .action(removeCommand);

program
  .command('export [name]')
  .description('Export environment configuration template')
  .action(exportCommand);

program.parse();
