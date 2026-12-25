import { env } from './config/env.js';
import { createApp } from './app.js';

const app = createApp();
app.listen(env.port, () => {
  console.log(`BUNA COFFEE API listening on port ${env.port} (${env.nodeEnv})`);
});
