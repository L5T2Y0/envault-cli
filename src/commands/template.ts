import chalk from 'chalk';
import { writeFileSync, readFileSync, existsSync } from 'fs';
import { join } from 'path';
import inquirer from 'inquirer';
import { loadConfig, saveConfig } from '../utils/config';
import { encrypt, decrypt } from '../utils/crypto';

const TEMPLATE_FILE = '.envault.template';

export async function templateCreateCommand(name: string) {
  const config = loadConfig();
  
  if (!config.environments[name]) {
    console.log(chalk.red(`✗ Environment '${name}' not found`));
    return;
  }

  const envData = JSON.parse(decrypt(config.environments[name].data));
  
  const { includeValues, requiredVars } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'includeValues',
      message: 'Include example values in template?',
      default: false
    },
    {
      type: 'checkbox',
      name: 'requiredVars',
      message: 'Select required variables:',
      choices: Object.keys(envData)
    }
  ]);

  const template: any = {
    version: '1.0',
    name,
    description: `Template for ${name} environment`,
    required: requiredVars,
    variables: {}
  };

  Object.keys(envData).forEach(key => {
    template.variables[key] = {
      description: '',
      example: includeValues ? envData[key] : '',
      required: requiredVars.includes(key)
    };
  });

  const templatePath = join(process.cwd(), TEMPLATE_FILE);
  writeFileSync(templatePath, JSON.stringify(template, null, 2));

  console.log(chalk.green(`✓ Template created: ${TEMPLATE_FILE}`));
  console.log(chalk.gray('Share this file with your team (safe to commit to git)'));
}

export async function templateApplyCommand(name: string, templateFile?: string) {
  const templatePath = templateFile || join(process.cwd(), TEMPLATE_FILE);
  
  if (!existsSync(templatePath)) {
    console.log(chalk.red(`✗ Template file not found: ${templatePath}`));
    return;
  }

  try {
    const template = JSON.parse(readFileSync(templatePath, 'utf-8'));
    
    console.log(chalk.blue(`\nApplying template: ${template.name}`));
    if (template.description) {
      console.log(chalk.gray(template.description));
    }
    console.log();

    const envVars: Record<string, string> = {};

    for (const [key, metaValue] of Object.entries(template.variables as any)) {
      const meta = metaValue as any;
      const isRequired = meta.required || template.required?.includes(key);
      const prompt = isRequired ? `${key} (required)` : key;
      
      let message = `${prompt}:`;
      if (meta.description) {
        message += chalk.gray(` (${meta.description})`);
      }

      const { value } = await inquirer.prompt([
        {
          type: 'input',
          name: 'value',
          message,
          default: meta.example || '',
          validate: (input) => {
            if (isRequired && !input.trim()) {
              return 'This variable is required';
            }
            return true;
          }
        }
      ]);

      if (value) {
        envVars[key] = value;
      }
    }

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

    config.environments[name] = {
      data: encrypt(JSON.stringify(envVars)),
      createdAt: new Date().toISOString()
    };

    saveConfig(config);
    console.log(chalk.green(`\n✓ Environment '${name}' created from template`));
    
  } catch (error) {
    console.log(chalk.red('✗ Failed to apply template'));
    console.log(chalk.gray((error as Error).message));
  }
}
