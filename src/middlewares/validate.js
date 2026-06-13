const { ZodError } = require('zod');

/**
 * Middleware factory untuk validasi request menggunakan Zod schema.
 *
 * @param {ZodSchema} schema - Zod schema untuk validasi
 * @param {'body'|'params'|'query'} source - Bagian request yang divalidasi
 */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    try {
      const parsed = schema.parse(req[source]);
      req[source] = parsed;
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const issues = err.issues || err.errors || [];
        const errors = issues.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));
        return res.status(400).json({
          success: false,
          message: errors[0]?.message || 'Validasi gagal',
          errors,
        });
      }
      next(err);
    }
  };
}

module.exports = validate;