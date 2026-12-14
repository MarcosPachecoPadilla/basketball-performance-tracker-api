// Validate the fields and data types in a request body
function validateBody(fields) {
    return (req, res, next) => {
        if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
            return res.status(400).json({ error: 'A JSON object is required' });
        }

        const keys = Object.keys(req.body);

        if (keys.length === 0) {
            return res.status(400).json({ error: 'Request body cannot be empty' });
        }

        for (const key of keys) {
            if (!Object.keys(fields).includes(key)) {
                return res.status(400).json({ error: `Invalid field: ${key}` });
            }

            const value = req.body[key];

            if (fields[key] === 'string') {
                if (typeof value !== 'string' || value.trim() === '') {
                    return res.status(400).json({
                        error: `${key} must be a non-empty string`
                    });
                }
            }

            if (fields[key] === 'integer') {
                if (!Number.isInteger(value) || value < 0) {
                    return res.status(400).json({
                        error: `${key} must be a non-negative integer`
                    });
                }
            }
        }

        next();
    };
}

module.exports = validateBody;