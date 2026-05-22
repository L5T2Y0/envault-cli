import chalk from 'chalk';

/**
 * Resolve variable references in environment data
 * Supports ${VAR_NAME} syntax
 */
export function resolveReferences(
  data: Record<string, string>,
  globalVars: Record<string, string> = {}
): Record<string, string> {
  const resolved: Record<string, string> = {};
  const resolving = new Set<string>();

  function resolve(key: string, value: string): string {
    if (resolving.has(key)) {
      console.log(chalk.yellow(`⚠️  Circular reference detected for ${key}`));
      return value;
    }

    resolving.add(key);

    // Match ${VAR_NAME} or $VAR_NAME
    const refPattern = /\$\{([^}]+)\}|\$([A-Z_][A-Z0-9_]*)/g;
    
    const result = value.replace(refPattern, (match, bracedVar, unbracedVar) => {
      const refKey = bracedVar || unbracedVar;
      
      // Check in current data first
      if (data[refKey]) {
        if (!resolved[refKey]) {
          resolved[refKey] = resolve(refKey, data[refKey]);
        }
        return resolved[refKey];
      }
      
      // Check in global variables
      if (globalVars[refKey]) {
        return globalVars[refKey];
      }
      
      // Variable not found, keep original
      console.log(chalk.yellow(`⚠️  Reference not found: ${refKey}`));
      return match;
    });

    resolving.delete(key);
    return result;
  }

  // Resolve all variables
  Object.keys(data).forEach(key => {
    if (!resolved[key]) {
      resolved[key] = resolve(key, data[key]);
    }
  });

  return resolved;
}

/**
 * Check if a value contains variable references
 */
export function hasReferences(value: string): boolean {
  return /\$\{[^}]+\}|\$[A-Z_][A-Z0-9_]*/.test(value);
}

/**
 * Extract all variable references from a value
 */
export function extractReferences(value: string): string[] {
  const refs: string[] = [];
  const refPattern = /\$\{([^}]+)\}|\$([A-Z_][A-Z0-9_]*)/g;
  
  let match;
  while ((match = refPattern.exec(value)) !== null) {
    refs.push(match[1] || match[2]);
  }
  
  return refs;
}
