const jwt = require('jsonwebtoken');
const { User } = require('../database');

// Verify the JWT token and identify the user
async function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'Access denied. No token provided'
        });
    }

    const token = authHeader.substring(7);
    let decoded;

    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ['HS256']
        });
    } catch (error) {
        return res.status(401).json({
            error: 'Invalid or expired token'
        });
    }

    try {
        const user = await User.findByPk(decoded.id);

        if (!user || user.tokenVersion !== decoded.tokenVersion) {
            return res.status(401).json({
                error: 'Invalid or expired session'
            });
        }

        req.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        next();
    } catch (error) {
        next(error);
    }
}

module.exports = requireAuth;