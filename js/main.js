const ADMIN_PASSWORD = "1234"; // غيّر كلمة مرور لوحة التحكم من هنا.
const STORAGE_PORTFOLIO = "portfolioItems";
const STORAGE_BLOG = "blogPosts";
const defaultPortfolio = [
  {id: "portfolio-1", name: "منصة الإدارة الذكية للمساجد والمعاهد الإسلامية", description: "نظام محلي لإدارة الطلاب والحلقات والأساتذة والحضور والغياب مع صلاحيات مختلفة للمدير والأستاذ.", category: "dashboard", technologies: "HTML, CSS, JavaScript", image: "", link: ""},
  {id: "portfolio-2", name: "نظام إدارة أعمال رقمية متكامل", description: "نموذج احترافي لإدارة الطلبات والعملاء والمنتجات والعروض ولوحات التحكم.", category: "store", technologies: "HTML, CSS, JavaScript", image: "", link: ""},
  {id: "portfolio-3", name: "منصة تعليمية وألعاب ويب تفاعلية", description: "ألعاب تعليمية وتحديات تعتمد على الويب مع تجربة استخدام جذابة.", category: "web", technologies: "HTML, CSS, JavaScript", image: "", link: ""},
  {id: "portfolio-4", name: "منصة إدارة مزروعات واستثمار", description: "نظام لإدارة المستثمرين والمواسم الزراعية ومتابعة المزروعات والتقارير.", category: "dashboard", technologies: "HTML, CSS, JavaScript", image: "", link: ""}
];
const defaultBlogPosts = [
  {id: "blog-1", title: "كيف تختار نظام إدارة مناسب لمشروعك؟", description: "دليل سريع لاختيار النظام الإداري الصحيح حسب نوع المشروع واحتياجاته.", category: "تطوير", date: "2026-06-01", content: "عند بناء نظام إدارة لمشروعك، ركز على تجربة المستخدم أولًا.\nحدد الوظائف الأساسية ثم اختر التقنيات التي تدعم النمو.\nصمم لوحة تحكم بسيطة وسهلة الاستخدام لتسريع العمل وتقليل الأخطاء."},
  {id: "blog-2", title: "أهمية صفحات الهبوط في جذب العملاء", description: "لماذا تحتاج صفحات هبوط احترافية ولماذا هي أداة فعالة للتحويل.", category: "تسويق", date: "2026-05-20", content: "صفحة الهبوط الجيدة توصل الرسالة بسرعة وتحث الزائر على اتخاذ إجراء.\nاستخدم محتوى واضحًا، عنوانًا جذابًا، وزرًا ظاهرًا.\nتأكد من أن التصميم متوافق مع الهواتف ويعمل بسرعة."},
  {id: "blog-3", title: "الفرق بين المواقع والمتاجر الإلكترونية", description: "مقارنة بسيطة تساعدك في اختيار الحل التقني الأنسب لعملك.", category: "ويب", date: "2026-05-10", content: "الموقع عادةً يركز على عرض المعلومات والتعريف بالعلامة التجارية.\nأما المتجر الإلكتروني فيحتاج إلى نظام منتجات، سلة تسوق، وطرق دفع.\nقبل البدء، حدد أهدافك ثم صمم البنية التي تخدمها."}
];

const observer = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting) entry.target.classList.add('active');
  });
},{threshold:.12});

function observeRevealElements(context=document){
  context.querySelectorAll('.reveal').forEach(item=>observer.observe(item));
}

observeRevealElements();

const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
menuButton?.addEventListener('click', ()=>navLinks.classList.toggle('open'));
document.querySelectorAll('.nav-links a').forEach(link=>link.addEventListener('click', ()=>navLinks.classList.remove('open')));

function loadStorage(key){
  try{
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  }catch{
    return null;
  }
}

function saveStorage(key, value){
  localStorage.setItem(key, JSON.stringify(value));
}

function getPortfolioItems(){
  const stored = loadStorage(STORAGE_PORTFOLIO);
  return Array.isArray(stored) && stored.length ? stored : defaultPortfolio;
}

function getBlogPosts(){
  const stored = loadStorage(STORAGE_BLOG);
  return Array.isArray(stored) && stored.length ? stored : defaultBlogPosts;
}

function getCategoryLabel(value){
  const categories = {web: 'مواقع', store: 'متاجر', dashboard: 'لوحات تحكم', landing: 'صفحات هبوط'};
  return categories[value] || value || 'عام';
}

function createId(prefix){
  return `${prefix}-${Date.now()}-${Math.floor(Math.random()*1000)}`;
}

function clearProjectForm(){
  document.getElementById('projectId').value = '';
  document.getElementById('projectName').value = '';
  document.getElementById('projectDescription').value = '';
  document.getElementById('projectCategory').value = 'web';
  document.getElementById('projectTech').value = '';
  const img = document.getElementById('projectImage'); if(img) img.value = '';
  const link = document.getElementById('projectLink'); if(link) link.value = '';
}

function clearPostForm(){
  document.getElementById('postId').value = '';
  document.getElementById('postTitle').value = '';
  document.getElementById('postDescription').value = '';
  document.getElementById('postCategory').value = '';
  document.getElementById('postDate').value = '';
  document.getElementById('postContent').value = '';
}

function renderAdminProjects(){
  const list = document.getElementById('projectList');
  if(!list) return;
  const items = getPortfolioItems();
  list.innerHTML = items.length ? items.map(project => `
    <div class="item-card reveal">
      <div class="item-head">
        <div style="display:flex;align-items:center;gap:12px;">
          ${project.image ? `<img src="${project.image}" alt="${project.name}" style="width:72px;height:56px;object-fit:cover;border-radius:8px;">` : ''}
          <h4>${project.name}</h4>
        </div>
        <span>${getCategoryLabel(project.category)}</span>
      </div>
      <p>${project.description}</p>
      <div class="item-tags">التقنيات: ${project.technologies || project.tech || ''}</div>
      <div class="item-actions">
        ${project.link ? `<a href="${project.link}" target="_blank" rel="noopener" class="btn btn-outline" style="padding:8px 12px;border-radius:12px;font-weight:800">فتح المشروع</a>` : ''}
        <button type="button" class="edit" data-id="${project.id}">تعديل</button>
        <button type="button" class="delete" data-id="${project.id}">حذف</button>
      </div>
    </div>
  `).join('') : '<p>لا توجد مشاريع حالياً.</p>';

  list.querySelectorAll('.edit').forEach(button => button.addEventListener('click', ()=>editProject(button.dataset.id)));
  list.querySelectorAll('.delete').forEach(button => button.addEventListener('click', ()=>deleteProject(button.dataset.id)));
  observeRevealElements(list);
}

function renderAdminPosts(){
  const list = document.getElementById('postList');
  if(!list) return;
  const posts = getBlogPosts();
  list.innerHTML = posts.length ? posts.map(post => `
    <div class="item-card reveal">
      <div class="item-head"><h4>${post.title}</h4><span>${post.date}</span></div>
      <p>${post.description}</p>
      <div class="item-tags">التصنيف: ${post.category}</div>
      <div class="item-actions">
        <button type="button" class="edit" data-id="${post.id}">تعديل</button>
        <button type="button" class="delete" data-id="${post.id}">حذف</button>
      </div>
    </div>
  `).join('') : '<p>لا توجد مقالات حالياً.</p>';

  list.querySelectorAll('.edit').forEach(button => button.addEventListener('click', ()=>editPost(button.dataset.id)));
  list.querySelectorAll('.delete').forEach(button => button.addEventListener('click', ()=>deletePost(button.dataset.id)));
  observeRevealElements(list);
}

function addProject(event){
  event.preventDefault();
  const idField = document.getElementById('projectId');
  const id = idField.value;
  const name = document.getElementById('projectName').value.trim();
  const description = document.getElementById('projectDescription').value.trim();
  const category = document.getElementById('projectCategory').value;
  const technologies = document.getElementById('projectTech').value.trim();
  const image = (document.getElementById('projectImage')?.value || '').trim();
  const link = (document.getElementById('projectLink')?.value || '').trim();
  if(!name || !description || !technologies) return;
  const projects = getPortfolioItems();
  if(id){
    const index = projects.findIndex(item => item.id === id);
    if(index !== -1){
      projects[index] = {id, name, description, category, technologies, image, link};
    }
  } else {
    projects.unshift({id: createId('project'), name, description, category, technologies, image, link});
  }
  saveStorage(STORAGE_PORTFOLIO, projects);
  clearProjectForm();
  renderAdminProjects();
  renderPortfolioFromStorage();
}

function editProject(id){
  const projects = getPortfolioItems();
  const project = projects.find(item=>item.id===id);
  if(!project) return;
  document.getElementById('projectId').value = project.id;
  document.getElementById('projectName').value = project.name;
  document.getElementById('projectDescription').value = project.description;
  document.getElementById('projectCategory').value = project.category;
  document.getElementById('projectTech').value = project.technologies || project.tech || '';
  const img = document.getElementById('projectImage'); if(img) img.value = project.image || '';
  const link = document.getElementById('projectLink'); if(link) link.value = project.link || '';
  window.scrollTo({top:0,behavior:'smooth'});
}

function deleteProject(id){
  if(!confirm('هل تريد حذف هذا المشروع؟')) return;
  const projects = getPortfolioItems().filter(item=>item.id!==id);
  saveStorage(STORAGE_PORTFOLIO, projects);
  renderAdminProjects();
  renderPortfolioFromStorage();
}

function addPost(event){
  event.preventDefault();
  const idField = document.getElementById('postId');
  const id = idField.value;
  const title = document.getElementById('postTitle').value.trim();
  const description = document.getElementById('postDescription').value.trim();
  const category = document.getElementById('postCategory').value.trim();
  const date = document.getElementById('postDate').value;
  const content = document.getElementById('postContent').value.trim();
  if(!title || !description || !category || !date || !content) return;
  const posts = getBlogPosts();
  if(id){
    const index = posts.findIndex(item => item.id === id);
    if(index !== -1){
      posts[index] = {id, title, description, category, date, content};
    }
  } else {
    posts.unshift({id: createId('post'), title, description, category, date, content});
  }
  saveStorage(STORAGE_BLOG, posts);
  clearPostForm();
  renderAdminPosts();
  renderBlogFromStorage();
}

function editPost(id){
  const posts = getBlogPosts();
  const post = posts.find(item=>item.id===id);
  if(!post) return;
  document.getElementById('postId').value = post.id;
  document.getElementById('postTitle').value = post.title;
  document.getElementById('postDescription').value = post.description;
  document.getElementById('postCategory').value = post.category;
  document.getElementById('postDate').value = post.date;
  document.getElementById('postContent').value = post.content;
  window.scrollTo({top:0,behavior:'smooth'});
}

function deletePost(id){
  if(!confirm('هل تريد حذف هذا المقال؟')) return;
  const posts = getBlogPosts().filter(item=>item.id!==id);
  saveStorage(STORAGE_BLOG, posts);
  renderAdminPosts();
  renderBlogFromStorage();
}

function renderPortfolioFromStorage(){
  const list = document.getElementById('portfolioList');
  if(!list) return;
  const filter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
  const projects = getPortfolioItems().filter(item => filter === 'all' || item.category === filter);
  list.innerHTML = projects.length ? projects.map(project => `
    <article class="project-card reveal">
      ${project.image ? `<img src="${project.image}" alt="${project.name}">` : ''}
      <div class="meta-row"><span>${getCategoryLabel(project.category)}</span><span>${project.technologies || project.tech || ''}</span></div>
      <h3>${project.name}</h3>
      <p>${project.description}</p>
      <div style="margin-top:12px">${project.link ? `<a href="${project.link}" target="_blank" rel="noopener" class="btn btn-ghost btn-card">عرض التفاصيل</a>` : `<a href="contact.html" class="btn btn-ghost btn-card">طلب مشروع مشابه</a>`}</div>
    </article>
  `).join('') : '<p>لا توجد مشاريع ضمن هذا التصنيف.</p>';
  observeRevealElements(list);
}

function renderBlogFromStorage(){
  const list = document.getElementById('blogList');
  if(!list) return;
  const posts = getBlogPosts();
  list.innerHTML = posts.length ? posts.map(post => `
    <article class="project-card reveal">
      <div class="meta-row"><span>${post.category}</span><span>${post.date}</span></div>
      <h3>${post.title}</h3>
      <p>${post.description}</p>
      <a class="read-more" href="post.html?id=${post.id}">اقرأ المزيد</a>
    </article>
  `).join('') : '<p>لا توجد مقالات لعرضها.</p>';
  observeRevealElements(list);
}

function renderSinglePost(){
  const container = document.getElementById('postContent');
  if(!container) return;
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const posts = getBlogPosts();
  const post = posts.find(item => item.id === id) || defaultBlogPosts[0];
  container.innerHTML = `
    <article class="reveal">
      <div class="meta-row"><span>${post.category}</span><span>${post.date}</span></div>
      <h1>${post.title}</h1>
      <p>${post.description}</p>
      ${post.content.split('\n').map(line => `<p>${line}</p>`).join('')}
    </article>
  `;
  observeRevealElements(container);
}

function setupPortfolioFilters(){
  const filterButtons = document.querySelectorAll('.filter-btn');
  if(!filterButtons.length) return;
  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      filterButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');
      renderPortfolioFromStorage();
    });
  });
}

function setupAdminPage(){
  const adminWrapper = document.querySelector('.admin-wrapper');
  const adminError = document.getElementById('adminError');
  if(!adminWrapper || !adminError) return;
  const password = prompt('أدخل كلمة مرور لوحة التحكم:');
  if(password !== ADMIN_PASSWORD){
    adminWrapper.style.display = 'none';
    adminError.style.display = 'block';
    return;
  }
  adminError.style.display = 'none';
  adminWrapper.style.display = 'block';

  const projectForm = document.getElementById('projectForm');
  const postForm = document.getElementById('postForm');
  const cancelProject = document.getElementById('projectCancel');
  const cancelPost = document.getElementById('postCancel');

  projectForm?.addEventListener('submit', addProject);
  postForm?.addEventListener('submit', addPost);
  cancelProject?.addEventListener('click', clearProjectForm);
  cancelPost?.addEventListener('click', clearPostForm);

  renderAdminProjects();
  renderAdminPosts();
}

function initPage(){
  setupPortfolioFilters();
  if(document.getElementById('portfolioList')) renderPortfolioFromStorage();
  if(document.getElementById('blogList')) renderBlogFromStorage();
  if(document.getElementById('postContent')) renderSinglePost();
  if(document.querySelector('.admin-wrapper')) setupAdminPage();
}

initPage();
