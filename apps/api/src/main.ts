import { loadConfig } from '@ayurfind/config';
import { createApi } from '@ayurfind/server';

const config = loadConfig();
const app = await createApi(config);
await app.listen(config.API_PORT, config.API_HOST);
console.log(`API listening on port ${config.API_PORT}`);
