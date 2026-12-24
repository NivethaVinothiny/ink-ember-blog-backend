const { HttpError } = require('./http');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Tiny declarative validator.
 * rules: { field: (value, body) => 'error message' | undefined }
 */
function validate(body, rules) {
  const errors = {};
  for (const [field, rule] of Object.entries(rules)) {
    const msg = rule(body[field], body);
    if (msg) errors[field] = msg;
  }
  if (Object.keys(errors).length) throw new HttpError(400, 'Please correct the highlighted fields', errors);
}

const v = {
  text: (label, min, max) => (val) => {
    const s = typeof val === 'string' ? val.trim() : '';
    if (s.length < min) return `${label} must be at least ${min} characters`;
    if (s.length > max) return `${label} must be at most ${max} characters`;
  },
  optionalText: (label, max) => (val) => {
    if (val == null || val === '') return;
    if (typeof val !== 'string') return `${label} must be text`;
    if (val.trim().length > max) return `${label} must be at most ${max} characters`;
  },
  email: (val) => {
    if (typeof val !== 'string' || !EMAIL_RE.test(val.trim()) || val.length > 254) return 'Enter a valid email address';
  },
  password: (val) => {
    if (typeof val !== 'string' || val.length < 8) return 'Password must be at least 8 characters';
    if (val.length > 72) return 'Password must be at most 72 characters';
    if (!/[A-Za-z]/.test(val) || !/\d/.test(val)) return 'Password must include a letter and a number';
  },
  oneOf: (label, list) => (val) => {
    if (!list.includes(val)) return `${label} must be one of: ${list.join(', ')}`;
  },
};

module.exports = { validate, v, EMAIL_RE };
