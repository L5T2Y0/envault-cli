import chalk from 'chalk';
import { writeFileSync } from 'fs';
import { join } from 'path';
import { loadConfig, saveConfig } from '../utils/config';
import { decrypt } from '../utils/crypto';

export async function useCommand(name: string) {
  const config = loadConfig();
  
  if (!config.environments[name]) {
    console.log(chalk.red(`✗ Environment '${name}' not found`));
    console.log(chalk.gray('\nRun'), chalk.cyan('envault list'), chalk.gray('to see available environments'));
    return;
  }

  const envData = JSON.parse(decrypt(config.environments[name].data));
  
  const envContent = Object.entries(envData)
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  writeFileSync(join(process.cwd(), '.env'), envContent);
  
  config.currentEnv = name;
  saveConfig(config);

  console.log(chalk.green(`✓ Switched to environment: ${name}`));
  console.log(chalk.gray(`.env file updated with ${Object.keys(envData).length} variables`));
}
