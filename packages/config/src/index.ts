export type Environment = 'development' | 'staging' | 'production'

export interface ApiConfig {
  baseUrl: string
  timeout: number
  retries: number
}

export interface AuthConfig {
  jwtSecret: string
  accessTokenExpiry: number
  refreshTokenExpiry: number
}

export interface AppConfig {
  name: string
  version: string
  environment: Environment
  api: ApiConfig
  auth: AuthConfig
}

const getEnv = (key: string, defaultValue: string = ''): string => {
  return import.meta.env[key] ?? process.env[key] ?? defaultValue
}

export const defaultConfig: AppConfig = {
  name: 'CoolAi',
  version: '1.0.0',
  environment: (getEnv('NODE_ENV', 'development') as Environment),
  api: {
    baseUrl: getEnv('VITE_API_URL', 'http://localhost:8000'),
    timeout: 30000,
    retries: 3,
  },
  auth: {
    jwtSecret: getEnv('VITE_JWT_SECRET', 'dev-secret-key'),
    accessTokenExpiry: 3600,
    refreshTokenExpiry: 2592000,
  },
}

export let config: AppConfig = defaultConfig

export function setConfig(newConfig: Partial<AppConfig>): void {
  config = { ...config, ...newConfig }
}

export function resetConfig(): void {
  config = { ...defaultConfig }
}
