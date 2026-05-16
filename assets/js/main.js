
const projects = window.PROJECTS || [];

const qs = (sel, root = document) => root.querySelector(sel);
const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];

function createProjectCard(project, detailed = false) {
  const article = document.createElement('article');
  article.className = 'project-card reveal';
  article.dataset.category = project.category;
  article.innerHTML = `
    <div class="project-cover accent-${project.accent}">
      <img src="${project.cover}" alt="${project.name}">
      <span class="project-badge">${project.categoryLabel}</span>
    </div>
    <div class="project-content">
      <div class="project-topline">
        <h3>${project.name}</h3>
        <span>${project.imageCount} صور</span>
      </div>
      <p>${project.description}</p>
      <div class="tag-row">${project.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}</div>
      <div class="project-actions">
        <a class="project-button" href="projects.html#${project.slug}">عرض الصور <i class="fa-solid fa-arrow-left-long"></i></a>
        <span class="project-meta">${project.categoryLabel}</span>
      </div>
    </div>
  `;
  if (detailed) article.classList.add('detailed-card');
  return article;
}

function renderFeatured() {
  const holder = qs('#featuredProjects');
  if (!holder) return;
  projects.slice(0, 4).forEach(project => holder.appendChild(createProjectCard(project)));
  applyReveal();
}

function renderAllProjects() {
  const holder = qs('#allProjects');
  if (!holder) return;
  projects.forEach(project => holder.appendChild(createProjectCard(project, true)));
  applyReveal();
}

function renderProjectSections() {
  const holder = qs('#projectSections');
  if (!holder) return;
  holder.innerHTML = projects.map(project => `
    <section class="project-gallery reveal" id="${project.slug}" data-category="${project.category}">
      <div class="gallery-head">
        <div>
          <span class="eyebrow">${project.categoryLabel}</span>
          <h3>${project.name}</h3>
          <p>${project.description}</p>
        </div>
        <div class="project-meta">${project.imageCount} صور</div>
      </div>
      <div class="tag-row">${project.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}</div>
      <div class="gallery-images">
        ${project.images.map((image, index) => `
          <button class="gallery-item" type="button" data-index="${index}" data-project="${project.slug}" data-image="${image}" aria-label="عرض صورة ${index + 1} من ${project.name}">
            <img src="${image}" alt="${project.name} - ${index + 1}">
          </button>
        `).join('')}
      </div>
    </section>
  `).join('');
  applyReveal();
}

function setupFilters() {
  const buttons = qsa('.filter-btn');
  const cardsHolder = qs('#allProjects');
  const gallerySections = qsa('#projectSections .project-gallery');
  if (!buttons.length) return;

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      qsa('.project-card', cardsHolder || document).forEach(card => {
        card.style.display = filter === 'all' || card.dataset.category === filter ? '' : 'none';
      });

      gallerySections.forEach(section => {
        section.style.display = filter === 'all' || section.dataset.category === filter ? '' : 'none';
      });
    });
  });
}

let lightboxList = [];
let lightboxIndex = 0;
function openLightbox(images, index) {
  const lightbox = qs('#lightbox');
  const img = qs('#lightboxImage');
  if (!lightbox || !img) return;
  lightboxList = images;
  lightboxIndex = index;
  img.src = lightboxList[lightboxIndex];
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeLightbox() {
  const lightbox = qs('#lightbox');
  if (!lightbox) return;
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}
function stepLightbox(step) {
  const img = qs('#lightboxImage');
  if (!img || !lightboxList.length) return;
  lightboxIndex = (lightboxIndex + step + lightboxList.length) % lightboxList.length;
  img.src = lightboxList[lightboxIndex];
}
function setupLightbox() {
  const sections = qsa('.project-gallery');
  if (!sections.length) return;
  sections.forEach(section => {
    const project = projects.find(p => p.slug === section.id);
    if (!project) return;
    qsa('.gallery-item', section).forEach(item => {
      item.addEventListener('click', () => openLightbox(project.images, Number(item.dataset.index)));
    });
  });
  qs('#lightboxClose')?.addEventListener('click', closeLightbox);
  qs('#lightbox')?.addEventListener('click', (e) => {
    if (e.target.id === 'lightbox') closeLightbox();
  });
  qs('#lightboxPrev')?.addEventListener('click', () => stepLightbox(-1));
  qs('#lightboxNext')?.addEventListener('click', () => stepLightbox(1));
  document.addEventListener('keydown', (e) => {
    const open = qs('#lightbox.open');
    if (!open) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') stepLightbox(-1);
    if (e.key === 'ArrowLeft') stepLightbox(1);
  });
}

function setupNav() {
  const toggle = qs('#navToggle');
  const nav = qs('#siteNav');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => nav.classList.toggle('open'));
  qsa('a', nav).forEach(link => link.addEventListener('click', () => nav.classList.remove('open')));
}

function applyReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.12 });
  qsa('.reveal').forEach(el => observer.observe(el));
}

function enrichProjects() {
  projects.forEach(project => {
    project.categoryLabel = ({ apps: 'تطبيقات', games: 'ألعاب', web: 'مواقع' })[project.category] || 'مشروع';
  });
}

document.addEventListener('DOMContentLoaded', () => {
  enrichProjects();
  setupNav();
  renderFeatured();
  renderAllProjects();
  renderProjectSections();
  setupFilters();
  setupLightbox();
  applyReveal();
});
