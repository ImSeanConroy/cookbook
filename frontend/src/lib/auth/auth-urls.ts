function sanitizeUrlPart(value: string) {
  return value.replace(/\r?\n/g, "").trim()
}

export function toFrontendUrl(path: string) {
  return new URL(sanitizeUrlPart(path), window.location.origin).toString()
}
