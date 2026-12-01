export class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function assertInput(condition, message) {
  if (!condition) throw new RequestError(400, message);
}

export function dataObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function jsonObject(body) {
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { throw new RequestError(400, "Invalid JSON"); }
  }
  assertInput(dataObject(body), "A JSON object is required");
  return body;
}
