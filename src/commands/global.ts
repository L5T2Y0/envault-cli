import chalk from 'chalk';
import inquirer from 'inquirer';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import { encrypt, decrypt } from '../utils/crypto';

const GLOBAL_CONFIG_PATH = join(homedir(), '.envault', 'global.json');

interface GlobalConfig {
  version: string;
  variables: Record<string, string>;
}

function loadGlobalConfig(): GlobalConfig {
  if (!existsSync(GLOBAL_CONFIG_PATH)) {
    return {
      version: '1.0',
      variables: {}
    };
  }
  return JSON.parse(readFileSync(GLOBAL_CONFIG_PATH, 'utf-8'));
}

function saveGlobalConfig(config: GlobalConfig) {
  const dir = join(homedir(), '.envault');
  mkdirSync(dir, { recursive: true });
  writeFileSync(GLOBAL_CONFIG_PATH, JSON.stringify(config, null, 2));
}

export async function globalSetCommand(key: string, value?: string) {
  const config = loadGlobalConfig();

  let finalValue = value;
  if (!finalValue) {
    const { inputValue } = await inquirer.prompt([
      {
        type: 'input',
        name: 'inputValue',
        message: `Value for ${chalk.cyan(key)}:`,
        validate: (input) => input.trim() ? true : 'Value is required'
      }
    ]);
    finalValue = inputValue;
  }

  config.variables[key] = encrypt(finalValue as string);
  saveGlobalConfig(config);

  console.log(chalk.green(`✓ Global variable '${key}' set`));
}

export async function globalGetCommand(key: string) {
  const config = loadGlobalConfig();

  if (!config.variables[key]) {
    console.log(chalk.red(`✗ Global variable '${key}' not found`));
    return;
  }

  const value = decrypt(config.variables[key]);
  console.log(chalk.cyan(`${key}=`) + chalk.gray(value));
}

export async function globalListCommand() {
  const config = loadGlobalConfig();
  const keys = Object.keys(config.variables);

  if (keys.length === 0) {
    console.log(chalk.yellow('No global variables set'));
    return;
  }

  console.log(chalk.blue('\n🌍 Global Variables\n'));
  keys.forEach(key => {
    const value = decrypt(config.variables[key]);
    const maskedValue = value.substring(0, 3) + '***';
    console.log(`  ${chalk.cyan(key)} = ${chalk.gray(maskedValue)}`);
  });
  console.log();
}

export async function globalRemoveCommand(key: string) {
  const config = loadGlobalConfig();

  if (!config.variables[key]) {
    console.log(chalk.red(`✗ Global variable '${key}' not found`));
    return;
  }

  const { confirm } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'confirm',
      message: `Remove global variable '${key}'?`,
      default: false
    }
  ]);

  if (!confirm) {
    console.log(chalk.gray('Cancelled'));
    return;
  }

  delete config.variables[key];
  saveGlobalConfig(config);

  console.log(chalk.green(`✓ Global variable '${key}' removed`));
}
