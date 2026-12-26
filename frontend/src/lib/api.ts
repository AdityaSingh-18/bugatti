export type ApiResponse<T> = {
    success: true;
    data: T;
    count?: number;
    pagination?: {
        hasMore: boolean;
        nextOffset: number | null;
    };
};

type ApiErrorResponse = {
    success: false;
    message: string;
};

export const AUTH_RECHECK_EVENT = "cms:auth-recheck";

// API error with HTTP status
export class ApiError extends Error {
    readonly status: number;

    constructor(message: string, status: number) {
        super(message);

        this.name = "ApiError";
        this.status = status;
    }
}

export const api = async <T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<ApiResponse<T>> => {
    const headers = new Headers(options.headers);

    if (!headers.has("Accept")) {
        headers.set("Accept", "application/json");
    }

    const response = await fetch(`/api${endpoint}`, {
        ...options,
        headers,
    });

    // Recheck authentication after denied protected requests
    if (
        (
            endpoint.startsWith("/admin/") ||
            endpoint.startsWith("/account/")
        ) &&
        (
            response.status === 401 ||
            response.status === 403
        )
    ) {
        window.dispatchEvent(
            new Event(AUTH_RECHECK_EVENT)
        );
    }

    const contentType = response.headers.get("content-type");

    if (!contentType?.includes("application/json")) {
        throw new ApiError(
            "The server returned an unexpected response.",
            response.status
        );
    }

    const result = await response.json() as
        | ApiResponse<T>
        | ApiErrorResponse;

    if (result.success === false) {
        throw new ApiError(
            result.message,
            response.status
        );
    }

    if (!response.ok) {
        throw new ApiError(
            "Something went wrong.",
            response.status
        );
    }

    return result;
};
