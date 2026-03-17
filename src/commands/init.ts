import chalk from 'chalk';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { getProjectConfigPath } from '../utils/paths';

export async function initCommand() {
  const configPath = getProjectConfigPath();
  
  if (existsSync(configPath)) {
    console.log(chalk.yellow('⚠️  Envault is already initialized in this project'));
    return;
  }

  mkdirSync(configPath, { recursive: true });
  
  const initialConfig = {
    version: '1.0',
    environments: {},
    currentEnv: null
  };
  
  writeFileSync(
    join(configPath, 'config.json'),
    JSON.stringify(initialConfig, null, 2)
  );

  console.log(chalk.green('✓ Envault initialized successfully!'));
  console.log(chalk.gray('\nNext steps:'));
  console.log(chalk.gray('  1. Run'), chalk.cyan('envault add <name>'), chalk.gray('to add an environment'));
  console.log(chalk.gray('  2. Run'), chalk.cyan('envault use <name>'), chalk.gray('to activate it'));
}
