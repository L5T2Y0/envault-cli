import chalk from 'chalk';
import { loadConfig } from '../utils/config';
import { decrypt } from '../utils/crypto';

export async function diffCommand(env1: string, env2: string) {
  const config = loadConfig();
  
  if (!config.environments[env1]) {
    console.log(chalk.red(`✗ Environment '${env1}' not found`));
    return;
  }
  
  if (!config.environments[env2]) {
    console.log(chalk.red(`✗ Environment '${env2}' not found`));
    return;
  }

  const data1 = JSON.parse(decrypt(config.environments[env1].data));
  const data2 = JSON.parse(decrypt(config.environments[env2].data));

  const allKeys = new Set([...Object.keys(data1), ...Object.keys(data2)]);
  
  const added: string[] = [];
  const removed: string[] = [];
  const modified: Array<{ key: string; old: string; new: string }> = [];
  const unchanged: string[] = [];

  allKeys.forEach(key => {
    if (!(key in data1) && key in data2) {
      added.push(key);
    } else if (key in data1 && !(key in data2)) {
      removed.push(key);
    } else if (data1[key] !== data2[key]) {
      modified.push({ key, old: data1[key], new: data2[key] });
    } else {
      unchanged.push(key);
    }
  });

  console.log(chalk.blue(`\n📊 Comparing: ${chalk.bold(env1)} → ${chalk.bold(env2)}\n`));

  if (added.length > 0) {
    console.log(chalk.green.bold('✚ Added variables:'));
    added.forEach(key => {
      const maskedValue = data2[key].substring(0, 3) + '***';
      console.log(chalk.green(`  + ${key} = ${maskedValue}`));
    });
    console.log();
  }

  if (removed.length > 0) {
    console.log(chalk.red.bold('✖ Removed variables:'));
    removed.forEach(key => {
      const maskedValue = data1[key].substring(0, 3) + '***';
      console.log(chalk.red(`  - ${key} = ${maskedValue}`));
    });
    console.log();
  }

  if (modified.length > 0) {
    console.log(chalk.yellow.bold('⚡ Modified variables:'));
    modified.forEach(({ key, old, new: newVal }) => {
      const maskedOld = old.substring(0, 3) + '***';
      const maskedNew = newVal.substring(0, 3) + '***';
      console.log(chalk.yellow(`  ~ ${key}`));
      console.log(chalk.gray(`    - ${maskedOld}`));
      console.log(chalk.gray(`    + ${maskedNew}`));
    });
    console.log();
  }

  if (unchanged.length > 0) {
    console.log(chalk.gray.bold('= Unchanged variables:'));
    console.log(chalk.gray(`  ${unchanged.length} variable(s) unchanged`));
    console.log();
  }

  // Summary
  const totalChanges = added.length + removed.length + modified.length;
  if (totalChanges === 0) {
    console.log(chalk.green('✓ No differences found'));
  } else {
    console.log(chalk.blue('Summary:'));
    console.log(chalk.green(`  Added: ${added.length}`));
    console.log(chalk.red(`  Removed: ${removed.length}`));
    console.log(chalk.yellow(`  Modified: ${modified.length}`));
    console.log(chalk.gray(`  Unchanged: ${unchanged.length}`));
  }
  console.log();
}
