const express = require('express');
const path = require('path');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// ======================================================
// DATOS DEL PORTAFOLIO
// ======================================================

const proyectosDestacados = [
    {
        nombre: 'Infraestructura DevSecOps Empresarial',
        categoria: 'DevSecOps / Infraestructura',
        descripcion: 'Implementación y administración de infraestructura Linux para sistemas empresariales, incluyendo despliegues controlados, servidores de aplicación, bases de datos PostgreSQL, Nginx, Tomcat, SSL/HTTPS, VPN, hardening y monitoreo operativo.',
        tecnologias: [
            'Ubuntu Server',
            'Nginx',
            'Tomcat',
            'PostgreSQL',
            'Docker',
            'VPN',
            'SSL/HTTPS',
            'Bash'
        ],
        demo: null,
        github: null,
        confidencial: true
    },
    {
        nombre: 'Meeti Node.js',
        categoria: 'Aplicación Web Full Stack',
        descripcion: 'Aplicación web de grupos y eventos desarrollada con Node.js, Express, EJS, PostgreSQL, Sequelize y PostGIS. Permite crear grupos, publicar eventos, gestionar asistentes, comentarios, imágenes y ubicación geográfica mediante mapas.',
        tecnologias: [
            'Node.js',
            'Express',
            'EJS',
            'PostgreSQL',
            'Sequelize',
            'PostGIS',
            'Webpack',
            'Render'
        ],
        demo: 'https://meeti-node.onrender.com',
        repositorio: 'https://github.com/joservc85/meeti-node',
        credenciales: {
            usuario: 'demo@meeti.com',
            password: 'Demo2026*'
        },
        destacado: true
    },
    {
        nombre: 'CRM React + REST API',
        categoria: 'Sistema CRM Full Stack',
        descripcion: 'Sistema CRM desarrollado con React en el frontend y una API REST construida con Node.js, Express y MongoDB Atlas. Incluye autenticación de usuarios con JWT, gestión de clientes, productos y pedidos, consumo de API mediante Axios y despliegue completo en Render.',
        tecnologias: [
            'React',
            'Axios',
            'React Router',
            'Node.js',
            'Express',
            'MongoDB Atlas',
            'Mongoose',
            'JWT',
            'Render'
        ],
        demo: 'https://crm-frontend-alls.onrender.com',
        github: 'https://github.com/joservc85/crm-frontend',
        backend: 'https://crm-deployment-g4t7.onrender.com',
        credenciales: {
            usuario: 'correo@correo.com',
            password: '123123',
            nota: 'Acceso de prueba con usuario demo.'
        }
    },
    {
        nombre: 'Damaris Spa',
        categoria: 'Sistema Administrativo',
        descripcion: 'Sistema administrativo para la gestión interna de un spa. Incluye autenticación, roles de usuario, dashboard, clientes, proveedores, inventario, gastos, facturación, caja, reportes y auditoría.',
        tecnologias: ['Node.js', 'Express', 'Sequelize', 'MySQL/TiDB', 'Pug', 'Tailwind CSS', 'Render'],
        demo: 'https://damaris-spa.onrender.com/DamarisSpa',
        github: 'https://github.com/joservc85/damaris-spa',
        credenciales: {
            usuario: 'demo',
            password: 'Demo2026*',
            nota: 'Acceso de prueba con permisos limitados.'
        }
    },
    {
        nombre: 'Bienes Raíces MVC',
        categoria: 'Aplicación Web MVC',
        descripcion: 'Aplicación web para publicación y administración de propiedades inmobiliarias. Incluye autenticación, gestión de usuarios, carga de imágenes, administración de propiedades, mapas, cambio de estado y base de datos MySQL con Sequelize.',
        tecnologias: ['Node.js', 'Express', 'Sequelize', 'MySQL/TiDB', 'Pug', 'Tailwind CSS', 'Webpack', 'Render'],
        demo: 'https://bienesraices-node-mvc-yr2g.onrender.com',
        github: 'https://github.com/joservc85/bienesraices_node_mvc'
    },
    {
        nombre: 'DevJobs',
        categoria: 'Portal de Empleos',
        descripcion: 'Plataforma para publicación de vacantes tecnológicas. Incluye autenticación, gestión de usuarios, publicación de empleos, manejo de sesiones y conexión a MongoDB Atlas.',
        tecnologias: ['Node.js', 'Express', 'MongoDB', 'Mongoose', 'Pug', 'Webpack', 'Render', 'MongoDB Atlas'],
        demo: 'https://devjobs-w3ap.onrender.com',
        github: 'https://github.com/joservc85/devjobs'
    }
];

const laboratoriosTecnicos = [
    {
        nombre: 'Servidores de Aplicación Java con Tomcat',
        categoria: 'Java / Infraestructura',
        descripcion: 'Instalación, configuración y soporte de servidores de aplicación para sistemas administrativos internos desarrollados en Java Web. Trabajo con Tomcat, despliegues, logs, certificados SSL y operación sobre Ubuntu Server.',
        tecnologias: ['Java Web', 'Tomcat', 'Ubuntu Server', 'SSL/TLS', 'Logs', 'Deploy']
    },
    {
        nombre: 'PostgreSQL en Producción y Optimización',
        categoria: 'Base de Datos',
        descripcion: 'Instalación, configuración y administración de servidores PostgreSQL para sistemas internos. Optimización de consultas, revisión de índices, análisis de rendimiento y soporte a procesos críticos de base de datos.',
        tecnologias: ['PostgreSQL', 'SQL Tuning', 'Índices', 'Ubuntu Server', 'Backups', 'Performance']
    },
    {
        nombre: 'Servidores Operativos para Cortes por Zona',
        categoria: 'Operaciones / ISP',
        descripcion: 'Soporte e implementación de servidores operativos distribuidos por zonas para procesos internos de gestión de clientes en una empresa proveedora de servicios de internet, priorizando estabilidad, conectividad y continuidad operativa.',
        tecnologias: ['Linux', 'Ubuntu Server', 'Redes', 'Automatización', 'Operaciones', 'Soporte']
    },
    {
        nombre: 'Servidor de APIs con Nginx y SSL',
        categoria: 'APIs / Reverse Proxy',
        descripcion: 'Configuración de servidores de APIs sobre Linux utilizando Nginx como servidor web y reverse proxy, integración de certificados SSL/TLS, endurecimiento básico y soporte de servicios backend.',
        tecnologias: ['Nginx', 'APIs', 'SSL/TLS', 'Reverse Proxy', 'Linux', 'Backend']
    },
    {
        nombre: 'Redes Seguras con OpenVPN',
        categoria: 'Redes / Seguridad',
        descripcion: 'Implementación y soporte de redes privadas con OpenVPN para conexión segura entre usuarios, servidores y servicios internos.',
        tecnologias: ['OpenVPN', 'Linux', 'Redes', 'Seguridad', 'Firewall']
    }
];

// ======================================================
// MIDDLEWARES
// ======================================================

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Motor de vistas
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// ======================================================
// RUTAS
// ======================================================

// Inicio
app.get('/', (req, res) => {
    res.render('index', {
        titulo: 'José Varela | Full Stack Developer',
        proyectosDestacados
    });
});

// Habilidades
app.get('/habilidades', (req, res) => {
    res.render('habilidades', {
        titulo: 'Habilidades | José Varela'
    });
});

// Proyectos
app.get('/proyectos', (req, res) => {
    res.render('proyectos', {
        titulo: 'Proyectos | José Varela',
        proyectosDestacados,
        laboratoriosTecnicos
    });
});

// Contacto
app.get('/contacto', (req, res) => {
    res.render('contacto', {
        titulo: 'Contacto | José Varela',
        error: null,
        success: null
    });
});

app.post('/contacto', async (req, res) => {
    const { nombre, email, asunto, mensaje } = req.body;

    if (!nombre || !email || !asunto || !mensaje) {
        return res.render('contacto', {
            titulo: 'Contacto | José Varela',
            error: 'Todos los campos son obligatorios.',
            success: null
        });
    }

    if (!process.env.GMAIL_USER || !process.env.GMAIL_PASS) {
        console.error('Faltan variables GMAIL_USER o GMAIL_PASS.');

        return res.render('contacto', {
            titulo: 'Contacto | José Varela',
            error: 'El formulario de contacto no está configurado correctamente.',
            success: null
        });
    }

    const transporter = nodemailer.createTransport({
        service: 'Gmail',
        auth: {
            user: process.env.GMAIL_USER,
            pass: process.env.GMAIL_PASS
        }
    });

    const mailOptions = {
        from: `"${nombre} (Contacto Web)" <${process.env.GMAIL_USER}>`,
        to: process.env.GMAIL_USER,
        replyTo: email,
        subject: `[PORTAFOLIO] ${asunto}`,
        text: `De: ${nombre}\nCorreo: ${email}\n\nMensaje:\n${mensaje}`,
        html: `
            <h3>Nuevo contacto desde el portafolio</h3>
            <p><strong>Nombre:</strong> ${nombre}</p>
            <p><strong>Correo:</strong> ${email}</p>
            <p><strong>Asunto:</strong> ${asunto}</p>
            <hr>
            <p>${mensaje.replace(/\n/g, '<br>')}</p>
        `
    };

    try {
        await transporter.sendMail(mailOptions);

        res.render('contacto', {
            titulo: 'Contacto | José Varela',
            error: null,
            success: '¡Mensaje enviado con éxito! Te contactaré pronto.'
        });
    } catch (error) {
        console.error('Error al enviar el correo:', error);

        res.render('contacto', {
            titulo: 'Contacto | José Varela',
            error: 'Hubo un error al enviar tu mensaje. También puedes contactarme por LinkedIn o correo directo.',
            success: null
        });
    }
});

// 404
app.use((req, res) => {
    res.status(404).render('404', {
        titulo: 'Página no encontrada'
    });
});

// Servidor
app.listen(port, '0.0.0.0', () => {
    console.log(`Servidor corriendo en el puerto ${port}`);
});