# Portafolio profesional - V2

## Base técnica
- Node.js 20.x
- Express 5
- EJS
- Tailwind CSS 3
- Hoja visual corporativa en `public/css/portfolio.css`

## Cambios V2
- Refinamiento de jerarquía tipográfica, espaciado y legibilidad.
- Mejor tratamiento visual de proyectos, competencias y trayectoria.
- Estados hover/focus y soporte para `prefers-reduced-motion`.
- Ajustes responsive para escritorio, tablet y móvil.
- Correcciones de ortografía visibles en las vistas.
- Nodemailer fijado a 10.6.7, versión que el usuario verificó localmente con `npm audit` sin vulnerabilidades.

## Instalación reproducible

El `package-lock.json` incluido debe regenerarse en el entorno de instalación para incorporar las versiones transitivas seguras que npm resuelva desde el registro. Ejecutar:

```bash
nvm use 20
npm install
npm audit
npm run build
npm test
PORT=3001 npm start
```

No utilizar `npm audit fix --force`. Confirmar que `npm audit` informa cero vulnerabilidades antes de publicar. Después de `npm install`, conservar el `package-lock.json` generado y versionarlo junto con `package.json`.

## Validación pendiente
- Prueba visual manual en escritorio, tablet y móvil.
- Prueba real del formulario Gmail con credenciales locales protegidas en `.env`.
- Verificación final de `npm audit` y `npm ci` con el lockfile regenerado.
- Staging en Render antes de producción.

## Seguridad
No publicar `.env`, credenciales SMTP, datos privados, IP internas ni información de sistemas empresariales confidenciales. Los casos empresariales del portafolio deben mantenerse generalizados.
