// `code` is a stable identifier the client can map to a message; `message` is a readable fallback.
export class AppError extends Error {
    constructor(public status: number, message: string, public code = "ERROR", public details?: Record<string, unknown>) {
        super(message);
    }
}

export class NotFoundError extends AppError {
    constructor(message = "Resource not found") {
        super(404, message, "NOT_FOUND");
    }
}

export class ValidationError extends AppError {
    constructor(message: string, code = "VALIDATION") {
        super(400, message, code);
    }
}

export class ConflictError extends AppError {
    constructor(message: string, code = "CONFLICT", details?: Record<string, unknown>) {
        super(409, message, code, details);
    }
}
