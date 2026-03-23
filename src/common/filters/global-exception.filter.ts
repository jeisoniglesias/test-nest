import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { QueryFailedError, EntityNotFoundError } from 'typeorm';

interface ErrorResponse {
  success: false;
  statusCode: number;
  error: string;
  message: string | string[];
  path: string;
  timestamp: string;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const { statusCode, message, error } = this.resolveException(exception);

    const body: ErrorResponse = {
      success: false,
      statusCode,
      error,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    };

    // Log errores 5xx siempre, 4xx solo en desarrollo
    if (statusCode >= 500) {
      this.logger.error(
        `[${request.method}] ${request.url} → ${statusCode}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    } else if (process.env.NODE_ENV === 'development') {
      this.logger.warn(`[${request.method}] ${request.url} → ${statusCode}: ${message}`);
    }

    response.status(statusCode).json(body);
  }

  private resolveException(exception: unknown): {
    statusCode: number;
    message: string | string[];
    error: string;
  } {
    // Excepciones nativas de NestJS (HttpException)
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const res = exception.getResponse();

      // NestJS puede devolver string o un objeto con message array (class-validator)
      if (typeof res === 'string') {
        return { statusCode: status, message: res, error: exception.name };
      }

      const resObj = res as Record<string, any>;
      return {
        statusCode: status,
        message: resObj.message ?? exception.message,
        error: resObj.error ?? exception.name,
      };
    }

    // Errores de TypeORM — query fallida
    if (exception instanceof QueryFailedError) {
      const err = exception as any;

      // Duplicado (unique constraint) — MySQL error 1062
      if (err.errno === 1062 || err.code === 'ER_DUP_ENTRY') {
        return {
          statusCode: HttpStatus.CONFLICT,
          message: 'Ya existe un registro con esos datos',
          error: 'Conflict',
        };
      }

      // Foreign key violation — MySQL error 1451 / 1452
      if (err.errno === 1451 || err.errno === 1452) {
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'No se puede completar la operación por restricciones de integridad',
          error: 'Bad Request',
        };
      }

      return {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Error en la base de datos',
        error: 'Database Error',
      };
    }

    // Entidad no encontrada por TypeORM
    if (exception instanceof EntityNotFoundError) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Recurso no encontrado',
        error: 'Not Found',
      };
    }

    // Cualquier otro error no controlado
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Error interno del servidor',
      error: 'Internal Server Error',
    };
  }
}
