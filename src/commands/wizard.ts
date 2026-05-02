import chalk from 'chalk';
import inquirer from 'inquirer';
import { existsSync } from 'fs';
import { join } from 'path';
import { loadConfig, saveConfig } from '../utils/config';
import { encrypt } from '../utils/crypto';
import { initCommand } from './init';

export async function wizardCommand() {
  console.log(chalk.blue.bold('\n🧙 Envault Setup Wizard\n'));
  console.log(chalk.gray('Let\'s set up your environment configuration step by step.\n'));

  // Check if initialized
  const configPath = join(process.cwd(), '.envault');
  if (!existsSync(configPath)) {
    const { shouldInit } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'shouldInit',
        message: 'Envault is not initialized. Initialize now?',
        default: true
      }
    ]);

    if (shouldInit) {
      await initCommand();
    } else {
      console.log(chalk.gray('Cancelled'));
      return;
    }
  }

  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: 'What would you like to do?',
      choices: [
        { name: '🆕 Create a new environment', value: 'create' },
        { name: '📥 Import from .env file', value: 'import' },
        { name: '📋 Use a template', value: 'template' },
        { name: '✏️  Edit existing environment', value: 'edit' },
        { name: '🔄 Switch environment', value: 'switch' },
        { name: '❌ Exit', value: 'exit' }
      ]
    }
  ]);

  switch (action) {
    case 'create':
      await createEnvironmentWizard();
      break;
    case 'import':
      await importWizard();
      break;
    case 'template':
      await templateWizard();
      break;
    case 'edit':
      await editWizard();
      break;
    case 'switch':
      await switchWizard();
      break;
    case 'exit':
      console.log(chalk.gray('Goodbye! 👋'));
      return;
  }

  const { continueWizard } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'continueWizard',
      message: 'Do you want to do something else?',
      default: false
    }
  ]);

  if (continueWizard) {
    await wizardCommand();
  }
}

async function createEnvironmentWizard() {
  console.log(chalk.blue('\n📝 Create New Environment\n'));

  const { name, description } = await inquirer.prompt([
    {
      type: 'input',
      name: 'name',
      message: 'Environment name:',
      validate: (input) => input.trim() ? true : 'Name is required'
    },
    {
      type: 'input',
      name: 'description',
      message: 'Description (optional):'
    }
  ]);

  const { method } = await inquirer.prompt([
    {
      type: 'list',
      name: 'method',
      message: 'How would you like to add variables?',
      choices: [
        { name: 'One by one (interactive)', value: 'interactive' },
        { name: 'Paste multiple lines', value: 'bulk' }
      ]
    }
  ]);

  const envVars: Record<string, string> = {};

  if (method === 'interactive') {
    console.log(chalk.gray('\nEnter variables (leave key empty to finish)\n'));
    
    while (true) {
      const { key } = await inquirer.prompt([
        {
          type: 'input',
          name: 'key',
          message: 'Variable name:'
        }
      ]);

      if (!key.trim()) break;

      const { value } = await inquirer.prompt([
        {
          type: 'input',
          name: 'value',
          message: `Value for ${chalk.cyan(key)}:`
        }
      ]);

      envVars[key] = value;
      console.log(chalk.green(`  ✓ Added ${key}\n`));
    }
  } else {
    console.log(chalk.gray('\nPaste your environment variables (KEY=VALUE format, one per line)'));
    console.log(chalk.gray('Press Enter twice when done:\n'));

    const { bulk } = await inquirer.prompt([
      {
        type: 'editor',
        name: 'bulk',
        message: 'Environment variables:'
      }
    ]);

    bulk.split('\n').forEach((line: string) => {
      line = line.trim();
      if (!line || line.startsWith('#')) return;
      
      const equalIndex = line.indexOf('=');
      if (equalIndex === -1) return;
      
      const key = line.substring(0, equalIndex).trim();
      let value = line.substring(equalIndex + 1).trim();
      
      if ((value.startsWith('"') && value.endsWith('"')) || 
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      
      if (key) {
        envVars[key] = value;
      }
    });
  }

  const varCount = Object.keys(envVars).length;
  
  if (varCount === 0) {
    console.log(chalk.yellow('\n⚠️  No variables added'));
    return;
  }

  const config = loadConfig();
  config.environments[name] = {
    data: encrypt(JSON.stringify(envVars)),
    createdAt: new Date().toISOString(),
    description
  };

  saveConfig(config);
  console.log(chalk.green(`\n✓ Environment '${name}' created with ${varCount} variables`));
}

async function importWizard() {
  console.log(chalk.blue('\n📥 Import from .env file\n'));

  const { filePath, envName } = await inquirer.prompt([
    {
      type: 'input',
      name: 'filePath',
      message: 'Path to .env file:',
      default: '.env'
    },
    {
      type: 'input',
      name: 'envName',
      message: 'Environment name:',
      validate: (input) => input.trim() ? true : 'Name is required'
    }
  ]);

  const { importCommand } = await import('./import');
  await importCommand(envName, filePath);
}

async function templateWizard() {
  console.log(chalk.blue('\n📋 Use Template\n'));

  const { templatePath, envName } = await inquirer.prompt([
    {
      type: 'input',
      name: 'templatePath',
      message: 'Path to template file:',
      default: '.envault.template'
    },
    {
      type: 'input',
      name: 'envName',
      message: 'Environment name:',
      validate: (input) => input.trim() ? true : 'Name is required'
    }
  ]);

  const { templateApplyCommand } = await import('./template');
  await templateApplyCommand(envName, templatePath);
}

async function editWizard() {
  const config = loadConfig();
  const envNames = Object.keys(config.environments);

  if (envNames.length === 0) {
    console.log(chalk.yellow('\n⚠️  No environments found'));
    return;
  }

  const { envName } = await inquirer.prompt([
    {
      type: 'list',
      name: 'envName',
      message: 'Select environment to edit:',
      choices: envNames
    }
  ]);

  const { editCommand } = await import('./edit');
  await editCommand(envName);
}

async function switchWizard() {
  const config = loadConfig();
  const envNames = Object.keys(config.environments);

  if (envNames.length === 0) {
    console.log(chalk.yellow('\n⚠️  No environments found'));
    return;
  }

  const { envName } = await inquirer.prompt([
    {
      type: 'list',
      name: 'envName',
      message: 'Select environment to switch to:',
      choices: envNames.map(name => ({
        name: name === config.currentEnv ? `${name} ${chalk.green('(current)')}` : name,
        value: name
      }))
    }
  ]);

  const { useCommand } = await import('./use');
  await useCommand(envName);
}
