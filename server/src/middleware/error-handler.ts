import type { ErrorRequestHandler, RequestHandler } from 'express'
import { ZodError } from 'zod'

import { AppError } from '../errors/app-error.js'

const zodFields = (error: ZodError) => {
  const fields: Record<string, string> = {}

  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? 'form')
    fields[field] ??= issue.message
  }

  return fields
}

export const notFoundHandler: RequestHandler = (request, response) => {
  response.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Route ${request.method} ${request.path} was not found.`,
    },
  })
}

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _request,
  response,
  _next,
) => {
  void _next

  if (error instanceof ZodError) {
    response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Please correct the highlighted fields.',
        fields: zodFields(error),
      },
    })
    return
  }

  if (error instanceof AppError) {
    const body: {
      error: {
        code: string
        message: string
        fields?: Record<string, string>
      }
    } = {
      error: {
        code: error.code,
        message: error.message,
      },
    }

    if (error.fields) {
      body.error.fields = error.fields
    }

    response.status(error.status).json(body)
    return
  }

  if (
    error instanceof SyntaxError &&
    'type' in error &&
    error.type === 'entity.parse.failed'
  ) {
    response.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'The request body must contain valid JSON.',
      },
    })
    return
  }

  console.error(error)
  response.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong. Please try again.',
    },
  })
}
