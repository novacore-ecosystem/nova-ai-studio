/** Text of a caught error for toasts and inline messages */
export function errorMessage(error: unknown): string {
    if (error instanceof Error && error.message) return error.message;
    return "Something went wrong";
}
