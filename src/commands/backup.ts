import chalk from 'chalk';
import { existsSync, mkdirSync, writeFileSync, readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import inquirer from 'inquirer';
import { getProjectConfigPath } from '../utils/paths';

export async function backupCommand() {
  const configPath = getProjectConfigPath();
  const configFile = join(configPath, 'config.json');
  
  if (!existsSync(configFile)) {
    console.log(chalk.red('✗ No configuration found to backup'));
    return;
  }

  const backupDir = join(homedir(), '.envault', 'backups');
  mkdirSync(backupDir, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const projectHash = configPath.split(/[/\\]/).pop();
  const backupFile = join(backupDir, `backup-${projectHash}-${timestamp}.json`);

  try {
    const config = readFileSync(configFile, 'utf-8');
    writeFileSync(backupFile, config);
    
    console.log(chalk.green('✓ Backup created successfully'));
    console.log(chalk.gray(`Location: ${backupFile}`));
  } catch (error) {
    console.log(chalk.red('✗ Failed to create backup'));
    console.log(chalk.gray((error as Error).message));
  }
}

export async function restoreCommand() {
  const backupDir = join(homedir(), '.envault', 'backups');
  
  if (!existsSync(backupDir)) {
    console.log(chalk.yellow('No backups found'));
    return;
  }

  const backupFiles = readdirSync(backupDir)
    .filter(f => f.startsWith('backup-') && f.endsWith('.json'))
    .sort()
    .reverse();

  if (backupFiles.length === 0) {
    console.log(chalk.yellow('No backups found'));
    return;
  }

  const { selectedBackup } = await inquirer.prompt([
    {
      type: 'list',
      name: 'selectedBackup',
      message: 'Select a backup to restore:',
      choices: backupFiles.map(f => ({
        name: f.replace('backup-', '').replace('.json', ''),
        value: f
      }))
    }
  ]);

  const { confirm } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'confirm',
      message: 'This will overwrite your current configuration. Continue?',
      default: false
    }
  ]);

  if (!confirm) {
    console.log(chalk.gray('Cancelled'));
    return;
  }

  try {
    const backupFile = join(backupDir, selectedBackup);
    const backupData = readFileSync(backupFile, 'utf-8');
    
    const configPath = getProjectConfigPath();
    mkdirSync(configPath, { recursive: true });
    writeFileSync(join(configPath, 'config.json'), backupData);
    
    console.log(chalk.green('✓ Configuration restored successfully'));
  } catch (error) {
    console.log(chalk.red('✗ Failed to restore backup'));
    console.log(chalk.gray((error as Error).message));
  }
}
