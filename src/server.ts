import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import router from './routes/index.js';

/**
 * Entrypoint that wires together middlewares, routers, and error handling for the Aqarkom API surface.
 * Keeping this file intentionally compact mirrors the upstream CRM service layout where server setup is isolated.
 */
const app = express();

// Enable CORS so that the React console and any external integrations can consume the API securely across origins.
app.use(cors());
// Parse JSON payloads for every incoming request because all endpoints exchange structured JSON documents.
app.use(express.json());
// Attach request logging to support debugging sessions and operational observability in parity with the CRM baseline.
app.use(morgan('dev'));
// Mount the versioned API router so that all domain routes stay grouped under the /api namespace.
app.use('/api', router);

// Centralized error handler guarantees consistent JSON error envelopes and shields stack traces from clients.
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status = err.status ?? 500;
  const message = err.code ?? err.message ?? 'Internal Server Error';
  res.status(status).json({ message, details: err.details });
});

// Resolve the listen port from environment for deployment parity while defaulting to local developer expectations.
const port = process.env.PORT ? Number(process.env.PORT) : 4000;

// Kick off the HTTP listener, matching the operational ergonomics of the original CRM server boot routine.
app.listen(port, () => {
  console.log(`Aqarkom API server listening on port ${port}`);
});

export default app;
