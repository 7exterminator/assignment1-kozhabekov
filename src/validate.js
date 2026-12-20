const STATUSES = ['todo', 'in-progress', 'done'];
const FIELDS = ['title', 'description', 'status', 'dueDate'];
const REQUIRED = ['title', 'status'];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const rules = {
  title: (v) =>
    typeof v === 'string' && v.length >= 1 && v.length <= 100
      ? null
      : 'title must be a string of 1-100 characters',
  description: (v) => (typeof v === 'string' ? null : 'description must be a string'),
  status: (v) =>
    STATUSES.includes(v) ? null : `status must be one of: ${STATUSES.join(', ')}`,
  dueDate: (v) => (isValidDate(v) ? null : 'dueDate must be a valid date in YYYY-MM-DD format'),
};

function validate(body, { partial = false } = {}) {
  const errors = [];
  const data = {};
  for (const field of FIELDS) {
    const value = body[field];
    if (value === undefined) {
      if (!partial && REQUIRED.includes(field)) errors.push(`${field} is required`);
      continue;
    }
    const message = rules[field](value);
    if (message) errors.push(message);
    else data[field] = value;
  }
  return { errors, data };
}

module.exports = { validate };
