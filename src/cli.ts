#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { initCommand } from './commands/init';
import { addCommand } from './commands/add';
import { useCommand } from './commands/use';
import { listCommand } from './commands/list';
import { removeCommand } from './commands/remove';
import { exportCommand } from './commands/export';
import { importCommand } from './commands/import';
import { editCommand } from './commands/edit';
import { searchCommand } from './commands/search';
import { backupCommand, restoreCommand } from './commands/backup';
import { shareExportCommand, shareImportCommand } from './commands/share';
import { templateCreateCommand, templateApplyCommand } from './commands/template';
import { validateCommand } from './commands/validate';
import { wizardCommand } from './commands/wizard';
import { diffCommand } from './commands/diff';
import { historyCommand } from './commands/history';
import { bulkAddCommand } from './commands/bulk';

const program = new Command();

program
  .name('envault')
  .description('Secure environment variable management for developers')
  .version('0.4.0');

program
  .command('wizard')
  .alias('w')
  .description('Interactive setup wizard')
  .action(wizardCommand);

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

program
  .command('import <name> [file]')
  .description('Import environment variables from .env file')
  .action(importCommand);

program
  .command('edit <name>')
  .description('Edit an existing environment configuration')
  .action(editCommand);

program
  .command('search <keyword>')
  .description('Search for environment variables across all environments')
  .action(searchCommand);

program
  .command('diff <env1> <env2>')
  .description('Compare two environment configurations')
  .action(diffCommand);

program
  .command('history [name]')
  .description('Show environment history and timestamps')
  .action(historyCommand);

program
  .command('bulk <name>')
  .description('Bulk add variables to an existing environment')
  .action(bulkAddCommand);

program
  .command('backup')
  .description('Create a backup of current configuration')
  .action(backupCommand);

program
  .command('restore')
  .description('Restore configuration from a backup')
  .action(restoreCommand);

const shareCmd = program
  .command('share')
  .description('Share environment configurations with team');

shareCmd
  .command('export <name> [output]')
  .description('Export encrypted environment for sharing')
  .action(shareExportCommand);

shareCmd
  .command('import <file> [name]')
  .description('Import shared environment configuration')
  .action(shareImportCommand);

const templateCmd = program
  .command('template')
  .description('Manage environment templates');

templateCmd
  .command('create <name>')
  .description('Create a template from existing environment')
  .action(templateCreateCommand);

templateCmd
  .command('apply <name> [file]')
  .description('Apply template to create new environment')
  .action(templateApplyCommand);

program
  .command('validate <name> [template]')
  .description('Validate environment against template')
  .action(validateCommand);

program.parse();
