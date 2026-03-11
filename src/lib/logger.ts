type LogLevel = "debug" | "info" | "warn" | "error";

type LogContext = Record<string, unknown>;

function serializeError(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }

  if (typeof error === "object" && error !== null) {
    return error;
  }

  return { value: String(error) };
}

function log(level: LogLevel, message: string, context?: LogContext) {
  const payload = {
    level,
    message,
    ...context,
    timestamp: new Date().toISOString(),
  };

  // For now we simply log to the server console.
  // This can later be swapped to send logs to an external service.
  // eslint-disable-next-line no-console
  console[level === "error" ? "error" : level === "warn" ? "warn" : "log"](
    "[APP]",
    payload
  );
}

export function logError(
  message: string,
  error: unknown,
  context?: LogContext
) {
  log("error", message, {
    ...context,
    error: serializeError(error),
  });
}

export function logWarn(message: string, context?: LogContext) {
  log("warn", message, context);
}

export function logInfo(message: string, context?: LogContext) {
  log("info", message, context);
}

