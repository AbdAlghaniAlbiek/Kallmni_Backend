import { resolve } from 'path';

import envFilePath from './config.helper';
import {
  // IAzureConfig,
  IBcryptConfig,
  IDatabaseConfig,
  IJwtConfig,
  INodeConfig,
  IThrottlerConfig,
} from './config.interfaces';

envFilePath(resolve(process.cwd(), '.env'));

export function nodeConfig(): INodeConfig {
  return {
    APP_ENV: process.env.APP_ENV as string,
    APP_PORT: parseInt(<string>process.env.APP_PORT, 10),
    UPLOAD_PATH: process.env.UPLOAD_PATH as string,
  };
}

export function bcryptConfig(): IBcryptConfig {
  return {
    SALT: parseInt(<string>process.env.HASH_SALT, 10),
  };
}

export function dbConfig(): IDatabaseConfig {
  return {
    DB_HOST: process.env.DB_HOST as string,
    DB_USER: process.env.DB_USER as string,
    DB_PASSWORD: process.env.DB_PASSWORD as string,
    DB_PORT: parseInt(<string>process.env.DB_PORT, 10),
    DB_NAME: process.env.DB_NAME as string,
    DATABASE_URL: process.env.DATABASE_URL as string,
  };
}

export function jwtConfig(): IJwtConfig {
  return {
    JWT_SECRET_KEY: process.env.JWT_SECRET_KEY as string,
    JWT_ALGORITHM: process.env.JWT_ALGORITHM as string,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN as string,
  };
}

// export function AzureConfig(): IAzureConfig {
//   return {
//     AZURE_ACCOUNTNAME: process.env.AZURE_ACCOUNTNAME as string,
//     AZURE_CONNECTION_STRING: process.env.AZURE_CONNECTION_STRING as string,
//     AZURE_CONTAINERNAME: process.env.AZURE_CONTAINERNAME as string,
//     AZURE_KEY: process.env.AZURE_KEY as string,
//   };
// }

export function throttlerConfig(): IThrottlerConfig {
  return {
    THROTTLER_TTL: Number.parseInt(<string>process.env.THROTTLER_TTL, 10),
    THROTTLER_LIMIT: Number.parseInt(<string>process.env.THROTTLER_LIMIT, 10),
    THROTTLER_BLOCK_DURATION: Number.parseInt(
      <string>process.env.THROTTLER_BLOCK_DURATION,
      10,
    ),
  };
}
