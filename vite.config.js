import { defineConfig } from 'vite';
import { resolve } from 'node:path';

/** MPA routes — Vite dev/preview serve root index.html for /route without a trailing slash. */
const MPA_ROUTES = [
  '/about',
  '/more-work',
  '/work/redesigned-payment-pages',
  '/work/white-label-evolution',
  '/work/b2b-trainer-dashboard',
  '/work/b2c-learner-app',
  // Legacy draft URLs redirect to the live case studies.
  '/work/b2b-trainer-dashboard-draft',
  '/work/white-label-evolution-draft',
  '/work/redesigned-payment-pages-draft',
  '/work/b2c-learner-app-draft',
  '/work/putting-common-sense-back-into-ios',
  '/work/design-engineering-the-new-ai-process',
  '/work/tech-for-humans',
  '/work/app-graphics-automation',
  '/work/admin-redesign',
];

function isViteInternalPath(pathname) {
  return (
    pathname.startsWith('/@') ||
    pathname.startsWith('/src/') ||
    pathname.startsWith('/node_modules/') ||
    pathname.startsWith('/assets/') ||
    /\.[a-zA-Z0-9]+$/.test(pathname)
  );
}

function mpaRouteRewrite() {
  const rewrite = (req, _res, next) => {
    const raw = req.url || '';
    const q = raw.indexOf('?');
    const pathname = (q === -1 ? raw : raw.slice(0, q)) || '/';
    const search = q === -1 ? '' : raw.slice(q);

    if (
      pathname === '/' ||
      pathname.endsWith('/') ||
      isViteInternalPath(pathname)
    ) {
      return next();
    }

    if (pathname === '/resume') {
      req.url = `/resume.pdf${search}`;
      return next();
    }

    if (MPA_ROUTES.includes(pathname)) {
      req.url = `${pathname}/index.html${search}`;
    }

    next();
  };

  return {
    name: 'mpa-route-rewrite',
    configureServer(server) {
      server.middlewares.use(rewrite);
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite);
    },
  };
}

export default defineConfig({
  plugins: [mpaRouteRewrite()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        about: resolve(__dirname, 'about/index.html'),
        moreWork: resolve(__dirname, 'more-work/index.html'),
        cosmo: resolve(__dirname, 'work/redesigned-payment-pages/index.html'),
        whitelabel: resolve(__dirname, 'work/white-label-evolution/index.html'),
        trainer: resolve(__dirname, 'work/b2b-trainer-dashboard/index.html'),
        b2c: resolve(__dirname, 'work/b2c-learner-app/index.html'),
        // Draft redirect HTML is not a Vite build input — vercel.json handles
        // those routes. Bundling them fails (EISDIR) because <link canonical>
        // points at a directory Vite tries to read as an asset.
        ios: resolve(__dirname, 'work/putting-common-sense-back-into-ios/index.html'),
        aiProcess: resolve(__dirname, 'work/design-engineering-the-new-ai-process/index.html'),
        appGraphics: resolve(__dirname, 'work/app-graphics-automation/index.html'),
        adminRedesign: resolve(__dirname, 'work/admin-redesign/index.html'),
        techForHumans: resolve(__dirname, 'work/tech-for-humans/index.html'),
      },
    },
  },
});
