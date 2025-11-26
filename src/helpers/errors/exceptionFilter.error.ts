import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  LoggerService,
  Logger,
  HttpStatus,
} from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { ValidationError } from 'class-validator';
import { Request, Response } from 'express';

export class ExceptionFilterResponse {
  @ApiProperty({
    type: String,
  })
  message: string;

  @ApiProperty({
    type: Number,
  })
  status: number;

  @ApiProperty({
    type: String,
  })
  errorName: string;

  @ApiProperty({
    type: Date,
  })
  timestamp: Date;

  @ApiProperty({
    type: String,
  })
  path: string;
}

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private logger: Logger;
  constructor() {
    this.logger = new Logger();
  }

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();
    const message: any = exception.message;
    const errorName = exception.name;

    const exceptionMessage = {
      message,
      statusCode: status,
    };

    // catch unhandled errors in async calls
    process.on('uncaughtException', (err: Error) => {
      this.logger.log(
        `😱 Uncaught Exception Error: ${err.message}\n${err.stack}`,
      );
      exceptionMessage.message = 'Server Error';
      exceptionMessage.statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    });
    process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
      // NOTE: if you receive this error message, most likely there was an error within an
      // unresolved Promise or Observable without .catch() function. Please implement a proper .catch() function!
      this.logger.log(
        `😱 Unhandled Rejection Error: ${reason}\n${reason.stack}`,
      );
      exceptionMessage.message = 'Server Error';
      exceptionMessage.statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    });

    // Class validation error
    if (Array.isArray((exception.getResponse() as any).message)) {
      exceptionMessage.message = (exception.getResponse() as any).message;
    }

    console.log(exception.stack);

    response.status(status).json({
      ...exceptionMessage,
      errorName,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
