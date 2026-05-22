import { existsSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import chalk from 'chalk';
import { getProjectConfigPath } from './paths';

export interface EnvConfig {
  version: string;
  environments: {
    [name: string]: {
      data: string;
      createdAt: string;
      description?: string;
      lastModified?: string;
      inheritFrom?: string;
      history?: Array<{
        action: string;
        timestamp: string;
        details?: string;
      }>;
    };
  };
  currentEnv: string | null;
}

export function loadConfig(): EnvConfig {
  const configPath = join(getProjectConfigPath(), 'config.json');
  
  if (!existsSync(configPath)) {
    console.log(chalk.red('✗ Envault not initialized in this project'));
    console.log(chalk.gray('\nRun'), chalk.cyan('envault init'), chalk.gray('to get started'));
    process.exit(1);
  }

  return JSON.parse(readFileSync(configPath, 'utf-8'));
}

export function saveConfig(config: EnvConfig): void {
  const configPath = join(getProjectConfigPath(), 'config.json');
  writeFileSync(configPath, JSON.stringify(config, null, 2));
}
