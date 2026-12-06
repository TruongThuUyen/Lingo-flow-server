import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

// ========================================================================= //
//                                 CONSTANTS                                 //
// ========================================================================= //

/** Everything is written under `<project root>/logs`. */
const LOG_DIR = path.resolve(process.cwd(), 'logs');

// ========================================================================= //
//                                 FUNCTIONS                                 //
// ========================================================================= //

/**
 * Append a value to `logs/<name>.log`, stamped with the current time, so a
 * response can be reviewed later without digging through the terminal.
 *
 * Objects are pretty-printed as JSON; circular references are replaced with
 * `"[Circular]"` instead of throwing.
 *
 * @param name Name of the log file (without the `.log` extension).
 * @param data Anything to write: string, object, array, error...
 */
export async function logToFile(name: string, data: unknown): Promise<void> {
  await mkdir(LOG_DIR, { recursive: true });

  const filePath = path.join(LOG_DIR, `${name}.log`);
  const stamp = new Date().toISOString();
  const body =
    typeof data === 'string'
      ? data
      : (JSON.stringify(data, safeReplacer(), 2) ?? String(data));

  await appendFile(filePath, `\n===== ${stamp} =====\n${body}\n`, 'utf8');
}

// ========================================================================= //
//                                  HELPERS                                  //
// ========================================================================= //

/** Avoids `TypeError: Converting circular structure to JSON`. */
function safeReplacer(): (key: string, value: unknown) => unknown {
  const seen = new WeakSet<object>();

  return function (_key: string, value: unknown): unknown {
    if (typeof value === 'object' && value !== null) {
      if (seen.has(value)) {
        return '[Circular]';
      }

      seen.add(value);
    }

    return value;
  };
}
