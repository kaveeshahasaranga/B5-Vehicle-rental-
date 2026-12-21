exports.sendSuccess = (res, data = {}, message = 'Operation completed', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};
