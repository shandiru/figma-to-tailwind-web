import app from './app.js';
import { env } from './config/env.js';

// Hostinger expects the server to call listen() immediately at startup.
// API routes connect to MongoDB through requireDatabase middleware when needed.
app.listen(env.port, () => console.log(`API listening on http://localhost:${env.port}`));
