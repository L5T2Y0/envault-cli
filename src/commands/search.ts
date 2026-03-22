import chalk from 'chalk';
import { loadConfig } from '../utils/config';
import { decrypt } from '../utils/crypto';

export async function searchCommand(keyword: string) {
  const config = loadConfig();
  
  const envNames = Object.keys(config.environments);
  
  if (envNames.length === 0) {
    console.log(chalk.yellow('No environments found'));
    return;
  }

  const results: Array<{ env: string; key: string; value: string }> = [];
  const searchLower = keyword.toLowerCase();

  envNames.forEach(envName => {
    const envData = JSON.parse(decrypt(config.environments[envName].data));
    
    Object.entries(envData).forEach(([key, value]) => {
      if (key.toLowerCase().includes(searchLower) || 
          (value as string).toLowerCase().includes(searchLower)) {
        results.push({ env: envName, key, value: value as string });
      }
    });
  });

  if (results.length === 0) {
    console.log(chalk.yellow(`No results found for: ${keyword}`));
    return;
  }

  console.log(chalk.blue(`\nFound ${results.length} result(s) for: ${keyword}\n`));
  
  results.forEach(({ env, key, value }) => {
    const isCurrent = env === config.currentEnv;
    const envDisplay = isCurrent ? chalk.green(`[${env}]`) : chalk.gray(`[${env}]`);
    const maskedValue = value.substring(0, 3) + '***';
    
    console.log(`${envDisplay} ${chalk.cyan(key)} = ${chalk.gray(maskedValue)}`);
  });
  
  console.log();
}
