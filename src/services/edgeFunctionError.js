export async function extractEdgeFunctionError(error, data, fallbackMessage) {
  if (data?.error) {
    const extra = data.details || data.reason || data.description;
    return new Error(extra ? `${data.error}: ${extra}` : data.error);
  }

  if (!error) {
    return new Error(fallbackMessage || "Request failed");
  }

  if (error.context && typeof error.context.json === "function") {
    try {
      const response =
        typeof error.context.clone === "function"
          ? error.context.clone()
          : error.context;
      const body = await response.json();
      if (body?.error || body?.message) {
        const base = body.error || body.message;
        const extra = body.details || body.reason || body.description;
        return new Error(extra ? `${base}: ${extra}` : base);
      }
    } catch {
      try {
        const text = await error.context.text();
        if (text) {
          return new Error(text);
        }
      } catch {
        // Fall through to default error message
      }
    }
  }

  return new Error(error.message || fallbackMessage || "Request failed");
}
