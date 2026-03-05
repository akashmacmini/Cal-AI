export function success<T>(data: T, message?: string) {
  return { success: true, data, message };
}

export function error(message: string, statusCode?: number) {
  return { success: false, error: message };
}
