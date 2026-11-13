const errorHandler = (err, req, res, next) => {
  console.error("[Error Handler]", err);

  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "File too large. Maximum allowed size is 10 MB.",
      });
    }
    return res.status(400).json({
      success: false,
      message: `File upload error: ${err.message}`,
    });
  }

  // Multer custom fileFilter error or busboy form error
  if (
    err.message?.includes("Invalid file format") ||
    err.message?.includes("Unexpected end of form") ||
    err.status === 400 ||
    err.statusCode === 400
  ) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  if (err.message?.includes("ML inference failed") || err.message?.includes("Inference unavailable")) {
    return res.status(503).json({
      success: false,
      message: err.message,
    });
  }

  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: err.message,
      errors: Object.values(err.errors).map((e) => e.message),
    });
  }

  const statusCode = err.statusCode || (res.statusCode !== 200 ? res.statusCode : 500);
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
};

module.exports = errorHandler;
