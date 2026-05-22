import chalk from 'chalk';
import inquirer from 'inquirer';
import { loadConfig, saveConfig } from '../utils/config';
import { decrypt, encrypt } from '../utils/crypto';

export async function inheritCommand(name: string, baseName: string) {
  const config = loadConfig();
  
  if (!config.environments[baseName]) {
    console.log(chalk.red(`✗ Base environment '${baseName}' not found`));
    return;
  }

  const baseData = JSON.parse(decrypt(config.environments[baseName].data));
  
  console.log(chalk.blue(`\n🔗 Creating '${name}' inheriting from '${baseName}'\n`));
  console.log(chalk.gray(`Base environment has ${Object.keys(baseData).length} variables\n`));

  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: 'How would you like to proceed?',
      choices: [
        { name: 'Inherit all and add new variables', value: 'add' },
        { name: 'Inherit all and override some', value: 'override' },
        { name: 'Select which variables to inherit', value: 'select' }
      ]
    }
  ]);

  let newEnvData: Record<string, string> = {};

  if (action === 'select') {
    const { selectedVars } = await inquirer.prompt([
      {
        type: 'checkbox',
        name: 'selectedVars',
        message: 'Select variables to inherit:',
        choices: Object.keys(baseData)
      }
    ]);

    selectedVars.forEach((key: string) => {
      newEnvData[key] = baseData[key];
    });
  } else {
    newEnvData = { ...baseData };
  }

  if (action === 'add' || action === 'select') {
    console.log(chalk.gray('\nAdd new variables (leave key empty to finish)\n'));
    
    while (true) {
      const { key } = await inquirer.prompt([
        {
          type: 'input',
          name: 'key',
          message: 'Variable name:'
        }
      ]);

      if (!key.trim()) break;

      if (newEnvData[key]) {
        console.log(chalk.yellow(`  ⚠️  ${key} already exists, skipping\n`));
        continue;
      }

      const { value } = await inquirer.prompt([
        {
          type: 'input',
          name: 'value',
          message: `Value for ${chalk.cyan(key)}:`
        }
      ]);

      newEnvData[key] = value;
      console.log(chalk.green(`  ✓ Added ${key}\n`));
    }
  }

  if (action === 'override') {
    const { varsToOverride } = await inquirer.prompt([
      {
        type: 'checkbox',
        name: 'varsToOverride',
        message: 'Select variables to override:',
        choices: Object.keys(baseData)
      }
    ]);

    for (const key of varsToOverride) {
      const { value } = await inquirer.prompt([
        {
          type: 'input',
          name: 'value',
          message: `New value for ${chalk.cyan(key)}:`,
          default: baseData[key]
        }
      ]);

      newEnvData[key] = value;
    }
  }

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
    data: encrypt(JSON.stringify(newEnvData)),
    createdAt: new Date().toISOString(),
    inheritFrom: baseName
  };

  saveConfig(config);
  console.log(chalk.green(`\n✓ Environment '${name}' created with ${Object.keys(newEnvData).length} variables`));
  console.log(chalk.gray(`Inherits from: ${baseName}`));
}
