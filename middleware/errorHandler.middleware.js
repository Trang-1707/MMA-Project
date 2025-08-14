const errorHandler = (err, req, res, next) => {
    if (err.name === 'ValidationError') {
        const errors = Object.keys(err.errors).map(field => ({
            field,
            message: err.errors[field].message
        }));

        return res.status(400).json({
            message: 'Validation error',
            errors
        });
    }

    res.status(err.status || 500).json({
        error: {
            status: err.status || 500,
            message: err.message || "Internal Server Error"
        }
    });
};

module.exports = errorHandler;
