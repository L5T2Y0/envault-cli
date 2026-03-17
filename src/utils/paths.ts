import { homedir } from 'os';
import { join } from 'path';
import { createHash } from 'crypto';

export function getProjectConfigPath(): string {
  const projectPath = process.cwd();
  const projectHash = createHash('md5').update(projectPath).digest('hex');
  
  return join(homedir(), '.envault', 'projects', projectHash);
}
