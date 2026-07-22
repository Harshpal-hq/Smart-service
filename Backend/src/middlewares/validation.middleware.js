const validate = (validatorFunction) => {
    return async (req, res, next) => {
        try {
            const errors = await validatorFunction(req.body || {});

            if (errors && errors.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: "Validation Failed",
                    errors
                });
            }

            next();
        } catch (err) {
            next(err);
        }
    };
};

module.exports = { validate };
