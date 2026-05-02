import chalk from 'chalk';
import inquirer from 'inquirer';
import { loadConfig, saveConfig } from '../utils/config';
import { encrypt, decrypt } from '../utils/crypto';

export async function bulkAddCommand(name: string) {
  const config = loadConfig();
  
  if (!config.environments[name]) {
    console.log(chalk.red(`✗ Environment '${name}' not found`));
    console.log(chalk.gray('Use'), chalk.cyan('envault add'), chalk.gray('to create it first'));
    return;
  }

  console.log(chalk.blue(`\n📝 Bulk Add Variables to: ${name}\n`));
  console.log(chalk.gray('Paste your environment variables (KEY=VALUE format, one per line)'));
  console.log(chalk.gray('Lines starting with # will be ignored\n'));

  const { bulk } = await inquirer.prompt([
    {
      type: 'editor',
      name: 'bulk',
      message: 'Environment variables (opens your default editor):'
    }
  ]);

  const envData = JSON.parse(decrypt(config.environments[name].data));
  const newVars: Record<string, string> = {};
  const skipped: string[] = [];

  bulk.split('\n').forEach((line: string) => {
    line = line.trim();
    
    // Skip empty lines and comments
    if (!line || line.startsWith('#')) return;
    
    const equalIndex = line.indexOf('=');
    if (equalIndex === -1) {
      skipped.push(line);
      return;
    }
    
    const key = line.substring(0, equalIndex).trim();
    let value = line.substring(equalIndex + 1).trim();
    
    // Remove quotes if present
    if ((value.startsWith('"') && value.endsWith('"')) || 
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    
    if (key) {
      if (envData[key]) {
        skipped.push(`${key} (already exists)`);
      } else {
        newVars[key] = value;
      }
    }
  });

  const newCount = Object.keys(newVars).length;

  if (newCount === 0) {
    console.log(chalk.yellow('\n⚠️  No new variables to add'));
    if (skipped.length > 0) {
      console.log(chalk.gray('\nSkipped:'));
      skipped.forEach(item => console.log(chalk.gray(`  - ${item}`)));
    }
    return;
  }

  // Show preview
  console.log(chalk.blue(`\nPreview (${newCount} new variables):\n`));
  Object.keys(newVars).forEach(key => {
    const maskedValue = newVars[key].substring(0, 3) + '***';
    console.log(chalk.green(`  + ${key} = ${maskedValue}`));
  });

  if (skipped.length > 0) {
    console.log(chalk.yellow(`\nSkipped (${skipped.length}):`));
    skipped.forEach(item => console.log(chalk.gray(`  - ${item}`)));
  }

  const { confirm } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'confirm',
      message: `Add ${newCount} variable(s) to '${name}'?`,
      default: true
    }
  ]);

  if (!confirm) {
    console.log(chalk.gray('Cancelled'));
    return;
  }

  // Merge new variables
  Object.assign(envData, newVars);

  config.environments[name].data = encrypt(JSON.stringify(envData));
  config.environments[name].lastModified = new Date().toISOString();

  saveConfig(config);
  console.log(chalk.green(`\n✓ Added ${newCount} variable(s) to '${name}'`));
}
