import chalk from 'chalk';
import inquirer from 'inquirer';
import { loadConfig, saveConfig } from '../utils/config';
import { encrypt } from '../utils/crypto';

export async function addCommand(name: string) {
  const config = loadConfig();
  
  if (config.environments[name]) {
    console.log(chalk.yellow(`⚠️  Environment '${name}' already exists`));
    return;
  }

  console.log(chalk.blue(`\nAdding environment: ${name}`));
  console.log(chalk.gray('Enter key-value pairs (leave key empty to finish)\n'));

  const envVars: Record<string, string> = {};
  
  while (true) {
    const { key } = await inquirer.prompt([
      {
        type: 'input',
        name: 'key',
        message: 'Key:',
      }
    ]);

    if (!key.trim()) break;

    const { value } = await inquirer.prompt([
      {
        type: 'input',
        name: 'value',
        message: `Value for ${key}:`,
      }
    ]);

    envVars[key] = value;
  }

  config.environments[name] = {
    data: encrypt(JSON.stringify(envVars)),
    createdAt: new Date().toISOString()
  };

  saveConfig(config);
  console.log(chalk.green(`\n✓ Environment '${name}' added successfully!`));
}
