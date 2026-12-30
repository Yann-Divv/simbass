import pino from 'pino';
import { env } from '../config/env.js';

/**
 * Logger terstruktur (JSON). Pada mode development output dirapikan dengan
 * `pino-pretty`; di production tetap JSON agar ramah untuk agregasi log.
 */
export const logger = pino({
  level: env.LOG_LEVEL,
  ...(env.NODE_ENV === 'development'
    ? {
        transport: {
          target: 'pino-pretty',
          options: { colorize: true, translateTime: 'SYS:standard', ignore: 'pid,hostname' },
        },
      }
    : {}),
});
