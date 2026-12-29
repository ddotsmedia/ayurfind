import { loadConfig } from '@ayurfind/config';
import { createWorker } from '@ayurfind/server';

await createWorker(loadConfig());
console.log('Worker started');
