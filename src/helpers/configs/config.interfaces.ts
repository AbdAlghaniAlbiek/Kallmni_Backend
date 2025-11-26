export interface INodeConfig {
  APP_ENV: string;
  APP_PORT: number;
  UPLOAD_PATH: string;
}

export interface IBcryptConfig {
  SALT: number;
}

export interface IDatabaseConfig {
  DB_HOST: string;
  DB_USER: string;
  DB_PASSWORD: string;
  DB_PORT: number;
  DB_NAME: string;
  DATABASE_URL: string;
}

export interface IJwtConfig {
  JWT_SECRET_KEY: string;
  JWT_ALGORITHM: string;
  JWT_EXPIRES_IN: string;
}

export interface IThrottlerConfig {
  THROTTLER_TTL: number;
  THROTTLER_LIMIT: number;
  THROTTLER_BLOCK_DURATION: number;
}

// export interface IAzureConfig {
//   AZURE_CONNECTION_STRING: string;
//   AZURE_KEY: string;
//   AZURE_ACCOUNTNAME: string;
//   AZURE_CONTAINERNAME: string;
// }
