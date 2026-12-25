// Used only by Jest so that ESM-only dependencies (e.g. htmlparser2 via sanitize-html) can be required from CommonJS tests.
module.exports = (api) => {
  const isTest = api.env('test');
  return isTest ? { presets: [['@babel/preset-env', { targets: { node: 'current' } }]] } : {};
};
