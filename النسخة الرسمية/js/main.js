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
    if(entry.isIntersecting) entry.target.classList.add("active");
  });
},{threshold:.12});

function observeRevealElements(context=document){
  context.querySelectorAll(".reveal").forEach(item=>observer.observe(item));
}

observeRevealElements();

const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
menuButton?.addEventListener("click", ()=>navLinks.classList.toggle("open"));
document.querySelectorAll(".nav-links a").forEach(link=>link.addEventListener("click", ()=>navLinks.classList.remove("open")));

function escapeHTML(value){
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function isSafeLink(value){
  if(!value) return false;
  return /^https?:\/\//i.test(value) || /^data:image\//i.test(value) || /^assets\//i.test(value) || /^image\//i.test(value);
}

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
  const categories = {web: "مواقع", store: "متاجر", dashboard: "لوحات تحكم", landing: "صفحات هبوط"};
  return categories[value] || value || "عام";
}

function createId(prefix){
  return `${prefix}-${Date.now()}-${Math.floor(Math.random()*1000)}`;
}

function readFileAsDataURL(file){
  return new Promise((resolve, reject)=>{
    if(!file) return resolve("");
    if(!file.type.startsWith("image/")) return reject(new Error("الملف المختار ليس صورة."));
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("تعذر قراءة الصورة."));
    reader.readAsDataURL(file);
  });
}

function clearProjectForm(){
  const fields = ["projectId", "projectName", "projectDescription", "projectTech", "projectImage", "projectLink"];
  fields.forEach(id => {
    const el = document.getElementById(id);
    if(el) el.value = "";
  });
  const category = document.getElementById("projectCategory");
  if(category) category.value = "web";
  const file = document.getElementById("projectImageFile");
  if(file) file.value = "";
  const submit = document.querySelector("#projectForm button[type='submit']");
  if(submit) submit.textContent = "إضافة المشروع";
}

function clearPostForm(){
  const fields = ["postId", "postTitle", "postDescription", "postCategory", "postDate", "postContent"];
  fields.forEach(id => {
    const el = document.getElementById(id);
    if(el) el.value = "";
  });
  const submit = document.querySelector("#postForm button[type='submit']");
  if(submit) submit.textContent = "إضافة المقال";
}

function renderProjectCard(project, isHome=false){
  const name = escapeHTML(project.name);
  const description = escapeHTML(project.description);
  const category = escapeHTML(getCategoryLabel(project.category));
  const technologies = escapeHTML(project.technologies || project.tech || "");
  const image = project.image && isSafeLink(project.image) ? project.image : "";
  const link = project.link && /^https?:\/\//i.test(project.link) ? project.link : "";
  return `
    <article class="project-card reveal">
      ${image ? `<img class="project-image" src="${image}" alt="${name}">` : ""}
      <div class="meta-row"><span>${category}</span>${technologies ? `<span>${technologies}</span>` : ""}</div>
      <h3>${name}</h3>
      <p>${description}</p>
      ${isHome ? "" : `<div class="card-actions">${link ? `<a href="${escapeHTML(link)}" target="_blank" rel="noopener" class="btn btn-ghost btn-card">عرض التفاصيل</a>` : `<a href="contact.html" class="btn btn-ghost btn-card">طلب مشروع مشابه</a>`}</div>`}
    </article>
  `;
}

function renderAdminProjects(){
  const list = document.getElementById("projectList");
  if(!list) return;
  const items = getPortfolioItems();
  list.innerHTML = items.length ? items.map(project => {
    const image = project.image && isSafeLink(project.image) ? project.image : "";
    const link = project.link && /^https?:\/\//i.test(project.link) ? project.link : "";
    return `
      <div class="item-card reveal">
        <div class="item-head">
          <div class="admin-project-title">
            ${image ? `<img src="${image}" alt="${escapeHTML(project.name)}">` : ""}
            <h4>${escapeHTML(project.name)}</h4>
          </div>
          <span>${escapeHTML(getCategoryLabel(project.category))}</span>
        </div>
        <p>${escapeHTML(project.description)}</p>
        <div class="item-tags">التقنيات: ${escapeHTML(project.technologies || project.tech || "")}</div>
        ${image ? `<div class="item-tags">الصورة: محفوظة ${image.startsWith("data:image/") ? "من الجهاز" : "كرابط"}</div>` : ""}
        ${link ? `<div class="item-tags">رابط المشروع: <a href="${escapeHTML(link)}" target="_blank" rel="noopener">فتح الرابط</a></div>` : ""}
        <div class="item-actions">
          <button type="button" class="edit" data-id="${escapeHTML(project.id)}">تعديل</button>
          <button type="button" class="delete" data-id="${escapeHTML(project.id)}">حذف</button>
        </div>
      </div>
    `;
  }).join("") : "<p>لا توجد مشاريع حالياً.</p>";

  list.querySelectorAll(".edit").forEach(button => button.addEventListener("click", ()=>editProject(button.dataset.id)));
  list.querySelectorAll(".delete").forEach(button => button.addEventListener("click", ()=>deleteProject(button.dataset.id)));
  observeRevealElements(list);
}

function renderAdminPosts(){
  const list = document.getElementById("postList");
  if(!list) return;
  const posts = getBlogPosts();
  list.innerHTML = posts.length ? posts.map(post => `
    <div class="item-card reveal">
      <div class="item-head"><h4>${escapeHTML(post.title)}</h4><span>${escapeHTML(post.date)}</span></div>
      <p>${escapeHTML(post.description)}</p>
      <div class="item-tags">التصنيف: ${escapeHTML(post.category)}</div>
      <div class="item-actions">
        <button type="button" class="edit" data-id="${escapeHTML(post.id)}">تعديل</button>
        <button type="button" class="delete" data-id="${escapeHTML(post.id)}">حذف</button>
      </div>
    </div>
  `).join("") : "<p>لا توجد مقالات حالياً.</p>";

  list.querySelectorAll(".edit").forEach(button => button.addEventListener("click", ()=>editPost(button.dataset.id)));
  list.querySelectorAll(".delete").forEach(button => button.addEventListener("click", ()=>deletePost(button.dataset.id)));
  observeRevealElements(list);
}

async function addProject(event){
  event.preventDefault();
  const idField = document.getElementById("projectId");
  const id = idField.value;
  const name = document.getElementById("projectName").value.trim();
  const description = document.getElementById("projectDescription").value.trim();
  const category = document.getElementById("projectCategory").value;
  const technologies = document.getElementById("projectTech").value.trim();
  const imageUrl = (document.getElementById("projectImage")?.value || "").trim();
  const link = (document.getElementById("projectLink")?.value || "").trim();
  const imageFile = document.getElementById("projectImageFile")?.files?.[0];

  if(!name || !description || !technologies) return;

  let image = imageUrl;
  if(imageFile){
    try{
      image = await readFileAsDataURL(imageFile);
    }catch(error){
      alert(error.message);
      return;
    }
  }

  if(imageUrl && !isSafeLink(imageUrl)){
    alert("رابط الصورة يجب أن يبدأ بـ https:// أو http:// أو يكون مساراً محلياً مثل assets/name.png");
    return;
  }

  if(link && !/^https?:\/\//i.test(link)){
    alert("رابط المشروع يجب أن يبدأ بـ https:// أو http://");
    return;
  }

  const projects = getPortfolioItems();
  if(id){
    const index = projects.findIndex(item => item.id === id);
    if(index !== -1){
      projects[index] = {id, name, description, category, technologies, image, link};
    }
  } else {
    projects.unshift({id: createId("project"), name, description, category, technologies, image, link});
  }

  try{
    saveStorage(STORAGE_PORTFOLIO, projects);
  }catch(error){
    alert("حجم الصورة كبير على التخزين المحلي. جرّب ضغط الصورة أو استخدم رابط صورة بدلاً من الرفع.");
    return;
  }

  clearProjectForm();
  renderAdminProjects();
  renderPortfolioFromStorage();
  renderHomePortfolioFromStorage();
}

function editProject(id){
  const projects = getPortfolioItems();
  const project = projects.find(item=>item.id===id);
  if(!project) return;
  document.getElementById("projectId").value = project.id;
  document.getElementById("projectName").value = project.name || "";
  document.getElementById("projectDescription").value = project.description || "";
  document.getElementById("projectCategory").value = project.category || "web";
  document.getElementById("projectTech").value = project.technologies || project.tech || "";
  const imageInput = document.getElementById("projectImage");
  if(imageInput) imageInput.value = project.image && !String(project.image).startsWith("data:image/") ? project.image : "";
  const fileInput = document.getElementById("projectImageFile");
  if(fileInput) fileInput.value = "";
  const linkInput = document.getElementById("projectLink");
  if(linkInput) linkInput.value = project.link || "";
  const submit = document.querySelector("#projectForm button[type='submit']");
  if(submit) submit.textContent = "حفظ التعديل";
  window.scrollTo({top:0,behavior:"smooth"});
}

function deleteProject(id){
  if(!confirm("هل تريد حذف هذا المشروع؟")) return;
  const projects = getPortfolioItems().filter(item=>item.id!==id);
  saveStorage(STORAGE_PORTFOLIO, projects);
  renderAdminProjects();
  renderPortfolioFromStorage();
  renderHomePortfolioFromStorage();
}

function addPost(event){
  event.preventDefault();
  const idField = document.getElementById("postId");
  const id = idField.value;
  const title = document.getElementById("postTitle").value.trim();
  const description = document.getElementById("postDescription").value.trim();
  const category = document.getElementById("postCategory").value.trim();
  const date = document.getElementById("postDate").value;
  const content = document.getElementById("postContent").value.trim();
  if(!title || !description || !category || !date || !content) return;
  const posts = getBlogPosts();
  if(id){
    const index = posts.findIndex(item => item.id === id);
    if(index !== -1){
      posts[index] = {id, title, description, category, date, content};
    }
  } else {
    posts.unshift({id: createId("post"), title, description, category, date, content});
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
  document.getElementById("postId").value = post.id;
  document.getElementById("postTitle").value = post.title;
  document.getElementById("postDescription").value = post.description;
  document.getElementById("postCategory").value = post.category;
  document.getElementById("postDate").value = post.date;
  document.getElementById("postContent").value = post.content;
  const submit = document.querySelector("#postForm button[type='submit']");
  if(submit) submit.textContent = "حفظ التعديل";
  window.scrollTo({top:0,behavior:"smooth"});
}

function deletePost(id){
  if(!confirm("هل تريد حذف هذا المقال؟")) return;
  const posts = getBlogPosts().filter(item=>item.id!==id);
  saveStorage(STORAGE_BLOG, posts);
  renderAdminPosts();
  renderBlogFromStorage();
}

function renderPortfolioFromStorage(){
  const list = document.getElementById("portfolioList");
  if(!list) return;
  const filter = document.querySelector(".filter-btn.active")?.dataset.filter || "all";
  const projects = getPortfolioItems().filter(item => filter === "all" || item.category === filter);
  list.innerHTML = projects.length ? projects.map(project => renderProjectCard(project, false)).join("") : "<p>لا توجد مشاريع ضمن هذا التصنيف.</p>";
  observeRevealElements(list);
}

function renderHomePortfolioFromStorage(){
  const list = document.getElementById("homePortfolioList");
  if(!list) return;
  const projects = getPortfolioItems().slice(0, 4);
  list.innerHTML = projects.length ? projects.map(project => renderProjectCard(project, true)).join("") : "";
  observeRevealElements(list);
}

function renderBlogFromStorage(){
  const list = document.getElementById("blogList");
  if(!list) return;
  const posts = getBlogPosts();
  list.innerHTML = posts.length ? posts.map(post => `
    <article class="project-card reveal">
      <div class="meta-row"><span>${escapeHTML(post.category)}</span><span>${escapeHTML(post.date)}</span></div>
      <h3>${escapeHTML(post.title)}</h3>
      <p>${escapeHTML(post.description)}</p>
      <a class="read-more" href="post.html?id=${encodeURIComponent(post.id)}">اقرأ المزيد</a>
    </article>
  `).join("") : "<p>لا توجد مقالات لعرضها.</p>";
  observeRevealElements(list);
}

function renderSinglePost(){
  const container = document.getElementById("postContent");
  if(!container) return;
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const posts = getBlogPosts();
  const post = posts.find(item => item.id === id) || defaultBlogPosts[0];
  const lines = String(post.content || "").split("\n").filter(line => line.trim());
  container.innerHTML = `
    <article class="reveal">
      <div class="meta-row"><span>${escapeHTML(post.category)}</span><span>${escapeHTML(post.date)}</span></div>
      <h1>${escapeHTML(post.title)}</h1>
      <p>${escapeHTML(post.description)}</p>
      ${lines.map(line => `<p>${escapeHTML(line)}</p>`).join("")}
    </article>
  `;
  observeRevealElements(container);
}

function setupPortfolioFilters(){
  const filterButtons = document.querySelectorAll(".filter-btn");
  if(!filterButtons.length) return;
  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      filterButtons.forEach(btn => btn.classList.remove("active"));
      button.classList.add("active");
      renderPortfolioFromStorage();
    });
  });
}

function setupAdminPage(){
  const adminWrapper = document.querySelector(".admin-wrapper");
  const adminError = document.getElementById("adminError");
  if(!adminWrapper || !adminError) return;
  const password = prompt("أدخل كلمة مرور لوحة التحكم:");
  if(password !== ADMIN_PASSWORD){
    adminWrapper.style.display = "none";
    adminError.style.display = "block";
    return;
  }
  adminError.style.display = "none";
  adminWrapper.style.display = "block";

  const projectForm = document.getElementById("projectForm");
  const postForm = document.getElementById("postForm");
  const cancelProject = document.getElementById("projectCancel");
  const cancelPost = document.getElementById("postCancel");

  projectForm?.addEventListener("submit", addProject);
  postForm?.addEventListener("submit", addPost);
  cancelProject?.addEventListener("click", clearProjectForm);
  cancelPost?.addEventListener("click", clearPostForm);

  renderAdminProjects();
  renderAdminPosts();
}

function initPage(){
  setupPortfolioFilters();
  if(document.getElementById("portfolioList")) renderPortfolioFromStorage();
  if(document.getElementById("homePortfolioList")) renderHomePortfolioFromStorage();
  if(document.getElementById("blogList")) renderBlogFromStorage();
  if(document.getElementById("postContent")) renderSinglePost();
  if(document.querySelector(".admin-wrapper")) setupAdminPage();
}

initPage();
