import chalk from 'chalk';
import { loadConfig } from '../utils/config';

export async function listCommand() {
  const config = loadConfig();
  
  const envNames = Object.keys(config.environments);
  
  if (envNames.length === 0) {
    console.log(chalk.yellow('No environments found'));
    console.log(chalk.gray('\nRun'), chalk.cyan('envault add <name>'), chalk.gray('to create one'));
    return;
  }

  console.log(chalk.blue('\nAvailable environments:\n'));
  
  envNames.forEach(name => {
    const isCurrent = name === config.currentEnv;
    const prefix = isCurrent ? chalk.green('● ') : '  ';
    const displayName = isCurrent ? chalk.green.bold(name) : name;
    console.log(`${prefix}${displayName}`);
  });
  
  console.log();
}
