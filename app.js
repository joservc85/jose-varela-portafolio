const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
const port = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';
const isQA = process.env.APP_ENV === 'qa';
const contactAttempts = new Map();
const CONTACT_WINDOW_MS = 15 * 60 * 1000;
const CONTACT_MAX_ATTEMPTS = 5;

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use((req, res, next) => {
    if (isQA) res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Content-Security-Policy', [
        "default-src 'self'",
        "base-uri 'self'",
        "object-src 'none'",
        "frame-ancestors 'none'",
        "form-action 'self'",
        "img-src 'self' data: https:",
        "style-src 'self' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "script-src 'self'"
    ].join('; '));
    if (isProduction) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    next();
});

app.use(express.urlencoded({ extended: false, limit: '10kb' }));
app.use(express.json({ limit: '10kb' }));
if (isQA) {
    app.get('/robots.txt', (req, res) => {
        res.type('text/plain').send('User-agent: *\nAllow: /\n');
    });

    app.get('/sitemap.xml', (req, res) => {
        res.status(404).type('text/plain').send('Not found');
    });
}

app.get('/docs/CV_Jose_Ramon_Varela_DevSecOps_FullStack.pdf', (req, res) => {
    res.redirect(301, '/docs/CV_Jose_Ramon_Varela_DevSecOps_Infrastructure_2026.pdf');
});

app.use(express.static(path.join(__dirname, 'public'), { maxAge: isProduction ? '1d' : 0 }));

app.use((req, res, next) => {
    const requestedLanguage = req.query.lang;
    res.locals.lang = requestedLanguage === 'en' ? 'en' : 'es';
    res.locals.currentPath = req.path;
    res.locals.isEnglish = res.locals.lang === 'en';
    res.locals.linkedinUrl = 'https://www.linkedin.com/in/jose-ramon-varela-contreras';
    res.locals.githubUrl = 'https://github.com/joservc85';
    res.locals.portfolioUrl = 'https://jose-varela-portafolio.onrender.com';
    next();
});

const projects = [
    {
        id: 'totalnet', featured: true, confidential: true,
        categoryEs: 'Infraestructura empresarial', categoryEn: 'Enterprise infrastructure',
        nameEs: 'Infraestructura de aplicaciónes y virtualización - TotalNet',
        nameEn: 'Application infrastructure and virtualization - TotalNet',
        descriptionEs: 'Implementación y administración de infraestructura sobre servidores fisicos y máquinas virtuales VMware ESXi. Provisionamiento de recursos, redes virtuales, almacenamiento Linux con LVM, PostgreSQL, Apache Tomcat, certificados TLS y despliegue de servicios API mediante paquetes JAR.',
        descriptionEn: 'Implementation and administration of infrastructure on physical servers and VMware ESXi virtual machines. Resource provisioning, virtual networking, Linux LVM storage, PostgreSQL, Apache Tomcat, TLS certificates and API service deployments using JAR packages.',
        technologies: ['VMware ESXi', 'Linux', 'LVM', 'PostgreSQL', 'Apache Tomcat', 'Java', 'TLS/SSL', 'API deployment']
    },
    {
        id: 'crm-platform', featured: true, confidential: true,
        categoryEs: 'Plataforma distribuida', categoryEn: 'Distributed platform',
        nameEs: 'Plataforma empresarial de atención multicanal',
        nameEn: 'Enterprise multichannel service platform',
        descriptionEs: 'Participacion en la evolucion y estabilizacion de una plataforma basada en microservicios, APIs independientes, Docker, Kubernetes RKE2 y PostgreSQL. Trabajo con pipelines CI/CD, publicación versionada de imágenes, validaciónes de regresion, observabilidad y controles de acceso. Informacion tecnica generalizada por confidencialidad.',
        descriptionEn: 'Contributed to the evolution and stabilization of a platform built on microservices, independent APIs, Docker, Kubernetes RKE2 and PostgreSQL. Work included CI/CD pipelines, versioned image publishing, regression validation, observability and access controls. Technical details are generalized for confidentiality.',
        technologies: ['Node.js', 'Microservices', 'Docker', 'Kubernetes RKE2', 'PostgreSQL', 'GitHub Actions', 'GHCR', 'Prometheus', 'Grafana']
    },
    {
        id: 'operations-panel', featured: false, confidential: true,
        categoryEs: 'Plataforma de operaciónes', categoryEn: 'Operations platform',
        nameEs: 'Panel de Operaciones - MVP empresarial',
        nameEn: 'Operations Panel - Enterprise MVP',
        descriptionEs: 'Participacion en el diseno de un MVP para centralizar el monitoreo de proyectos, servicios, servidores, dominios y repositorios. Arquitectura con backend FastAPI, PostgreSQL y frontend React, con enfoque en health checks, metricas, registros, auditoria y diagnostico.',
        descriptionEn: 'Contributed to the design of an MVP for centralized monitoring of projects, services, servers, domains and repositories. Architecture includes a FastAPI backend, PostgreSQL and React frontend, with a focus on health checks, metrics, logs, auditing and diagnostics.',
        technologies: ['FastAPI', 'PostgreSQL', 'React', 'Docker', 'Health checks', 'Observability']
    },
    {
        id: 'portal-reports', featured: true, confidential: true,
        categoryEs: 'Despliegue Kubernetes', categoryEn: 'Kubernetes deployment',
        nameEs: 'Despliegue de plataforma de reportes',
        nameEn: 'Reporting platform deployment',
        descriptionEs: 'Participacion en la migracion y validación de una aplicación con backend FastAPI y frontend Nginx en Kubernetes. Verificacion de despliegues, health checks, DNS, TLS y disponibilidad del servicio.',
        descriptionEn: 'Contributed to the migration and validation of an application with a FastAPI backend and Nginx frontend on Kubernetes. Deployment checks, health checks, DNS, TLS and service availability verification.',
        technologies: ['Kubernetes', 'FastAPI', 'Nginx', 'DNS', 'TLS', 'Health checks']
    },
    {
        id: 'meeti', featured: true,
        categoryEs: 'Aplicación web Full Stack', categoryEn: 'Full Stack web application',
        nameEs: 'Meeti Node.js', nameEn: 'Meeti Node.js',
        descriptionEs: 'Aplicación web de grupos y eventos desarrollada con Node.js, Express, EJS, PostgreSQL, Sequelize y PostGIS. Permite crear grupos, publicar eventos, gestiónar asistentes, comentarios, imágenes y ubicaciones geográficas.',
        descriptionEn: 'Groups and events web application built with Node.js, Express, EJS, PostgreSQL, Sequelize and PostGIS. Users can create groups, publish events, manage attendees, comments, images and geographic locations.',
        technologies: ['Node.js', 'Express', 'EJS', 'PostgreSQL', 'Sequelize', 'PostGIS'],
        demo: 'https://meeti-node.onrender.com', github: 'https://github.com/joservc85/meeti-node'
    },
    {
        id: 'crm-react', featured: true,
        categoryEs: 'Sistema CRM Full Stack', categoryEn: 'Full Stack CRM',
        nameEs: 'CRM React + REST API', nameEn: 'React CRM + REST API',
        descriptionEs: 'Sistema CRM con React y API REST construida con Node.js, Express y MongoDB Atlas. Incluye autenticación JWT, gestión de clientes, productos y pedidos, consumo de API y despliegue en Render.',
        descriptionEn: 'CRM built with React and a REST API using Node.js, Express and MongoDB Atlas. Includes JWT authentication, customer, product and order management, API consumption and Render deployment.',
        technologies: ['React', 'Node.js', 'Express', 'MongoDB Atlas', 'Mongoose', 'JWT'],
        demo: 'https://crm-frontend-alls.onrender.com', github: 'https://github.com/joservc85/crm-frontend'
    },
    {
        id: 'damaris', featured: true,
        categoryEs: 'Sistema administrativo', categoryEn: 'Administrative system',
        nameEs: 'Damaris Spa', nameEn: 'Damaris Spa',
        descriptionEs: 'Sistema administrativo para gestión de clientes, proveedores, inventario, gastos, facturacion, caja, reportes, roles y auditoria.',
        descriptionEn: 'Administrative system for managing customers, suppliers, inventory, expenses, billing, cash operations, reports, roles and auditing.',
        technologies: ['Node.js', 'Express', 'Sequelize', 'MySQL/TiDB', 'Pug', 'Tailwind CSS'],
        demo: 'https://damaris-spa.onrender.com/DamarisSpa', github: 'https://github.com/joservc85/damaris-spa'
    },
    {
        id: 'real-estate',
        categoryEs: 'Aplicación web MVC', categoryEn: 'MVC web application',
        nameEs: 'Bienes Raices MVC', nameEn: 'Real Estate MVC',
        descriptionEs: 'Aplicación web para publicar y administrar propiedades. Incluye autenticación, usuarios, imágenes, mapas y gestión de propiedades con MySQL y Sequelize.',
        descriptionEn: 'Web application for listing and managing properties. Includes authentication, users, image uploads, maps and property management with MySQL and Sequelize.',
        technologies: ['Node.js', 'Express', 'Sequelize', 'MySQL', 'Pug', 'Tailwind CSS'],
        demo: 'https://bienesraices-node-mvc-yr2g.onrender.com', github: 'https://github.com/joservc85/bienesraices_node_mvc'
    },
    {
        id: 'devjobs',
        categoryEs: 'Portal de empleos', categoryEn: 'Job portal',
        nameEs: 'DevJobs', nameEn: 'DevJobs',
        descriptionEs: 'Plataforma para publicar vacantes tecnologicas, gestiónar usuarios y administrar ofertas de empleo con MongoDB.',
        descriptionEn: 'Platform for publishing technology vacancies, managing users and administering job listings with MongoDB.',
        technologies: ['Node.js', 'Express', 'MongoDB', 'Mongoose', 'Pug'],
        demo: 'https://devjobs-w3ap.onrender.com', github: 'https://github.com/joservc85/devjobs'
    }
];


const expertise = [
    {
        key: 'infrastructure',
        titleEs: 'Ingeniería de infraestructura',
        titleEn: 'Infrastructure Engineering',
        descriptionEs: 'Implementación y administración de infraestructura empresarial, desde la virtualización y el almacenamiento hasta los servidores de aplicaciones y servicios de red.',
        descriptionEn: 'Implementation and administration of enterprise infrastructure, from virtualization and storage to application servers and network services.',
        focusEs: 'Virtualización · Sistemas · Almacenamiento · Networking',
        focusEn: 'Virtualization · Systems · Storage · Networking',
        items: [
            'Linux / Ubuntu Server',
            'VMware ESXi',
            'Máquinas virtuales',
            'LVM y almacenamiento',
            'PostgreSQL',
            'Apache Tomcat',
            'Nginx',
            'DNS / VPN / SSL-TLS'
        ]
    },
    {
        key: 'devsecops',
        titleEs: 'DevSecOps y plataformas',
        titleEn: 'DevSecOps & Platform Engineering',
        descriptionEs: 'Automatización y validación de despliegues, administración de contenedores, seguridad operativa y confiabilidad de plataformas empresariales.',
        descriptionEn: 'Deployment automation and validation, container management, operational security and reliability of enterprise platforms.',
        focusEs: 'Contenedores · CI/CD · Seguridad · Observabilidad',
        focusEn: 'Containers · CI/CD · Security · Observability',
        items: [
            'Docker',
            'Kubernetes (RKE2)',
            'GitHub Actions',
            'CI/CD',
            'GitHub Container Registry',
            'Validación de despliegues',
            'Hardening y control de accesos',
            'Prometheus y Grafana',
            'Logs y health checks',
            'Bash'
        ]
    },
    {
        key: 'backend',
        titleEs: 'Backend y desarrollo de software',
        titleEn: 'Backend & Software Engineering',
        descriptionEs: 'Desarrollo y mantenimiento de aplicaciones empresariales, APIs e integraciones, con experiencia en bases de datos relacionales y NoSQL.',
        descriptionEn: 'Development and maintenance of enterprise applications, APIs and integrations, with experience in relational and NoSQL databases.',
        focusEs: 'Aplicaciones · APIs REST · Datos · Integración',
        focusEn: 'Applications · REST APIs · Data · Integration',
        items: [
            'Node.js',
            'Express',
            'Java Web / JSP / Servlets',
            'APIs REST',
            'React',
            'JavaScript',
            'PostgreSQL',
            'MySQL',
            'MongoDB',
            'SQL y optimización',
            'Sequelize / Mongoose',
            'JWT'
        ]
    }
];

function renderPage(view, titleEs, titleEn, descriptionEs, descriptionEn, extra = {}) {
    return (req, res) => {
        const isEnglish = res.locals.lang === 'en';
        res.render(view, {
            title: isEnglish ? titleEn : titleEs,
            metaDescription: isEnglish ? descriptionEn : descriptionEs,
            projects,
            expertise,
            ...extra
        });
    };
}

app.get('/', renderPage(
    'index',
    'Jose Ramon Varela Contreras | DevSecOps e infraestructura',
    'Jose Ramon Varela Contreras | DevSecOps & Infrastructure Engineer',
    'Ingeniero en Informática con más de 10 años de trayectoria en tecnología, DevSecOps, infraestructura Linux, virtualización, Kubernetes y desarrollo backend.',
    'IT engineer with 10+ years in technology across DevSecOps, Linux infrastructure, virtualization, Kubernetes, backend engineering and enterprise systems.'
));
app.get('/habilidades', renderPage(
    'habilidades', 'Competencias técnicas | Jose Varela', 'Technical skills | Jose Varela',
    'Experiencia en infraestructura, virtualización, DevSecOps, desarrollo backend, bases de datos y observabilidad.',
    'Experience across infrastructure, virtualization, DevSecOps, backend development, databases and observability.'
));
app.get('/proyectos', renderPage(
    'proyectos', 'Proyectos y experiencia | Jose Varela', 'Projects & experience | Jose Varela',
    'Proyectos de desarrollo de software, infraestructura empresarial, virtualización y plataformas distribuidas.',
    'Software projects, enterprise infrastructure, virtualization and distributed platforms.'
));
app.get('/contacto', renderPage(
    'contacto', 'Contacto profesional | Jose Varela', 'Professional contact | Jose Varela',
    'Contacto profesional para oportunidades de ingeniería, DevSecOps, infraestructura y desarrollo backend.',
    'Professional contact for engineering, DevSecOps, infrastructure and backend opportunities.',
    { error: null, success: null }
));

function cleanText(value, maxLength) {
    if (typeof value !== 'string') return '';
    return value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').slice(0, maxLength);
}

function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (character) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
}

function contactRateLimit(req, res, next) {
    const now = Date.now();
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    for (const [address, attempt] of contactAttempts) {
        if (now - attempt.startedAt > CONTACT_WINDOW_MS) contactAttempts.delete(address);
    }
    const current = contactAttempts.get(key);
    if (!current || now - current.startedAt > CONTACT_WINDOW_MS) {
        contactAttempts.set(key, { startedAt: now, count: 1 });
        return next();
    }
    if (current.count >= CONTACT_MAX_ATTEMPTS) {
        return res.status(429).render('contacto', {
            title: res.locals.lang === 'en' ? 'Professional contact | Jose Varela' : 'Contacto profesional | Jose Varela',
            metaDescription: '', error: res.locals.lang === 'en' ? 'Too many attempts. Please try again later.' : 'Demasiados intentos. Inténtalo nuevamente mas tarde.',
            success: null, projects, expertise
        });
    }
    current.count += 1;
    return next();
}

app.post('/contacto', contactRateLimit, async (req, res) => {
    const lang = res.locals.lang;
    const fail = (status, message) => res.status(status).render('contacto', {
        title: lang === 'en' ? 'Professional contact | Jose Varela' : 'Contacto profesional | Jose Varela',
        metaDescription: '', error: message, success: null, projects, expertise
    });

    if (req.body.website) return res.status(200).render('contacto', {
        title: lang === 'en' ? 'Professional contact | Jose Varela' : 'Contacto profesional | Jose Varela',
        metaDescription: '', error: null, success: lang === 'en' ? 'Thank you for your message.' : 'Gracias por tu mensaje.', projects, expertise
    });

    const nombre = cleanText(req.body.nombre, 100);
    const email = cleanText(req.body.email, 254);
    const asunto = cleanText(req.body.asunto, 150).replace(/[\r\n]+/g, ' ');
    const mensaje = cleanText(req.body.mensaje, 5000);
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!nombre || !email || !asunto || !mensaje) {
        return fail(400, lang === 'en' ? 'All fields are required.' : 'Todos los campos son obligatorios.');
    }
    if (!emailPattern.test(email) || /[\r\n]/.test(email)) {
        return fail(400, lang === 'en' ? 'Enter a valid email address.' : 'Introduce un correo electrónico valido.');
    }
    if (nombre.length < 2 || asunto.length < 3 || mensaje.length < 10) {
        return fail(400, lang === 'en' ? 'Please provide more detail in your message.' : 'Incluye un poco más de informacion en tu mensaje.');
    }
    if (!process.env.RESEND_API_KEY || !process.env.CONTACT_FROM || !process.env.CONTACT_TO) {
        console.error('Contact form is not configured: missing mail credentials.');
        return fail(503, lang === 'en' ? 'The contact form is temporarily unavailable. Please use LinkedIn or email.' : 'El formulario no esta disponible temporalmente. Puedes contactarme por LinkedIn o correo.');
    }

    const safeName = escapeHtml(nombre);
    const safeEmail = escapeHtml(email);
    const safeSubject = escapeHtml(asunto);
    const safeMessage = escapeHtml(mensaje).replace(/\n/g, '<br>');
    try {
        const payload = {
            from: process.env.CONTACT_FROM,
            to: [process.env.CONTACT_TO],
            reply_to: email,
            subject: `[PORTFOLIO] ${asunto}`,
            text: `Name: ${nombre}\nEmail: ${email}\nSubject: ${asunto}\n\nMessage:\n${mensaje}`,
            html: `<h2>New portfolio contact</h2><p><strong>Name:</strong> ${safeName}</p><p><strong>Email:</strong> ${safeEmail}</p><p><strong>Subject:</strong> ${safeSubject}</p><hr><p>${safeMessage}</p>`
        };

        const response = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(10000)
        });

        if (!response.ok) {
            throw new Error(`Resend HTTP ${response.status}`);
        }

        const result = await response.json();

        if (typeof result.id !== 'string' || !result.id) {
            throw new Error('Invalid Resend response');
        }

        return res.render('contacto', {
            title: lang === 'en' ? 'Professional contact | Jose Varela' : 'Contacto profesional | Jose Varela',
            metaDescription: '', error: null,
            success: lang === 'en' ? 'Message sent successfully. Thank you for reaching out.' : 'Mensaje enviado correctamente. Gracias por contactarme.',
            projects, expertise
        });
    } catch (error) {
        console.error('Contact email delivery failed:', error.message);
        return fail(502, lang === 'en' ? 'The message could not be sent. Please contact me through LinkedIn or email.' : 'No se pudo enviar el mensaje. Puedes contactarme por LinkedIn o correo.');
    }
});

app.use((req, res) => {
    res.status(404).render('404', {
        title: res.locals.lang === 'en' ? 'Page not found | Jose Varela' : 'Pagina no encontrada | Jose Varela',
        metaDescription: res.locals.lang === 'en' ? 'The requested page was not found.' : 'La página solicitada no existe.'
    });
});

if (require.main === module) {
    app.listen(port, '0.0.0.0', () => console.log(`Portfolio listening on port ${port}`));
}

module.exports = app;
