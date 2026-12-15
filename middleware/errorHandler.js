// Handle API and database errors
function errorHandler(error, req, res, next) {
    if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({
            error: 'Record already exists'
        });
    }

    if (error.name === 'SequelizeValidationError') {
        return res.status(400).json({
            error: error.errors.map(err => err.message).join(', ')
        });
    }

    if (error.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(400).json({
            error: 'Invalid database relationship'
        });
    }

    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'Invalid JSON format'
        });
    }

    console.error(error.message);

    res.status(500).json({
        error: 'Internal server error'
    });
}

module.exports = errorHandler;