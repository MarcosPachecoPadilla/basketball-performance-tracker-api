// Validate the fields provided in the request body
function validateBody(fields, required = []) {
    return (req, res, next) => {
        if (!req.body || typeof req.body !== 'object' ||
            Array.isArray(req.body)) {
            return res.status(400).json({
                error: 'A valid JSON body is required'
            });
        }

        if (Object.keys(req.body).length === 0) {
            return res.status(400).json({
                error: 'Request body cannot be empty'
            });
        }

        for (const field of required) {
            if (req.body[field] === undefined) {
                return res.status(400).json({
                    error: `${field} is required`
                });
            }
        }

        for (const field of Object.keys(req.body)) {
            if (!Object.prototype.hasOwnProperty.call(fields, field)) {
                return res.status(400).json({
                    error: `Invalid field: ${field}`
                });
            }

            const value = req.body[field];
            const type = fields[field];

            if (type === 'string' &&
                (typeof value !== 'string' || value.trim() === '')) {
                return res.status(400).json({
                    error: `${field} must be a non-empty string`
                });
            }

            if (type === 'integer' &&
                (!Number.isSafeInteger(value) || value < 0)) {
                return res.status(400).json({
                    error: `${field} must be a non-negative integer`
                });
            }

            if (type === 'id' &&
                (!Number.isSafeInteger(value) || value < 1)) {
                return res.status(400).json({
                    error: `${field} must be a positive integer`
                });
            }

            if (type === 'date') {
                if (typeof value !== 'string' ||
                    !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
                    return res.status(400).json({
                        error: 'Date must use YYYY-MM-DD format'
                    });
                }

                const date = new Date(value);

                if (isNaN(date.getTime()) ||
                    date.toISOString().slice(0, 10) !== value) {
                    return res.status(400).json({
                        error: 'Invalid date'
                    });
                }
            }

            if (type === 'result' && !['win', 'loss'].includes(value)) {
                return res.status(400).json({
                    error: 'Result must be win or loss'
                });
            }
        }

        next();
    };
}

module.exports = validateBody;