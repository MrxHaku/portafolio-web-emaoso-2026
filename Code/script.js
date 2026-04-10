const frameCount = 60;
const framePath = index => `Media/secuenseLogo/${String(index).padStart(4, '0')}.png`;

const frameImage = document.getElementById('scrub-frame');
const introSection = document.querySelector('.intro-section');

if (frameImage && introSection) {
    const pinThreshold = 20;

    const updateFrame = () => {
        const scrollTop = window.scrollY;
        const sectionHeight = introSection.offsetHeight;
        const pinHeight = sectionHeight * (pinThreshold / frameCount);
        let frameNumber = 1;

        if (scrollTop <= 0) {
            frameNumber = 1;
        } else if (scrollTop < pinHeight) {
            const progress = scrollTop / pinHeight;
            frameNumber = Math.max(1, Math.ceil(progress * pinThreshold));
        } else {
            const remainingScroll = Math.min(scrollTop, sectionHeight) - pinHeight;
            const progress = Math.min(1, remainingScroll / (sectionHeight - pinHeight));
            frameNumber = Math.ceil(pinThreshold + progress * (frameCount - pinThreshold));
        }

        frameNumber = Math.min(frameCount, Math.max(1, frameNumber));
        frameImage.src = framePath(frameNumber);
    };

    window.addEventListener('scroll', updateFrame);
    window.addEventListener('resize', updateFrame);
    updateFrame();
}

const projectsContainer = document.getElementById('projects-grid');
const pageType = document.body.dataset.page;

if (projectsContainer && pageType) {
    fetch('projects.json')
        .then(response => response.json())
        .then(data => renderPageProjects(data, pageType, projectsContainer))
        .catch(error => {
            console.error('No se pudo cargar projects.json:', error);
            projectsContainer.innerHTML = '<p style="color:#d9e6d4;">No se pudo cargar el contenido del portafolio. Asegúrate de que <code>projects.json</code> exista en la misma carpeta que esta página.</p>';
        });
}

function renderPageProjects(data, pageType, container) {
    const pageData = data[pageType];
    if (!pageData || !Array.isArray(pageData.projects)) {
        container.innerHTML = '<p style="color:#d9e6d4;">No hay proyectos configurados para esta sección.</p>';
        return;
    }

    const headerTitle = document.querySelector('.section-header h2');
    const headerDescription = document.querySelector('.section-header p');
    if (headerTitle) headerTitle.textContent = pageData.title || headerTitle.textContent;
    if (headerDescription) headerDescription.textContent = pageData.sectionDescription || headerDescription.textContent;

    container.innerHTML = '';
    pageData.projects.forEach((project, index) => {
        const card = document.createElement('article');
        card.className = 'project-card';
        // Añadir data-tags para futuro filtro
        if (Array.isArray(project.tags)) {
            card.dataset.tags = project.tags.join(',');
        }
        card.dataset.projectIndex = index;

        const media = document.createElement('div');
        media.className = 'project-media';
        if (project.mainMedia) {
            const image = document.createElement('img');
            image.src = project.mainMedia;
            image.alt = project.title || 'Proyecto';
            media.appendChild(image);
        } else {
            const placeholder = document.createElement('div');
            placeholder.className = 'project-media-placeholder';
            placeholder.textContent = 'Imagen principal no disponible';
            media.appendChild(placeholder);
        }

        const info = document.createElement('div');
        info.className = 'project-info';

        const title = document.createElement('h3');
        title.textContent = project.title || 'Título del proyecto';

        const description = document.createElement('p');
        description.className = 'project-description';
        description.textContent = project.description || 'Descripción del proyecto.';

        const link = document.createElement('a');
        link.href = '#';
        link.className = 'project-link';
        link.textContent = 'Ver proyecto completo';
        link.dataset.projectIndex = index;
        link.addEventListener('click', (e) => {
            e.preventDefault();
            openProjectModal(pageData.projects[index], pageType);
        });

        info.appendChild(title);
        info.appendChild(description);
        info.appendChild(link);

        card.appendChild(media);
        card.appendChild(info);
        container.appendChild(card);
    });
}

function addMetaItem(list, label, value) {
    if (!value) return;
    const item = document.createElement('li');
    item.innerHTML = `<strong>${label}:</strong> ${value}`;
    list.appendChild(item);
}

function openProjectModal(project, pageType) {
    const modal = document.getElementById('project-modal');
    const modalContent = modal.querySelector('.modal-content');

    modalContent.innerHTML = '';

    // Header del modal
    const header = document.createElement('div');
    header.className = 'modal-header';

    const title = document.createElement('h2');
    title.textContent = project.title || 'Proyecto';

    const closeBtn = document.createElement('button');
    closeBtn.className = 'modal-close';
    closeBtn.innerHTML = '&times;';
    closeBtn.addEventListener('click', closeProjectModal);

    header.appendChild(title);
    header.appendChild(closeBtn);
    modalContent.appendChild(header);

    // Contenido del modal
    const body = document.createElement('div');
    body.className = 'modal-body';

    // Imagen principal
    if (project.mainMedia) {
        const mainImg = document.createElement('img');
        mainImg.src = project.mainMedia;
        mainImg.alt = project.title || 'Proyecto';
        mainImg.className = 'modal-main-image';
        body.appendChild(mainImg);
    }

    // Información detallada
    const info = document.createElement('div');
    info.className = 'modal-info';

    const category = document.createElement('span');
    category.className = 'project-category';
    category.textContent = project.category || 'Proyecto';
    info.appendChild(category);

    const description = document.createElement('p');
    description.className = 'modal-description';
    description.textContent = project.description || 'Descripción del proyecto.';
    info.appendChild(description);

    const metaList = document.createElement('ul');
    metaList.className = 'project-meta';
    addMetaItem(metaList, 'Rol', project.role);
    addMetaItem(metaList, 'Herramientas', project.tools);
    addMetaItem(metaList, 'Año', project.year);
    info.appendChild(metaList);

    if (Array.isArray(project.tags) && project.tags.length) {
        const tagsContainer = document.createElement('div');
        tagsContainer.className = 'project-tags';
        project.tags.forEach(tag => {
            const tagElement = document.createElement('span');
            tagElement.className = 'project-tag';
            tagElement.textContent = tag;
            tagsContainer.appendChild(tagElement);
        });
        info.appendChild(tagsContainer);
    }

    body.appendChild(info);

    // Galería
    if (Array.isArray(project.gallery) && project.gallery.length) {
        const gallery = document.createElement('div');
        gallery.className = 'modal-gallery';
        project.gallery.forEach(item => {
            const img = document.createElement('img');
            img.src = item;
            img.alt = project.title ? `${project.title} - galería` : 'Galería del proyecto';
            gallery.appendChild(img);
        });
        body.appendChild(gallery);
    }

    modalContent.appendChild(body);

    // Mostrar modal
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeProjectModal() {
    const modal = document.getElementById('project-modal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Cerrar modal al hacer clic fuera
document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('project-modal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeProjectModal();
            }
        });
    }
});


// --- CONFIGURACIÓN DE MUNDO FÍSICO ---
const { Engine, Render, Runner, Bodies, Composite, MouseConstraint, Mouse, Events } = Matter;

const engine = Engine.create();
engine.world.gravity.y = 0; // Sin gravedad para que floten

const container = document.getElementById('projects-grid');
// Ajustamos el contenedor para que sea el "mundo"
container.style.position = 'relative';
container.style.height = '80vh';
container.style.overflow = 'hidden';

const render = Render.create({
    element: container,
    engine: engine,
    options: {
        width: container.offsetWidth,
        height: container.offsetHeight,
        wireframes: false, // Solo para debugear, luego poner en false
        background: 'transparent'
    }
});

// --- CREAR BORDES (Efecto DVD) ---
const wallOptions = { isStatic: true, restitution: 1 }; // Restitution 1 = Rebote perfecto
const walls = [
    Bodies.rectangle(container.offsetWidth/2, -10, container.offsetWidth, 20, wallOptions), // Techo
    Bodies.rectangle(container.offsetWidth/2, container.offsetHeight+10, container.offsetWidth, 20, wallOptions), // Suelo
    Bodies.rectangle(-10, container.offsetHeight/2, 20, container.offsetHeight, wallOptions), // Pared Izq
    Bodies.rectangle(container.offsetWidth+10, container.offsetHeight/2, 20, container.offsetHeight, wallOptions) // Pared Der
];
Composite.add(engine.world, walls);

// --- CONVERTIR PROYECTOS EN OBJETOS ---
// Esta función se llamaría dentro de tu renderPageProjects actual
function createPhysicalCard(projectElement) {
    const x = Math.random() * container.offsetWidth;
    const y = Math.random() * container.offsetHeight;
    
    const body = Bodies.rectangle(x, y, 300, 200, {
        restitution: 0.8,
        frictionAir: 0.05, // Resistencia al aire
        render: { visible: false } // Usaremos el elemento HTML real, no el dibujo de Matter
    });

    // Le damos un impulso inicial para el efecto DVD
    Matter.Body.setVelocity(body, { x: (Math.random()-0.5)*5, y: (Math.random()-0.5)*5 });

    Composite.add(engine.world, body);

    // Sincronizamos el HTML con la física
    Events.on(engine, 'afterUpdate', () => {
        projectElement.style.position = 'absolute';
        projectElement.style.left = `${body.position.x - 150}px`;
        projectElement.style.top = `${body.position.y - 100}px`;
        projectElement.style.transform = `rotate(${body.angle}rad)`;
    });
}