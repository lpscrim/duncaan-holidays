export function formatRichText(value?: string | null): string {
  if (!value) return "";

  const sanitized = value
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/on\w+="[^"]*"/gi, "")
    .replace(/on\w+='[^']*'/gi, "");

  return sanitized;
}
