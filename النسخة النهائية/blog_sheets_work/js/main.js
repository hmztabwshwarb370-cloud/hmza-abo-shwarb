const ADMIN_PASSWORD = "1234"; // غيّر كلمة مرور لوحة التحكم من هنا.

// ================================
// ربط Google Sheets + Apps Script
// 1) بعد نشر Apps Script كـ Web App ضع رابط /exec هنا.
// 2) يجب أن تكون نفس كلمة API_TOKEN الموجودة في ملف apps-script/Code.gs
// ================================
const GOOGLE_APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbw2hF2TqXrT8zJ1mlq69PHV-tHdTkdt3qGC6elJbr40vJzRyjfeCIiUFoy8FgKk9X1m/exec"; // ضع رابط Apps Script Web App هنا بعد النشر.
const ADMIN_API_TOKEN = "hamza-blog-secret"; // غيّر رمز حماية الاتصال من هنا، وغيّره أيضاً داخل Code.gs.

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

let cloudPortfolioCache = null;
let cloudPostsCache = null;

const observer = "IntersectionObserver" in window ? new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting) entry.target.classList.add("active");
  });
},{threshold:.12}) : null;

function observeRevealElements(context=document){
  context.querySelectorAll(".reveal").forEach(item=>{
    if(observer) observer.observe(item);
    else item.classList.add("active");
  });
}

observeRevealElements();

const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
menuButton?.addEventListener("click", ()=>navLinks?.classList.toggle("open"));
document.querySelectorAll(".nav-links a").forEach(link=>link.addEventListener("click", ()=>navLinks?.classList.remove("open")));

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

function isCloudEnabled(){
  return /^https:\/\/script\.google\.com\/macros\/s\//i.test(GOOGLE_APPS_SCRIPT_URL.trim());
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

function setStatus(message, type="info"){
  const status = document.getElementById("apiStatus");
  if(!status) return;
  status.textContent = message;
  status.className = `api-status ${type}`;
}

function toURLSearchParams(data){
  const params = new URLSearchParams();
  Object.entries(data).forEach(([key, value])=>params.append(key, value ?? ""));
  return params;
}

function fetchJSONP(params){
  return new Promise((resolve, reject)=>{
    if(!isCloudEnabled()) return reject(new Error("لم يتم وضع رابط Apps Script بعد."));
    const callbackName = `hamzaApiCallback_${Date.now()}_${Math.floor(Math.random()*10000)}`;
    const script = document.createElement("script");
    const query = toURLSearchParams({...params, callback: callbackName, t: Date.now()});

    const timeout = setTimeout(()=>{
      cleanup();
      reject(new Error("انتهت مهلة الاتصال مع Google Sheets."));
    }, 15000);

    function cleanup(){
      clearTimeout(timeout);
      delete window[callbackName];
      script.remove();
    }

    window[callbackName] = (data)=>{
      cleanup();
      if(data && data.ok === false) reject(new Error(data.message || "حدث خطأ في Google Sheets."));
      else resolve(data);
    };

    script.onerror = ()=>{
      cleanup();
      reject(new Error("فشل تحميل بيانات Google Sheets."));
    };

    script.src = `${GOOGLE_APPS_SCRIPT_URL}?${query.toString()}`;
    document.body.appendChild(script);
  });
}

async function postToCloud(data){
  if(!isCloudEnabled()) throw new Error("لم يتم وضع رابط Apps Script بعد.");
  const body = toURLSearchParams({...data, token: ADMIN_API_TOKEN});
  await fetch(GOOGLE_APPS_SCRIPT_URL, {
    method: "POST",
    mode: "no-cors",
    headers: {"Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"},
    body
  });
  return true;
}

async function loadCloudData(force=false){
  if(!isCloudEnabled()) return null;
  if(!force && cloudPortfolioCache && cloudPostsCache) return {projects: cloudPortfolioCache, posts: cloudPostsCache};
  const data = await fetchJSONP({action:"list"});
  cloudPortfolioCache = Array.isArray(data.projects) ? data.projects : [];
  cloudPostsCache = Array.isArray(data.posts) ? data.posts : [];
  if(cloudPortfolioCache.length) saveStorage(STORAGE_PORTFOLIO, cloudPortfolioCache);
  if(cloudPostsCache.length) saveStorage(STORAGE_BLOG, cloudPostsCache);
  return {projects: cloudPortfolioCache, posts: cloudPostsCache};
}

async function getPortfolioItemsAsync(force=false){
  if(isCloudEnabled()){
    try{
      const data = await loadCloudData(force);
      return data.projects.length ? data.projects : defaultPortfolio;
    }catch(error){
      console.warn(error);
      setStatus("تعذر قراءة المشاريع من Google Sheets، تم عرض النسخة المحلية مؤقتاً.", "warn");
    }
  }
  return getPortfolioItems();
}

async function getBlogPostsAsync(force=false){
  if(isCloudEnabled()){
    try{
      const data = await loadCloudData(force);
      return data.posts.length ? data.posts : defaultBlogPosts;
    }catch(error){
      console.warn(error);
      setStatus("تعذر قراءة المقالات من Google Sheets، تم عرض النسخة المحلية مؤقتاً.", "warn");
    }
  }
  return getBlogPosts();
}

async function readFileAsDataURL(file){
  if(!file) return "";
  if(!file.type.startsWith("image/")) throw new Error("الملف المختار ليس صورة.");

  return new Promise((resolve, reject)=>{
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const maxWidth = 700;
        const scale = Math.min(1, maxWidth / image.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.55);
        if(dataUrl.length > 45000){
          reject(new Error("حجم الصورة ما زال كبيراً على Google Sheets. استخدم رابط صورة بدلاً من الرفع المباشر."));
          return;
        }
        resolve(dataUrl);
      };
      image.onerror = () => reject(new Error("تعذر معالجة الصورة."));
      image.src = reader.result;
    };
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

async function renderAdminProjects(force=false){
  const list = document.getElementById("projectList");
  if(!list) return;
  const items = await getPortfolioItemsAsync(force);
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

async function renderAdminPosts(force=false){
  const list = document.getElementById("postList");
  if(!list) return;
  const posts = await getBlogPostsAsync(force);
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

  const project = {id: id || createId("project"), name, description, category, technologies, image, link};

  if(isCloudEnabled()){
    try{
      setStatus("يتم حفظ المشروع في Google Sheets...", "info");
      await postToCloud({action:"saveProject", ...project});
      setStatus("تم إرسال المشروع إلى Google Sheets. إذا لم يظهر فوراً انتظر ثواني واضغط تحديث.", "success");
      cloudPortfolioCache = null;
      clearProjectForm();
      setTimeout(async()=>{
        await renderAdminProjects(true);
        await renderPortfolioFromStorage(true);
        await renderHomePortfolioFromStorage(true);
      }, 1400);
      return;
    }catch(error){
      alert(error.message);
      setStatus("فشل الحفظ السحابي. تم إيقاف العملية.", "error");
      return;
    }
  }

  const projects = getPortfolioItems();
  if(id){
    const index = projects.findIndex(item => item.id === id);
    if(index !== -1) projects[index] = project;
  } else {
    projects.unshift(project);
  }

  try{
    saveStorage(STORAGE_PORTFOLIO, projects);
  }catch(error){
    alert("حجم الصورة كبير على التخزين المحلي. جرّب ضغط الصورة أو استخدم رابط صورة بدلاً من الرفع.");
    return;
  }

  clearProjectForm();
  await renderAdminProjects();
  await renderPortfolioFromStorage();
  await renderHomePortfolioFromStorage();
}

async function editProject(id){
  const projects = await getPortfolioItemsAsync();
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

async function deleteProject(id){
  if(!confirm("هل تريد حذف هذا المشروع؟")) return;
  if(isCloudEnabled()){
    try{
      setStatus("يتم حذف المشروع من Google Sheets...", "info");
      await postToCloud({action:"deleteProject", id});
      setStatus("تم إرسال أمر الحذف إلى Google Sheets.", "success");
      cloudPortfolioCache = null;
      setTimeout(async()=>{
        await renderAdminProjects(true);
        await renderPortfolioFromStorage(true);
        await renderHomePortfolioFromStorage(true);
      }, 1400);
      return;
    }catch(error){
      alert(error.message);
      setStatus("فشل الحذف السحابي.", "error");
      return;
    }
  }
  const projects = getPortfolioItems().filter(item=>item.id!==id);
  saveStorage(STORAGE_PORTFOLIO, projects);
  await renderAdminProjects();
  await renderPortfolioFromStorage();
  await renderHomePortfolioFromStorage();
}

async function addPost(event){
  event.preventDefault();
  const idField = document.getElementById("postId");
  const id = idField.value;
  const title = document.getElementById("postTitle").value.trim();
  const description = document.getElementById("postDescription").value.trim();
  const category = document.getElementById("postCategory").value.trim();
  const date = document.getElementById("postDate").value;
  const content = document.getElementById("postContent").value.trim();
  if(!title || !description || !category || !date || !content) return;
  const post = {id: id || createId("post"), title, description, category, date, content};

  if(isCloudEnabled()){
    try{
      setStatus("يتم حفظ المقال في Google Sheets...", "info");
      await postToCloud({action:"savePost", ...post});
      setStatus("تم إرسال المقال إلى Google Sheets.", "success");
      cloudPostsCache = null;
      clearPostForm();
      setTimeout(async()=>{
        await renderAdminPosts(true);
        await renderBlogFromStorage(true);
      }, 1400);
      return;
    }catch(error){
      alert(error.message);
      setStatus("فشل حفظ المقال سحابياً.", "error");
      return;
    }
  }

  const posts = getBlogPosts();
  if(id){
    const index = posts.findIndex(item => item.id === id);
    if(index !== -1) posts[index] = post;
  } else {
    posts.unshift(post);
  }
  saveStorage(STORAGE_BLOG, posts);
  clearPostForm();
  await renderAdminPosts();
  await renderBlogFromStorage();
}

async function editPost(id){
  const posts = await getBlogPostsAsync();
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

async function deletePost(id){
  if(!confirm("هل تريد حذف هذا المقال؟")) return;
  if(isCloudEnabled()){
    try{
      setStatus("يتم حذف المقال من Google Sheets...", "info");
      await postToCloud({action:"deletePost", id});
      setStatus("تم إرسال أمر حذف المقال إلى Google Sheets.", "success");
      cloudPostsCache = null;
      setTimeout(async()=>{
        await renderAdminPosts(true);
        await renderBlogFromStorage(true);
      }, 1400);
      return;
    }catch(error){
      alert(error.message);
      setStatus("فشل حذف المقال سحابياً.", "error");
      return;
    }
  }
  const posts = getBlogPosts().filter(item=>item.id!==id);
  saveStorage(STORAGE_BLOG, posts);
  await renderAdminPosts();
  await renderBlogFromStorage();
}

async function renderPortfolioFromStorage(force=false){
  const list = document.getElementById("portfolioList");
  if(!list) return;
  const filter = document.querySelector(".filter-btn.active")?.dataset.filter || "all";
  const allProjects = await getPortfolioItemsAsync(force);
  const projects = allProjects.filter(item => filter === "all" || item.category === filter);
  list.innerHTML = projects.length ? projects.map(project => renderProjectCard(project, false)).join("") : "<p>لا توجد مشاريع ضمن هذا التصنيف.</p>";
  observeRevealElements(list);
}

async function renderHomePortfolioFromStorage(force=false){
  const list = document.getElementById("homePortfolioList");
  if(!list) return;
  const projects = (await getPortfolioItemsAsync(force)).slice(0, 4);
  list.innerHTML = projects.length ? projects.map(project => renderProjectCard(project, true)).join("") : "";
  observeRevealElements(list);
}

async function renderBlogFromStorage(force=false){
  const list = document.getElementById("blogList");
  if(!list) return;
  const posts = await getBlogPostsAsync(force);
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

async function renderSinglePost(force=false){
  const container = document.getElementById("postContent");
  if(!container || !container.classList.contains("blog-post")) return;
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const posts = await getBlogPostsAsync(force);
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
    button.addEventListener("click", async () => {
      filterButtons.forEach(btn => btn.classList.remove("active"));
      button.classList.add("active");
      await renderPortfolioFromStorage();
    });
  });
}

async function setupAdminPage(){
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
  setStatus(isCloudEnabled() ? "وضع Google Sheets مفعل. البيانات ستظهر لكل الزوار بعد نشر رابط Apps Script داخل main.js." : "وضع التخزين المحلي مفعل. ضع رابط Apps Script داخل main.js لتفعيل التحديث المباشر للجميع.", isCloudEnabled() ? "success" : "warn");

  const projectForm = document.getElementById("projectForm");
  const postForm = document.getElementById("postForm");
  const cancelProject = document.getElementById("projectCancel");
  const cancelPost = document.getElementById("postCancel");

  projectForm?.addEventListener("submit", addProject);
  postForm?.addEventListener("submit", addPost);
  cancelProject?.addEventListener("click", clearProjectForm);
  cancelPost?.addEventListener("click", clearPostForm);

  await renderAdminProjects(true);
  await renderAdminPosts(true);
}

async function initPage(){
  setupPortfolioFilters();
  if(isCloudEnabled()){
    try{ await loadCloudData(true); }catch(error){ console.warn(error); }
  }
  if(document.getElementById("portfolioList")) await renderPortfolioFromStorage();
  if(document.getElementById("homePortfolioList")) await renderHomePortfolioFromStorage();
  if(document.getElementById("blogList")) await renderBlogFromStorage();
  if(document.querySelector(".blog-post#postContent")) await renderSinglePost();
  if(document.querySelector(".admin-wrapper")) await setupAdminPage();
}

initPage();
