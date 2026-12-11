function notFound(req, res) { res.status(404).json({ message: 'Route not found' }); }
function errorHandler(err, req, res, next) {
  const status = err.status || (err.name === 'ValidationError' ? 400 : 500);
  res.status(status).json({ message: status === 500 ? 'Internal server error' : err.message });
}
module.exports = { notFound, errorHandler };
