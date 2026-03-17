import chalk from 'chalk';
import { loadConfig } from '../utils/config';
import { decrypt } from '../utils/crypto';

export async function exportCommand(name?: string) {
  const config = loadConfig();
  
  const targetEnv = name || config.currentEnv;
  
  if (!targetEnv) {
    console.log(chalk.red('✗ No environment specified and no current environment set'));
    return;
  }

  if (!config.environments[targetEnv]) {
    console.log(chalk.red(`✗ Environment '${targetEnv}' not found`));
    return;
  }

  const envData = JSON.parse(decrypt(config.environments[targetEnv].data));
  
  console.log(chalk.blue(`\nEnvironment template for: ${targetEnv}\n`));
  console.log(chalk.gray('# Copy this template and fill in the values\n'));
  
  Object.keys(envData).forEach(key => {
    console.log(`${key}=`);
  });
  
  console.log();
}
