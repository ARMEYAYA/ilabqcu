import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/db.js';
import { ensureDefaultAdmin } from './seedAdmin.js';

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  await connectDatabase();
  await ensureDefaultAdmin();
  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
