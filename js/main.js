const menuToggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('#menu');

menuToggle?.addEventListener('click', () => {
  const isOpen = menu.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  menu.classList.remove('is-open');
  menuToggle?.setAttribute('aria-expanded', 'false');
}));

document.querySelector('#current-year').textContent = new Date().getFullYear();

function createTagList(items, className) {
  const list = document.createElement('ul');
  list.className = className;
  items.forEach((item) => {
    const tag = document.createElement('li');
    tag.textContent = item;
    list.append(tag);
  });
  return list;
}

async function renderPortfolioData() {
  const skillsList = document.querySelector('#skills-list');
  const projectsList = document.querySelector('#projects-list');
  if (!skillsList && !projectsList) return;

  try {
    const [skillsResponse, projectsResponse] = await Promise.all([
      fetch('data/skills.json'),
      fetch('data/projects.json'),
    ]);
    if (!skillsResponse.ok || !projectsResponse.ok) throw new Error('Données indisponibles');

    const skills = await skillsResponse.json();
    const projects = await projectsResponse.json();
    if (skillsList) skills.forEach(({ category, items }) => {
      const card = document.createElement('article');
      card.className = 'skill-category';
      const title = document.createElement('h3');
      title.textContent = category;
      card.append(title, createTagList(items, 'skill-list'));
      skillsList.append(card);
    });

    if (!projectsList) return;
    projects.forEach(({ title, description, technologies, category, url, reference, externalUrl }, index) => {
      const card = document.createElement('article');
      card.className = 'project-card';
      const number = document.createElement('span');
      number.className = 'project-number';
      number.textContent = category || String(index + 1).padStart(2, '0');
      const heading = document.createElement('h3');
      heading.textContent = title;
      card.append(number, heading);
      if (description) {
        const summary = document.createElement('p');
        summary.className = 'project-description';
        summary.textContent = description;
        card.append(summary);
      }
      // Afficher la référence du projet si disponible
      if (reference) {
        const ref = document.createElement('p');
        ref.className = 'project-ref';
        ref.textContent = reference;
        card.append(ref);
      }
      if (technologies?.length) card.append(createTagList(technologies, 'project-tags'));
      if (url) {
        const button = document.createElement('a');
        button.className = 'button';
        button.href = url;
        button.textContent = 'Voir le projet';
        button.setAttribute('aria-label', `Voir le projet : ${title}`);
        card.append(button);
      }
      if (externalUrl) {
        const externalButton = document.createElement('a');
        externalButton.className = 'button button-secondary';
        externalButton.href = externalUrl;
        externalButton.target = '_blank';
        externalButton.rel = 'noopener noreferrer';
        externalButton.textContent = 'Visiter le site';
        card.append(externalButton);
      }
      projectsList.append(card);
    });
  } catch (error) {
    console.error('Impossible de charger les données du portfolio.', error);
    const message = document.createElement('p');
    message.className = 'data-load-notice';
    message.textContent = 'Les données du portfolio ne sont pas disponibles pour le moment.';
    document.querySelector('#skills-list')?.append(message.cloneNode(true));
    document.querySelector('#projects-list')?.append(message);
  }
}

renderPortfolioData();
