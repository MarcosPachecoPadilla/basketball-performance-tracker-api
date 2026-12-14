// Log incoming API requests
function logger(req, res, next) {
    console.log(`${req.method} ${req.url}`);
    next();
}

module.exports = logger;