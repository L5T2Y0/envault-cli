import chalk from 'chalk';
import inquirer from 'inquirer';
import { loadConfig, saveConfig } from '../utils/config';
import { decrypt, encrypt } from '../utils/crypto';

export async function editCommand(name: string) {
  const config = loadConfig();
  
  if (!config.environments[name]) {
    console.log(chalk.red(`✗ Environment '${name}' not found`));
    console.log(chalk.gray('\nRun'), chalk.cyan('envault list'), chalk.gray('to see available environments'));
    return;
  }

  const envData = JSON.parse(decrypt(config.environments[name].data));
  
  console.log(chalk.blue(`\nEditing environment: ${name}`));
  console.log(chalk.gray('Choose an action:\n'));

  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: 'What would you like to do?',
      choices: [
        { name: 'Add new variable', value: 'add' },
        { name: 'Update existing variable', value: 'update' },
        { name: 'Delete variable', value: 'delete' },
        { name: 'View all variables', value: 'view' },
        { name: 'Exit', value: 'exit' }
      ]
    }
  ]);

  switch (action) {
    case 'add':
      await addVariable(envData);
      break;
    case 'update':
      await updateVariable(envData);
      break;
    case 'delete':
      await deleteVariable(envData);
      break;
    case 'view':
      viewVariables(envData);
      return;
    case 'exit':
      console.log(chalk.gray('No changes made'));
      return;
  }

  config.environments[name].data = encrypt(JSON.stringify(envData));
  saveConfig(config);
  console.log(chalk.green('\n✓ Environment updated successfully'));
}

async function addVariable(envData: Record<string, string>) {
  const { key, value } = await inquirer.prompt([
    {
      type: 'input',
      name: 'key',
      message: 'Variable name:',
      validate: (input) => {
        if (!input.trim()) return 'Variable name cannot be empty';
        if (envData[input]) return 'Variable already exists. Use update instead.';
        return true;
      }
    },
    {
      type: 'input',
      name: 'value',
      message: 'Variable value:'
    }
  ]);

  envData[key] = value;
  console.log(chalk.green(`✓ Added ${key}`));
}

async function updateVariable(envData: Record<string, string>) {
  const keys = Object.keys(envData);
  
  if (keys.length === 0) {
    console.log(chalk.yellow('No variables to update'));
    return;
  }

  const { key } = await inquirer.prompt([
    {
      type: 'list',
      name: 'key',
      message: 'Select variable to update:',
      choices: keys
    }
  ]);

  const { value } = await inquirer.prompt([
    {
      type: 'input',
      name: 'value',
      message: `New value for ${key}:`,
      default: envData[key]
    }
  ]);

  envData[key] = value;
  console.log(chalk.green(`✓ Updated ${key}`));
}

async function deleteVariable(envData: Record<string, string>) {
  const keys = Object.keys(envData);
  
  if (keys.length === 0) {
    console.log(chalk.yellow('No variables to delete'));
    return;
  }

  const { key } = await inquirer.prompt([
    {
      type: 'list',
      name: 'key',
      message: 'Select variable to delete:',
      choices: keys
    }
  ]);

  const { confirm } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'confirm',
      message: `Delete ${key}?`,
      default: false
    }
  ]);

  if (confirm) {
    delete envData[key];
    console.log(chalk.green(`✓ Deleted ${key}`));
  } else {
    console.log(chalk.gray('Cancelled'));
  }
}

function viewVariables(envData: Record<string, string>) {
  const keys = Object.keys(envData);
  
  if (keys.length === 0) {
    console.log(chalk.yellow('\nNo variables found'));
    return;
  }

  console.log(chalk.blue('\nEnvironment variables:\n'));
  keys.forEach(key => {
    const maskedValue = envData[key].substring(0, 3) + '***';
    console.log(`  ${chalk.cyan(key)} = ${chalk.gray(maskedValue)}`);
  });
  console.log();
}
