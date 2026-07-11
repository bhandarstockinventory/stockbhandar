/**
 * Zod Validation Middleware for Express
 *
 * Usage in route files:
 *   const validate = require('../middleware/validate');
 *   const { CreateProductSchema } = require('@app/validation');
 *   router.post('/', validate(CreateProductSchema), controller.create);
 *
 * On success: req.validated contains the parsed, type-safe data.
 * On failure: returns 400 with structured Zod error details.
 *
 * Adheres to: ADR-004 (Universal Zod Validation)
 */

function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: result.error.issues.map(issue => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      });
    }
    // Attach validated data — controllers can use req.validated for clean, parsed input
    req.validated = result.data;
    next();
  };
}

module.exports = validate;
