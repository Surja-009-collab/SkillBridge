import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { verifySmtpConnection } from './services/emailService.js';

const startServer = async () => {
  if (!(await connectDB())) {
    throw new Error('MongoDB connection failed; the API server was not started.');
  }

  app.listen(env.port, () => {
    console.log(`Server running on port ${env.port}`);
    if (env.nodeEnv !== 'test') {
      verifySmtpConnection().catch((error) => {
        console.error('SMTP verification failed:', error.message);
      });
    }
  });
};

startServer().catch((error) => {
  console.error('Server startup failed:', error.message);
  process.exitCode = 1;
});
