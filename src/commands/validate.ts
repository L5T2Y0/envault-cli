import chalk from 'chalk';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { loadConfig } from '../utils/config';
import { decrypt } from '../utils/crypto';

const TEMPLATE_FILE = '.envault.template';

export async function validateCommand(name: string, templateFile?: string) {
  const config = loadConfig();
  
  if (!config.environments[name]) {
    console.log(chalk.red(`✗ Environment '${name}' not found`));
    return;
  }

  const templatePath = templateFile || join(process.cwd(), TEMPLATE_FILE);
  
  if (!existsSync(templatePath)) {
    console.log(chalk.yellow('⚠️  No template file found'));
    console.log(chalk.gray('Validation requires a .envault.template file'));
    return;
  }

  try {
    const template = JSON.parse(readFileSync(templatePath, 'utf-8'));
    const envData = JSON.parse(decrypt(config.environments[name].data));
    
    const errors: string[] = [];
    const warnings: string[] = [];
    const success: string[] = [];

    // Check required variables
    const requiredVars = template.required || [];
    requiredVars.forEach((key: string) => {
      if (!envData[key] || envData[key].trim() === '') {
        errors.push(`Missing required variable: ${key}`);
      } else {
        success.push(`✓ ${key}`);
      }
    });

    // Check for extra variables not in template
    Object.keys(envData).forEach(key => {
      if (!template.variables[key]) {
        warnings.push(`Extra variable not in template: ${key}`);
      }
    });

    // Check for missing optional variables
    Object.keys(template.variables).forEach(key => {
      if (!requiredVars.includes(key) && !envData[key]) {
        warnings.push(`Optional variable not set: ${key}`);
      }
    });

    console.log(chalk.blue(`\nValidating environment: ${name}\n`));

    if (success.length > 0) {
      console.log(chalk.green('Required variables:'));
      success.forEach(msg => console.log(chalk.green(`  ${msg}`)));
      console.log();
    }

    if (warnings.length > 0) {
      console.log(chalk.yellow('Warnings:'));
      warnings.forEach(msg => console.log(chalk.yellow(`  ⚠️  ${msg}`)));
      console.log();
    }

    if (errors.length > 0) {
      console.log(chalk.red('Errors:'));
      errors.forEach(msg => console.log(chalk.red(`  ✗ ${msg}`)));
      console.log();
      console.log(chalk.red('❌ Validation failed'));
      process.exit(1);
    } else {
      console.log(chalk.green('✅ Validation passed'));
    }

  } catch (error) {
    console.log(chalk.red('✗ Failed to validate'));
    console.log(chalk.gray((error as Error).message));
  }
}
