import chalk from 'chalk';
import inquirer from 'inquirer';
import { loadConfig, saveConfig } from '../utils/config';

export async function removeCommand(name: string) {
  const config = loadConfig();
  
  if (!config.environments[name]) {
    console.log(chalk.red(`✗ Environment '${name}' not found`));
    return;
  }

  const { confirm } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'confirm',
      message: `Are you sure you want to remove '${name}'?`,
      default: false
    }
  ]);

  if (!confirm) {
    console.log(chalk.gray('Cancelled'));
    return;
  }

  delete config.environments[name];
  
  if (config.currentEnv === name) {
    config.currentEnv = null;
  }

  saveConfig(config);
  console.log(chalk.green(`✓ Environment '${name}' removed`));
}
