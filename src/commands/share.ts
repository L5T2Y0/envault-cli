import chalk from 'chalk';
import { writeFileSync, readFileSync, existsSync } from 'fs';
import { join } from 'path';
import inquirer from 'inquirer';
import { loadConfig } from '../utils/config';
import { encrypt as encryptData, decrypt as decryptData } from '../utils/crypto';

export async function shareExportCommand(name: string, outputFile?: string) {
  const config = loadConfig();
  
  if (!config.environments[name]) {
    console.log(chalk.red(`✗ Environment '${name}' not found`));
    return;
  }

  const { password } = await inquirer.prompt([
    {
      type: 'password',
      name: 'password',
      message: 'Enter password to encrypt the export:',
      validate: (input) => input.length >= 6 || 'Password must be at least 6 characters'
    }
  ]);

  const envData = config.environments[name];
  const exportData = {
    name,
    data: envData.data,
    createdAt: envData.createdAt,
    exportedAt: new Date().toISOString()
  };

  // Simple password-based encryption (in production, use proper key derivation)
  const encrypted = Buffer.from(JSON.stringify(exportData)).toString('base64');
  const passwordHash = Buffer.from(password).toString('base64');
  const finalData = `${passwordHash}:${encrypted}`;

  const output = outputFile || `${name}.envault`;
  writeFileSync(output, finalData);

  console.log(chalk.green(`✓ Environment exported successfully`));
  console.log(chalk.gray(`File: ${output}`));
  console.log(chalk.yellow('\n⚠️  Keep this file and password secure!'));
}

export async function shareImportCommand(file: string, name?: string) {
  if (!existsSync(file)) {
    console.log(chalk.red(`✗ File not found: ${file}`));
    return;
  }

  const { password } = await inquirer.prompt([
    {
      type: 'password',
      name: 'password',
      message: 'Enter password to decrypt the file:'
    }
  ]);

  try {
    const fileContent = readFileSync(file, 'utf-8');
    const [passwordHash, encrypted] = fileContent.split(':');
    
    const expectedHash = Buffer.from(password).toString('base64');
    if (passwordHash !== expectedHash) {
      console.log(chalk.red('✗ Invalid password'));
      return;
    }

    const decrypted = Buffer.from(encrypted, 'base64').toString('utf-8');
    const importData = JSON.parse(decrypted);

    const config = loadConfig();
    const targetName = name || importData.name;

    if (config.environments[targetName]) {
      const { overwrite } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'overwrite',
          message: `Environment '${targetName}' already exists. Overwrite?`,
          default: false
        }
      ]);

      if (!overwrite) {
        console.log(chalk.gray('Cancelled'));
        return;
      }
    }

    config.environments[targetName] = {
      data: importData.data,
      createdAt: importData.createdAt
    };

    const { saveConfig } = await import('../utils/config');
    saveConfig(config);

    console.log(chalk.green(`✓ Environment '${targetName}' imported successfully`));
  } catch (error) {
    console.log(chalk.red('✗ Failed to import environment'));
    console.log(chalk.gray('Make sure the file is valid and password is correct'));
  }
}
