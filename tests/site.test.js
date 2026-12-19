const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('shared layout declares document language and SEO metadata', () => {
    const header = read('views/partials/header.ejs');
    assert.match(header, /<html lang="<%= lang %>">/);
    assert.match(header, /name="description"/);
    assert.match(header, /property="og:title"/);
    assert.match(header, /rel="canonical"/);
    assert.match(header, /hreflang="en"/);
    assert.match(header, /portfolio\.css/);
    assert.match(header, /aria-controls="primary-navigation"/);
    assert.match(header, /property="og:image:alt"/);
    assert.match(header, /name="twitter:card"/);
    assert.match(header, /name="twitter:image"/);
});

test('hero uses optimized WebP portrait and preserves social image', () => {
    const home = read('views/index.ejs');
    const header = read('views/partials/header.ejs');

    assert.match(home, /src="\/img\/jose-varela\.webp"/);
    assert.match(home, /fetchpriority="high"/);

    assert.ok(
        fs.existsSync(path.join(root, 'public/img/jose-varela.webp'))
    );

    assert.match(
        header,
        /property="og:image" content="https:\/\/jose-varela-portafolio\.onrender\.com\/img\/jose-varela\.png"/
    );
});

test('page templates use one shared main landmark', () => {
    for (const file of ['views/index.ejs', 'views/habilidades.ejs', 'views/proyectos.ejs', 'views/contacto.ejs', 'views/404.ejs']) {
        const template = read(file);
        assert.doesNotMatch(template, /<main\b|<\/main>/i, `${file} must rely on the shared layout main landmark`);
        assert.match(template, /partials\/header/);
        assert.match(template, /partials\/footer/);
    }
    const header = read('views/partials/header.ejs');
    const footer = read('views/partials/footer.ejs');
    assert.equal((header.match(/<main\b/g) || []).length, 1);
    assert.equal((footer.match(/<\/main>/g) || []).length, 1);
});

test('public project data does not contain demo passwords', () => {
    const app = read('app.js');
    const projects = read('views/proyectos.ejs');
    assert.doesNotMatch(app, /password\s*:/i);
    assert.doesNotMatch(projects, /credenciales|password/i);
});

test('contact handling includes validation, output escaping and abuse controls', () => {
    const app = read('app.js');
    assert.match(app, /express\.urlencoded\(\{ extended: false, limit: '10kb' \}\)/);
    assert.match(app, /function escapeHtml/);
    assert.match(app, /function contactRateLimit/);
    assert.match(app, /emailPattern/);
    assert.match(app, /Content-Security-Policy/);
    assert.match(app, /CONTACT_MAX_ATTEMPTS = 5/);
});

test('missing-page route has a matching template', () => {
    assert.match(read('app.js'), /res\.status\(404\)\.render\('404'/);
    assert.ok(fs.existsSync(path.join(root, 'views/404.ejs')));
});

test('current resume and crawler files are present', () => {
    assert.ok(fs.existsSync(path.join(root, 'public/docs/CV_Jose_Ramon_Varela_DevSecOps_Infrastructure_2026.pdf')));
    assert.ok(fs.existsSync(path.join(root, 'public/robots.txt')));
    assert.ok(fs.existsSync(path.join(root, 'public/sitemap.xml')));
});
