const { applicationDefault, getApps, initializeApp } = require('firebase-admin/app');
const { getAppCheck } = require('firebase-admin/app-check');

module.exports = async function waiterAppCheck(req, res, next) {
  const projectId = process.env.WAITER_FIREBASE_PROJECT_ID?.trim();
  const appId = process.env.WAITER_FIREBASE_APP_ID?.trim();
  const token = req.get('X-Firebase-AppCheck');
  if (!projectId || !appId) {
    return res.status(503).json({ message: 'El acceso móvil aún no está configurado.' });
  }
  if (!token || token.length > 4096) {
    return res.status(401).json({ message: 'Abre la aplicación oficial de camareros.' });
  }

  try {
    const app = getApps().find(({ name }) => name === 'camareros') ??
      initializeApp({ projectId, credential: applicationDefault() }, 'camareros');
    const verificado = await getAppCheck(app).verifyToken(token, { consume: true });
    if (verificado.appId !== appId || verificado.alreadyConsumed !== false) {
      return res.status(401).json({ message: 'La verificación de la aplicación no es válida.' });
    }
  } catch (error) {
    if (['app-check/invalid-argument', 'app-check/unauthenticated', 'app-check/app-check-token-expired'].includes(error.code)) {
      return res.status(401).json({ message: 'La verificación de la aplicación no es válida.' });
    }
    console.error('Error verificando la app de camareros:', error.code || error.name);
    return res.status(503).json({ message: 'No se pudo verificar la aplicación.' });
  }
  next();
};
