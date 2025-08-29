const asyncHandler = (fn) => async (req, res, next) => {
    try {
        await fn(req, res, next);
    } catch (error) {
        res
        .status(error.code || 500)
        .json({
            success: "failed",
            message: error.message || "Internal Server Error"
        });
    }
};

export { asyncHandler };
