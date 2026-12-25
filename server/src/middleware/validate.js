// Validates req[source] against a Zod schema and replaces it with the parsed (trimmed, defaulted) value.
export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return next(result.error);
    }
    req[source] = result.data;
    return next();
  };
}
