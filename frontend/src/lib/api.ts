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

    const contentType = response.headers.get("content-type");

    if (!contentType?.includes("application/json")) {
        throw new Error("The server returned an unexpected response.");
    }

    const result = await response.json() as
        | ApiResponse<T>
        | ApiErrorResponse;

    if (result.success === false) {
        throw new Error(result.message);
    }

    if (!response.ok) {
        throw new Error("Something went wrong.");
    }

    return result;
};
