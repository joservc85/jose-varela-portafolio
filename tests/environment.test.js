const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { setTimeout: delay } = require('node:timers/promises');

for (const environment of ['qa', 'production']) {
    test(`SEO isolation: ${environment}`, async (t) => {
        const port = environment === 'qa' ? 43181 : 43182;
        const base = `http://127.0.0.1:${port}`;

        const child = spawn(process.execPath, ['app.js'], {
            env: {
                ...process.env,
                NODE_ENV: 'production',
                APP_ENV: environment,
                PORT: String(port)
            },
            stdio: ['ignore', 'pipe', 'pipe']
        });

        t.after(() => {
            child.kill();
        });

        await new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                reject(new Error('Server startup timeout'));
            }, 10000);

            child.stdout.on('data', (data) => {
                if (data.toString().includes(
                    `Portfolio listening on port ${port}`
                )) {
                    clearTimeout(timeout);
                    resolve();
                }
            });

            child.once('error', (error) => {
                clearTimeout(timeout);
                reject(error);
            });

            child.once('exit', (code) => {
                clearTimeout(timeout);
                reject(new Error(`Server exited: ${code}`));
            });
        });

        await delay(100);

        const expected = environment === 'qa'
            ? 'noindex, nofollow'
            : null;

        for (const route of [
            '/?lang=es',
            '/?lang=en',
            '/habilidades',
            '/proyectos',
            '/contacto',
            '/img/jose-varela.webp',
            '/docs/CV_Jose_Ramon_Varela_DevSecOps_Infrastructure_2026.pdf'
        ]) {
            const response = await fetch(base + route);
            assert.equal(response.status, 200, route);
            assert.equal(
                response.headers.get('x-robots-tag'),
                expected,
                route
            );
            await response.arrayBuffer();
        }

        const legacyCV = await fetch(
            base + '/docs/CV_Jose_Ramon_Varela_DevSecOps_FullStack.pdf',
            { redirect: 'manual' }
        );

        assert.equal(legacyCV.status, 301);
        assert.equal(
            legacyCV.headers.get('location'),
            '/docs/CV_Jose_Ramon_Varela_DevSecOps_Infrastructure_2026.pdf'
        );
        assert.equal(
            legacyCV.headers.get('x-robots-tag'),
            expected
        );
        await legacyCV.text();

        const currentCV = await fetch(
            base + '/docs/CV_Jose_Ramon_Varela_DevSecOps_FullStack.pdf'
        );
        assert.equal(currentCV.status, 200);
        assert.match(
            currentCV.headers.get('content-type'),
            /application\/pdf/
        );
        await currentCV.arrayBuffer();

        const robots = await fetch(base + '/robots.txt');
        assert.equal(robots.status, 200);
        const robotsBody = await robots.text();

        assert.match(robotsBody, /Allow: \//);

        const sitemap = await fetch(base + '/sitemap.xml');

        if (environment === 'qa') {
            assert.doesNotMatch(robotsBody, /Sitemap:/i);
            assert.equal(sitemap.status, 404);
        } else {
            assert.match(robotsBody, /Sitemap:/i);
            assert.equal(sitemap.status, 200);
        }

        await sitemap.text();

        const missing = await fetch(base + '/missing-test-page');
        assert.equal(missing.status, 404);
        assert.equal(
            missing.headers.get('x-robots-tag'),
            expected
        );
        await missing.text();
    });
}
