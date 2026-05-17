export const validators = {
  required: (v, label) => !v || String(v).trim() === "" ? `${label} is required` : null,
  email: (v) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "Enter a valid email" : null,
  phone: (v) => !/^[6-9]\d{9}$/.test(v?.replace(/\s/g,"")) ? "Enter valid 10-digit phone" : null,
  minLen: (v, n, label) => String(v||"").length < n ? `${label} must be at least ${n} characters` : null,
  positive: (v, label) => isNaN(v)||+v<=0 ? `${label} must be greater than 0` : null,
  nonNegative: (v, label) => isNaN(v)||+v<0 ? `${label} cannot be negative` : null,
  maxVal: (v, max, label) => +v > max ? `${label} cannot exceed ${max}` : null,
  sku: (v) => !/^[A-Za-z0-9\-_]+$/.test(v) ? "SKU can only have letters, numbers, - and _" : null,
  noScript: (v) => /<script|javascript:|on\w+=/i.test(v) ? "Invalid characters detected" : null,
};
export function validate(rules) {
  const errors = {};
  for (const [field, checks] of Object.entries(rules)) {
    for (const check of checks) { if (check) { errors[field] = check; break; } }
  }
  return { errors, isValid: Object.keys(errors).length === 0 };
}
export function sanitize(str) {
  if (!str) return "";
  return String(str).replace(/<[^>]*>/g,"").replace(/[<>"'`]/g,"").trim();
}