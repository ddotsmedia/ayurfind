import { spawn } from 'node:child_process';

export interface Result {
  ok: boolean;
  output: string;
  seconds: number;
}

/** Runs a command and keeps its output, so callers can print it only when it fails. */
export function run(command: string, env: NodeJS.ProcessEnv = {}): Promise<Result> {
  const started = performance.now();
  return new Promise((resolve) => {
    const child = spawn(command, { shell: true, env: { ...process.env, ...env } });
    let output = '';
    const keep = (chunk: Buffer) => (output += chunk.toString());
    child.stdout.on('data', keep);
    child.stderr.on('data', keep);
    child.on('close', (code) =>
      resolve({ ok: code === 0, output, seconds: (performance.now() - started) / 1000 }),
    );
  });
}

/** Runs one named step. Prints a single line, plus the output if it failed. */
export async function step(name: string, command: string, env?: NodeJS.ProcessEnv) {
  const { ok, output, seconds } = await run(command, env);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${seconds.toFixed(1)}s)`);
  if (!ok) console.log(output.trim());
  return ok;
}
