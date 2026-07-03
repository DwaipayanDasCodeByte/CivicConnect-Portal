const JWT_SECRET = process.env.JWT_SECRET || 'defaultsecret123';
const JWT_EXPIRES_IN = '30d';

if (!process.env.JWT_SECRET) {
  console.warn('⚠️ JWT_SECRET is not defined. Using default secret. Set JWT_SECRET in your .env for production.');
}

export { JWT_SECRET, JWT_EXPIRES_IN };
