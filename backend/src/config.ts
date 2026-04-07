import dotenv from 'dotenv';
dotenv.config();

export const { 
  PORT = 3000, 
  DB_URL = 'mongodb://127.0.0.1:27017/weblarek' 
} = process.env;

export const JWT_CONFIG = {
  access: {
    secret: process.env.JWT_ACCESS_SECRET!,
    expiresIn: '10m',
  },
  refresh: {
    secret: process.env.JWT_REFRESH_SECRET!,
    expiresIn: '7d',
  },
} as const;
