const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');

test('Resend transport and contact rate limiting', async (t) => {
    const port = 43183;

    const bootstrap = `
        let calls = 0;

        global.fetch = async (url, options) => {
            const assert = require('node:assert/strict');

            assert.equal(url, 'https://api.resend.com/emails');
            assert.equal(options.method, 'POST');
            assert.equal(
                options.headers.Authorization,
                'Bearer mock-key'
            );

            const payload = JSON.parse(options.body);

            assert.equal(payload.from, 'onboarding@resend.dev');
            assert.deepEqual(payload.to, ['owner@example.com']);
            assert.equal(payload.reply_to, 'visitor@example.com');
            assert.ok(payload.html.includes('&lt;b&gt;'));
            assert.ok(!payload.html.includes('<b>'));
            assert.ok(options.signal);

            calls++;

            if (calls === 1) {
                return new Response(
                    JSON.stringify({ id: 'mock-email-id' }),
                    { status: 200 }
                );
            }

            if (calls === 2) {
                return new Response('{}', { status: 403 });
            }

            if (calls === 3) {
                throw new Error('Mock connection failure');
            }

            return new Response('{}', { status: 200 });
        };

        const app = require('./app.js');

        app.listen(Number(process.env.PORT), '127.0.0.1', () => {
            console.log('Contact test server ready');
        });
    `;

    const child = spawn(process.execPath, ['-e', bootstrap], {
        cwd: path.resolve(__dirname, '..'),
        env: {
            ...process.env,
            PORT: String(port),
            NODE_ENV: 'production',
            APP_ENV: 'qa',
            RESEND_API_KEY: 'mock-key',
            CONTACT_FROM: 'onboarding@resend.dev',
            CONTACT_TO: 'owner@example.com'
        },
        stdio: ['ignore', 'inherit', 'inherit']
    });

    child.on('exit', (code, signal) => {
        console.log('Child exit:', code, signal);
    });

    child.on('error', (error) => {
        console.error('Child error:', error.message);
    });

    t.after(() => child.kill());

    const base = 'http://127.0.0.1:' + port;

    let ready = false;

    for (let i = 0; i < 50; i++) {
        try {
            const response = await fetch(base);
            await response.text();
            if (response.ok) {
                ready = true;
                break;
            }
        } catch (error) {
            if (i === 49) {
                console.error('Readiness error:', error.message);
                console.error('Cause:', error.cause);
            }
        }

        await new Promise(resolve => setTimeout(resolve, 100));
    }

    assert.ok(ready, 'Test server did not start');

    async function submit() {
        const response = await fetch(base + '/contacto?lang=es', {
            method: 'POST',
            body: new URLSearchParams({
                nombre: 'QA Visitor',
                email: 'visitor@example.com',
                asunto: 'Transport test',
                mensaje: 'Testing <b>HTML</b> escaping'
            })
        });

        const body = await response.text();
        return { status: response.status, body };
    }

    await t.test('Successful provider response', async () => {
        const result = await submit();
        assert.equal(result.status, 200);
        assert.match(result.body, /Mensaje enviado correctamente/);
    });

    await t.test('Provider rejection', async () => {
        assert.equal((await submit()).status, 502);
    });

    await t.test('Connection failure', async () => {
        assert.equal((await submit()).status, 502);
    });

    await t.test('Invalid provider response', async () => {
        assert.equal((await submit()).status, 502);
    });

    await t.test('Fifth attempt remains permitted', async () => {
        assert.equal((await submit()).status, 502);
    });

    await t.test('Sixth attempt is rate limited', async () => {
        assert.equal((await submit()).status, 429);
    });
});
