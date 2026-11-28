import { API_URL } from "./config";

// Backend ko call karne ka common function
export async function api(path, { method = "GET", body, token } = {}) {
    const response = await fetch(`${API_URL}${path}`, {
        method,
        headers: {
            ...(body && !(body instanceof FormData)
                ? { "Content-Type": "application/json" }
                : {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: body
            ? body instanceof FormData
                ? body
                : JSON.stringify(body)
            : undefined,
    });

    const data = await response.json();

    if (!data.success) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
}
