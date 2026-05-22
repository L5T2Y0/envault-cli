import chalk from 'chalk';
import inquirer from 'inquirer';
import { loadConfig, saveConfig } from '../utils/config';
import { decrypt, encrypt } from '../utils/crypto';

export async function syncCommand(sourceName: string, targetName: string) {
  const config = loadConfig();

  if (!config.environments[sourceName]) {
    console.log(chalk.red(`✗ Source environment '${sourceName}' not found`));
    return;
  }

  if (!config.environments[targetName]) {
    console.log(chalk.red(`✗ Target environment '${targetName}' not found`));
    return;
  }

  const sourceData = JSON.parse(decrypt(config.environments[sourceName].data));
  const targetData = JSON.parse(decrypt(config.environments[targetName].data));

  const sourceKeys = Object.keys(sourceData);
  const targetKeys = Object.keys(targetData);

  const missingInTarget = sourceKeys.filter(key => !targetKeys.includes(key));
  const extraInTarget = targetKeys.filter(key => !sourceKeys.includes(key));
  const different = sourceKeys.filter(key => 
    targetKeys.includes(key) && sourceData[key] !== targetData[key]
  );

  console.log(chalk.blue(`\n🔄 Sync Analysis: ${sourceName} → ${targetName}\n`));

  if (missingInTarget.length > 0) {
    console.log(chalk.yellow(`Missing in target (${missingInTarget.length}):`));
    missingInTarget.forEach(key => console.log(chalk.yellow(`  + ${key}`)));
    console.log();
  }

  if (extraInTarget.length > 0) {
    console.log(chalk.cyan(`Extra in target (${extraInTarget.length}):`));
    extraInTarget.forEach(key => console.log(chalk.cyan(`  - ${key}`)));
    console.log();
  }

  if (different.length > 0) {
    console.log(chalk.magenta(`Different values (${different.length}):`));
    different.forEach(key => console.log(chalk.magenta(`  ~ ${key}`)));
    console.log();
  }

  if (missingInTarget.length === 0 && different.length === 0) {
    console.log(chalk.green('✓ Environments are in sync (target has all source variables)'));
    return;
  }

  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: 'What would you like to sync?',
      choices: [
        { name: 'Add missing variables to target', value: 'add', disabled: missingInTarget.length === 0 },
        { name: 'Update different values in target', value: 'update', disabled: different.length === 0 },
        { name: 'Add missing and update different', value: 'both', disabled: missingInTarget.length === 0 && different.length === 0 },
        { name: 'Cancel', value: 'cancel' }
      ]
    }
  ]);

  if (action === 'cancel') {
    console.log(chalk.gray('Cancelled'));
    return;
  }

  let syncCount = 0;

  if (action === 'add' || action === 'both') {
    missingInTarget.forEach(key => {
      targetData[key] = sourceData[key];
      syncCount++;
    });
  }

  if (action === 'update' || action === 'both') {
    different.forEach(key => {
      targetData[key] = sourceData[key];
      syncCount++;
    });
  }

  config.environments[targetName].data = encrypt(JSON.stringify(targetData));
  config.environments[targetName].lastModified = new Date().toISOString();

  saveConfig(config);
  console.log(chalk.green(`\n✓ Synced ${syncCount} variable(s) to '${targetName}'`));
}
