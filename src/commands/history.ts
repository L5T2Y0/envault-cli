import chalk from 'chalk';
import { loadConfig } from '../utils/config';

export async function historyCommand(name?: string) {
  const config = loadConfig();
  
  if (name) {
    // Show history for specific environment
    if (!config.environments[name]) {
      console.log(chalk.red(`✗ Environment '${name}' not found`));
      return;
    }

    const env = config.environments[name];
    console.log(chalk.blue(`\n📜 History for: ${chalk.bold(name)}\n`));
    console.log(chalk.gray(`Created: ${new Date(env.createdAt).toLocaleString()}`));
    
    if (env.description) {
      console.log(chalk.gray(`Description: ${env.description}`));
    }
    
    if (env.lastModified) {
      console.log(chalk.gray(`Last modified: ${new Date(env.lastModified).toLocaleString()}`));
    }
    
    if (env.history && env.history.length > 0) {
      console.log(chalk.blue('\nChange history:'));
      env.history.forEach((entry: any, index: number) => {
        console.log(chalk.gray(`  ${index + 1}. ${entry.action} - ${new Date(entry.timestamp).toLocaleString()}`));
        if (entry.details) {
          console.log(chalk.gray(`     ${entry.details}`));
        }
      });
    }
    console.log();
  } else {
    // Show all environments with timestamps
    const envNames = Object.keys(config.environments);
    
    if (envNames.length === 0) {
      console.log(chalk.yellow('No environments found'));
      return;
    }

    console.log(chalk.blue('\n📜 Environment History\n'));
    
    const envList = envNames.map(name => ({
      name,
      created: new Date(config.environments[name].createdAt),
      modified: config.environments[name].lastModified 
        ? new Date(config.environments[name].lastModified)
        : null
    }));

    // Sort by most recently modified/created
    envList.sort((a, b) => {
      const aDate = a.modified || a.created;
      const bDate = b.modified || b.created;
      return bDate.getTime() - aDate.getTime();
    });

    envList.forEach(({ name, created, modified }) => {
      const isCurrent = name === config.currentEnv;
      const prefix = isCurrent ? chalk.green('● ') : '  ';
      const displayName = isCurrent ? chalk.green.bold(name) : chalk.cyan(name);
      
      console.log(`${prefix}${displayName}`);
      console.log(chalk.gray(`    Created: ${created.toLocaleString()}`));
      
      if (modified) {
        console.log(chalk.gray(`    Modified: ${modified.toLocaleString()}`));
      }
      
      if (config.environments[name].description) {
        console.log(chalk.gray(`    ${config.environments[name].description}`));
      }
      console.log();
    });
  }
}
