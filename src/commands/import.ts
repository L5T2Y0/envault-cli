import chalk from 'chalk';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import inquirer from 'inquirer';
import { loadConfig, saveConfig } from '../utils/config';
import { encrypt } from '../utils/crypto';

export async function importCommand(name: string, filePath?: string) {
  const config = loadConfig();
  
  if (config.environments[name]) {
    const { overwrite } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'overwrite',
        message: `Environment '${name}' already exists. Overwrite?`,
        default: false
      }
    ]);
    
    if (!overwrite) {
      console.log(chalk.gray('Cancelled'));
      return;
    }
  }

  const envFilePath = filePath || join(process.cwd(), '.env');
  
  if (!existsSync(envFilePath)) {
    console.log(chalk.red(`✗ File not found: ${envFilePath}`));
    console.log(chalk.gray('\nMake sure the .env file exists in the current directory'));
    return;
  }

  try {
    const content = readFileSync(envFilePath, 'utf-8');
    const envVars: Record<string, string> = {};
    
    content.split('\n').forEach(line => {
      line = line.trim();
      
      // Skip empty lines and comments
      if (!line || line.startsWith('#')) return;
      
      const equalIndex = line.indexOf('=');
      if (equalIndex === -1) return;
      
      const key = line.substring(0, equalIndex).trim();
      let value = line.substring(equalIndex + 1).trim();
      
      // Remove quotes if present
      if ((value.startsWith('"') && value.endsWith('"')) || 
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      
      if (key) {
        envVars[key] = value;
      }
    });

    const varCount = Object.keys(envVars).length;
    
    if (varCount === 0) {
      console.log(chalk.yellow('⚠️  No environment variables found in the file'));
      return;
    }

    config.environments[name] = {
      data: encrypt(JSON.stringify(envVars)),
      createdAt: new Date().toISOString()
    };

    saveConfig(config);
    console.log(chalk.green(`✓ Imported ${varCount} variables into environment '${name}'`));
    
  } catch (error) {
    console.log(chalk.red('✗ Failed to import environment variables'));
    console.log(chalk.gray((error as Error).message));
  }
}
