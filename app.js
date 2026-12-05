const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const STORAGE = "nexora_frontend_v1";
const seed = {
  business:"My business", owner:"Alex Morgan", email:"", products:[
    {id:1,name:"Everyday Tote",sku:"TOT-001",qty:48,price:250},
    {id:2,name:"Classic Shirt",sku:"SHI-002",qty:12,price:320},
    {id:3,name:"Travel Bottle",sku:"BOT-003",qty:6,price:95}
  ],
  orders:[
    {id:"ORD-1001",customer:"Mpho K.",date:"2026-12-04",total:570,status:"Processing"},
    {id:"ORD-1002",customer:"Tebogo R.",date:"2026-12-03",total:250,status:"Completed"},
    {id:"ORD-1003",customer:"Amantle P.",date:"2026-12-02",total:640,status:"Pending"}
  ],
  customers:[
    {id:1,name:"Mpho Kgosietsile",email:"mpho@example.com",phone:"71 000 001",orders:4},
    {id:2,name:"Tebogo Ramotswe",email:"tebogo@example.com",phone:"72 000 002",orders:2},
    {id:3,name:"Amantle Pheto",email:"amantle@example.com",phone:"73 000 003",orders:1}
  ],
  invoices:[
    {id:"INV-0024",customer:"Mpho K.",date:"2026-12-04",due:"2026-12-10",amount:1850,status:"Awaiting payment"},
    {id:"INV-0023",customer:"Tebogo R.",date:"2026-12-02",due:"2026-12-05",amount:250,status:"Paid"},
    {id:"INV-0022",customer:"Amantle P.",date:"2026-11-29",due:"2026-12-03",amount:640,status:"Overdue"}
  ]
};
let data = loadData(), currentPage="overview", modalMode="signup";
function loadData(){try{return {...structuredClone(seed),...JSON.parse(localStorage.getItem(STORAGE)||"{}")}}catch{return structuredClone(seed)}}
function save(){localStorage.setItem(STORAGE,JSON.stringify(data))}
function money(n){return "P "+Number(n||0).toLocaleString("en-BW",{minimumFractionDigits:2,maximumFractionDigits:2})}
function dateNow(){return new Date().toLocaleDateString("en-BW",{weekday:"short",day:"numeric",month:"short",year:"numeric"})}
$("#year").textContent=new Date().getFullYear();
$("#todayDate").textContent=dateNow();
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2600)}
function showApp(page="overview"){ $("#marketing").classList.add("hidden");$("#app").classList.remove("hidden");navigate(page); }
function showSite(){ $("#app").classList.add("hidden");$("#marketing").classList.remove("hidden");window.scrollTo(0,0); }
function openModal(mode){if(!$("#accountForm")){const old=$("#recordBody");if(old)old.outerHTML=`<form id="accountForm"></form>`;}modalMode=mode;$(".local-note").textContent=NOTE;$(".modal .eyebrow").textContent="WELCOME TO NEXORA";$("#modalTitle").textContent=mode==="signup"?"Create your workspace":"Welcome back";$("#modalIntro").textContent=mode==="signup"?"Set up your business workspace to get started.":"Log in to continue to your business workspace.";$("#accountForm").innerHTML=`
${mode==="signup"?'<label>Business name<input required name="business" placeholder="e.g. The Everyday Store"></label><label>Your name<input required name="name" placeholder="Your full name"></label>':''}
<label>Email address<input required type="email" name="email" placeholder="you@example.com"></label>
<label>Password<input required type="password" minlength="6" name="password" placeholder="At least 6 characters"></label>
<button class="btn btn-gold full btn-large" type="submit" id="accountSubmit">${mode==="signup"?"Create workspace ↗":"Log in ↗"}</button>`;
$("#modalSwitch").innerHTML=mode==="signup"?'Already have an account? <button type="button" data-switch="login">Log in</button>':'New to NEXORA? <button type="button" data-switch="signup">Create an account</button>';
$("#modalBackdrop").classList.remove("hidden");}
$$("[data-open-app]").forEach(b=>b.addEventListener("click",()=>openModal(b.dataset.openApp)));
$("#modalClose").onclick=()=>$("#modalBackdrop").classList.add("hidden");
$("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")$("#modalBackdrop").classList.add("hidden")});
$("#modalSwitch").addEventListener("click",e=>{if(e.target.dataset.switch)openModal(e.target.dataset.switch)});
document.addEventListener("submit",e=>{if(e.target.id!=="accountForm")return;e.preventDefault();const f=new FormData(e.target);if(modalMode==="signup"){data.business=f.get("business");data.owner=f.get("name");data.email=f.get("email");}else{data.email=f.get("email");}save();$("#modalBackdrop").classList.add("hidden");showApp();toast("Your workspace is ready in this browser.");});
$("#mobileMenu").onclick=()=>$(".site-nav").classList.toggle("open");
$("#backToSite").onclick=showSite;$("#logout").onclick=showSite;
$("#sidebarToggle").onclick=()=>$("#sidebar").classList.toggle("open");
function navigate(page){currentPage=page;$$(".nav-item[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));$("#currentPageName").textContent=({overview:"Overview",products:"Stock & products",orders:"Orders",customers:"Customers",invoices:"Invoices",reminders:"Payment reminders",settings:"Settings"})[page];renderPage();}
$$(".nav-item[data-page]").forEach(b=>b.addEventListener("click",()=>{navigate(b.dataset.page);$("#sidebar").classList.remove("open")}));
function head(title,desc,action,label){return `<div class="page-head"><div><h1>${title}</h1><p>${desc}</p></div>${action?`<button class="btn btn-gold app-btn" data-action="${action}">＋ ${label}</button>`:""}</div>`}
function stat(label,value,sub){return `<div class="stat-card"><small>${label}</small><strong>${value}</strong><span>${sub}</span></div>`}
function renderPage(){const c=$("#appContent");if(currentPage==="overview")c.innerHTML=overview();else if(currentPage==="products")c.innerHTML=productsPage();else if(currentPage==="orders")c.innerHTML=ordersPage();else if(currentPage==="customers")c.innerHTML=customersPage();else if(currentPage==="invoices")c.innerHTML=invoicesPage();else if(currentPage==="reminders")c.innerHTML=remindersPage();else c.innerHTML=settingsPage();wirePage();}
function overview(){const revenue=data.invoices.filter(x=>x.status==="Paid").reduce((a,x)=>a+x.amount,0);const outstanding=data.invoices.filter(x=>x.status!=="Paid").reduce((a,x)=>a+x.amount,0);return `${head("Good morning, "+(data.owner.split(" ")[0]||"there")+" ✦","Here's what's happening with "+data.business+".")}
<div class="stat-grid">${stat("TOTAL PRODUCTS",data.products.length,"In your catalogue")}${stat("ORDERS",data.orders.length,"Recorded orders")}${stat("CUSTOMERS",data.customers.length,"Saved customer records")}${stat("OUTSTANDING INVOICES",money(outstanding),"Awaiting payment")}</div>
<div class="dashboard-grid"><section class="panel"><div class="panel-head"><h3>Business overview</h3><span>Last 7 days</span></div><div class="sales-bars">${[42,65,48,80,58,93,72].map((v,i)=>`<div><i style="height:${v}%"></i><small>${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]}</small></div>`).join("")}</div></section><section class="panel"><div class="panel-head"><h3>Recent activity</h3><button type="button" data-go="orders">View orders ↗</button></div><div class="activity-row"><span class="activity-symbol">↗</span><div><b>${data.orders[0]?.id||"No recent order"}</b><small>Latest order recorded</small></div><strong>${data.orders[0]?money(data.orders[0].total):"—"}</strong></div><div class="activity-row"><span class="activity-symbol">▤</span><div><b>Stock overview</b><small>${data.products.filter(p=>p.qty<=10).length} products running low</small></div><strong>${data.products.length}</strong></div><div class="activity-row"><span class="activity-symbol">▧</span><div><b>Paid invoices</b><small>Recorded payments</small></div><strong>${money(revenue)}</strong></div></section></div>
<div style="height:14px"></div><section class="panel"><div class="panel-head"><h3>Quick actions</h3></div><div class="quick-actions"><button class="btn btn-outline app-btn" data-go="products">＋ Add a product</button> <button class="btn btn-outline app-btn" data-go="orders">＋ Record an order</button> <button class="btn btn-outline app-btn" data-go="customers">＋ Add a customer</button> <button class="btn btn-outline app-btn" data-go="invoices">＋ Create an invoice</button></div></section>`}
function table(headers,rows,empty="Nothing here yet. Add your first record to get started."){return `<div class="table-panel"><div class="table-wrap"><table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows||`<tr><td colspan="${headers.length}"><div class="empty-state"><b>${empty}</b><span>Your records will appear here.</span></div></td></tr>`}</tbody></table></div></div>`}
function productsPage(){return `${head("Stock & products","Keep your product catalogue and stock levels up to date.","add-product","Add product")}<div class="stat-grid">${stat("PRODUCTS",data.products.length,"In catalogue")}${stat("TOTAL UNITS",data.products.reduce((a,p)=>a+p.qty,0),"Across all products")}${stat("LOW STOCK",data.products.filter(p=>p.qty<=10).length,"10 units or fewer")}${stat("STOCK VALUE",money(data.products.reduce((a,p)=>a+p.qty*p.price,0)),"Based on selling price")}</div><div class="table-toolbar"><input class="search-input" id="tableSearch" aria-label="Search records" placeholder="Search products..."></div>${table(["PRODUCT","SKU","QUANTITY","UNIT PRICE","STOCK STATUS",""],data.products.map(p=>`<tr><td><b>${esc(p.name)}</b></td><td>${esc(p.sku)}</td><td>${p.qty}</td><td>${money(p.price)}</td><td><span class="status ${p.qty<=10?"pending":""}">${p.qty<=10?"Low stock":"In stock"}</span></td><td><button class="row-actions" data-delete="product" data-id="${p.id}">Remove</button></td></tr>`).join(""))}` }
function ordersPage(){return `${head("Orders","Record and follow the orders your business receives.","add-order","Record order")}<div class="stat-grid">${stat("ALL ORDERS",data.orders.length,"Recorded")}${stat("PROCESSING",data.orders.filter(o=>o.status==="Processing").length,"Being prepared")}${stat("PENDING",data.orders.filter(o=>o.status==="Pending").length,"Awaiting action")}${stat("COMPLETED",data.orders.filter(o=>o.status==="Completed").length,"Fulfilled")}</div><div class="table-toolbar"><input class="search-input" id="tableSearch" aria-label="Search records" placeholder="Search orders..."></div>${table(["ORDER","CUSTOMER","DATE","TOTAL","STATUS",""],data.orders.map(o=>`<tr><td><b>${o.id}</b></td><td>${esc(o.customer)}</td><td>${o.date}</td><td>${money(o.total)}</td><td><span class="status ${o.status==="Pending"?"pending":""}">${o.status}</span></td><td><button class="row-actions" data-cycle-order="${o.id}">Update status</button></td></tr>`).join(""))}` }
function customersPage(){return `${head("Customers","Keep customer details and relationships in one place.","add-customer","Add customer")}<div class="stat-grid">${stat("CUSTOMERS",data.customers.length,"Saved records")}${stat("CUSTOMER ORDERS",data.customers.reduce((a,c)=>a+c.orders,0),"Total purchases recorded")}${stat("BUSINESS",data.business,"Workspace","")}</div><div class="table-toolbar"><input class="search-input" id="tableSearch" aria-label="Search records" placeholder="Search customers..."></div>${table(["CUSTOMER","EMAIL","PHONE","ORDERS",""],data.customers.map(c=>`<tr><td><b>${esc(c.name)}</b></td><td>${esc(c.email)}</td><td>${esc(c.phone)}</td><td>${c.orders}</td><td><button class="row-actions" data-delete="customer" data-id="${c.id}">Remove</button></td></tr>`).join(""))}` }
function invoicesPage(){return `${head("Invoices","Create invoices and keep payment status visible.","add-invoice","Create invoice")}<div class="stat-grid">${stat("INVOICES",data.invoices.length,"All records")}${stat("PAID",money(data.invoices.filter(i=>i.status==="Paid").reduce((a,i)=>a+i.amount,0)),"Payments received")}${stat("OUTSTANDING",money(data.invoices.filter(i=>i.status!=="Paid").reduce((a,i)=>a+i.amount,0)),"Awaiting payment")}${stat("OVERDUE",data.invoices.filter(i=>i.status==="Overdue").length,"Needs follow-up")}</div>${table(["INVOICE","CUSTOMER","ISSUED","DUE DATE","AMOUNT","STATUS",""],data.invoices.map(i=>`<tr><td><b>${i.id}</b></td><td>${esc(i.customer)}</td><td>${i.date}</td><td>${i.due}</td><td>${money(i.amount)}</td><td><span class="status ${i.status!=="Paid"?"pending":""}">${i.status}</span></td><td><button class="row-actions" data-mark-paid="${i.id}">${i.status==="Paid"?"Paid":"Mark paid"}</button></td></tr>`).join(""))}` }
function remindersPage(){const due=data.invoices.filter(i=>i.status!=="Paid");return `${head("Payment reminders","Keep upcoming and overdue payments on your radar.")}<div class="stat-grid">${stat("NEEDS FOLLOW-UP",due.length,"Unpaid invoices")}${stat("TOTAL OUTSTANDING",money(due.reduce((a,i)=>a+i.amount,0)),"Across unpaid invoices")}${stat("OVERDUE",data.invoices.filter(i=>i.status==="Overdue").length,"Past due date")}${stat("PAID",data.invoices.filter(i=>i.status==="Paid").length,"Settled invoices")}</div>${table(["INVOICE","CUSTOMER","DUE DATE","AMOUNT","STATUS","ACTION"],due.map(i=>`<tr><td><b>${i.id}</b></td><td>${esc(i.customer)}</td><td>${i.due}</td><td>${money(i.amount)}</td><td><span class="status pending">${i.status}</span></td><td><button class="row-actions" data-remind="${i.id}">Prepare reminder ↗</button></td></tr>`).join(""),"You're all caught up.")}<p class="fine-print">Reminder actions open a pre-filled email. Automatic scheduled reminders can be connected in the backend stage.</p>`}
function settingsPage(){return `${head("Settings","Manage your workspace details.")}<section class="panel settings-card"><div class="panel-head"><h3>Business profile</h3></div><div class="settings-row"><b>Business name</b><span>${esc(data.business)}</span></div><div class="settings-row"><b>Workspace owner</b><span>${esc(data.owner)}</span></div><div class="settings-row"><b>Email address</b><span>${esc(data.email||"Not added")}</span></div><div class="settings-row"><b>Workspace data</b><span>Saved in this browser</span></div><p>This frontend workspace currently stores sample and entered records in this browser. Cloud accounts, secure sign-in, team permissions and shared access will be added when the backend is connected.</p><button class="btn btn-outline app-btn" id="resetData">Reset sample data</button></section>`}
function wirePage(){const search=$("#tableSearch");if(search)search.addEventListener("input",()=>{$$("tbody tr").forEach(r=>r.style.display=r.textContent.toLowerCase().includes(search.value.toLowerCase())?"":"none")});$$("[data-go]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.go)));$$("[data-action]").forEach(b=>b.addEventListener("click",()=>openRecord(b.dataset.action)));$$("[data-delete]").forEach(b=>b.addEventListener("click",()=>removeRecord(b.dataset.delete,b.dataset.id)));$$("[data-cycle-order]").forEach(b=>b.addEventListener("click",()=>cycleOrder(b.dataset.cycleOrder)));$$("[data-mark-paid]").forEach(b=>b.addEventListener("click",()=>markPaid(b.dataset.markPaid)));$$("[data-remind]").forEach(b=>b.addEventListener("click",()=>prepareReminder(b.dataset.remind)));if($("#resetData"))$("#resetData").onclick=()=>{if(confirm("Reset this browser workspace to the sample data?")){localStorage.removeItem(STORAGE);data=loadData();renderPage();toast("Sample data restored.")}}}
function openRecord(type){
 const configs={
  "add-product":{title:"Add a product",fields:[["name","Product name","text",true],["sku","SKU / product code","text",true],["qty","Quantity in stock","number",true],["price","Unit price (P)","number",true]]},
  "add-order":{title:"Record an order",fields:[["customer","Customer name","text",true],["total","Order total (P)","number",true],["status","Order status","select",true]]},
  "add-customer":{title:"Add a customer",fields:[["name","Customer name","text",true],["email","Email address","email",false],["phone","Phone number","text",false]]},
  "add-invoice":{title:"Create an invoice",fields:[["customer","Customer name","text",true],["amount","Amount (P)","number",true],["due","Due date","date",true]]}
 };
 const cfg=configs[type]; if(!cfg)return;
 const fields=cfg.fields.map(([n,label,t,req])=>{
  let control;
  if(t==="select") control='<select name="'+n+'"><option>Pending</option><option>Processing</option><option>Completed</option></select>';
  else control='<input name="'+n+'" type="'+t+'" '+(req?'required':'')+(t==="number"?' min="0" step="0.01"':'')+'>';
  return '<label class="field"><span>'+label+'</span>'+control+'</label>';
 }).join("");
 const body='<form id="recordForm" class="form-grid">'+fields+'<div class="field full-field"><button class="btn btn-gold app-btn" type="submit">Save record</button></div></form>';
 showRecordModal(cfg.title,body,(form)=>saveRecord(type,new FormData(form)));
}
function showRecordModal(title,body,callback){const modal=$("#modalBackdrop");$("#modalTitle").textContent=title;$("#modalIntro").textContent="Enter the details below.";$("#modalSwitch").innerHTML="";$(".modal .eyebrow").textContent="NEW RECORD";$(".local-note").textContent="Changes are saved in this browser for this frontend version.";$("#accountForm").outerHTML=`<div id="recordBody">${body}</div>`;modal.classList.remove("hidden");$("#recordForm").addEventListener("submit",e=>{e.preventDefault();callback(e.target);modal.classList.add("hidden");});}
function saveRecord(type,f){const v=Object.fromEntries(f.entries());if(type==="add-product")data.products.unshift({id:Date.now(),name:v.name,sku:v.sku,qty:+v.qty,price:+v.price});if(type==="add-order")data.orders.unshift({id:"ORD-"+(1000+data.orders.length+1),customer:v.customer,date:new Date().toISOString().slice(0,10),total:+v.total,status:v.status});if(type==="add-customer")data.customers.unshift({id:Date.now(),name:v.name,email:v.email,phone:v.phone,orders:0});if(type==="add-invoice")data.invoices.unshift({id:"INV-"+String(25+data.invoices.length).padStart(4,"0"),customer:v.customer,date:new Date().toISOString().slice(0,10),due:v.due,amount:+v.amount,status:"Awaiting payment"});save();renderPage();toast("Record saved.");}
function removeRecord(type,id){if(!confirm("Remove this record?"))return;if(type==="product")data.products=data.products.filter(x=>x.id!=id);if(type==="customer")data.customers=data.customers.filter(x=>x.id!=id);save();renderPage();toast("Record removed.");}
function cycleOrder(id){const o=data.orders.find(x=>x.id===id);const statuses=["Pending","Processing","Completed"];o.status=statuses[(statuses.indexOf(o.status)+1)%statuses.length];save();renderPage();toast("Order status updated.");}
function markPaid(id){const i=data.invoices.find(x=>x.id===id);i.status="Paid";save();renderPage();toast("Invoice marked as paid.");}
function prepareReminder(id){const i=data.invoices.find(x=>x.id===id);const subject=encodeURIComponent("Payment reminder — "+i.id);const body=encodeURIComponent(`Hello ${i.customer},\n\nThis is a friendly reminder that invoice ${i.id} for ${money(i.amount)} is currently outstanding. The due date is ${i.due}.\n\nPlease let us know if you have already made the payment.\n\nThank you,\n${data.business}`);location.href=`mailto:?subject=${subject}&body=${body}`;}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$$("[data-open-app]").forEach(()=>{});

/* --- Accessibility and polish --- */
const NOTE="Frontend preview: this sample workspace is stored in this browser only. Secure accounts and cloud syncing will be connected in the backend stage.";
const backdrop=$("#modalBackdrop");let lastFocus=null;
new MutationObserver(()=>{if(!backdrop.classList.contains("hidden")){lastFocus=document.activeElement;setTimeout(()=>$("input,select",backdrop)?.focus(),30)}else lastFocus?.focus?.()}).observe(backdrop,{attributes:true,attributeFilter:["class"]});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){backdrop.classList.add("hidden");$("#sidebar").classList.remove("open")}});
const menuBtn=$("#mobileMenu"),siteNav=$("#siteNav");
menuBtn.addEventListener("click",()=>menuBtn.setAttribute("aria-expanded",siteNav.classList.contains("open")));
siteNav.addEventListener("click",e=>{if(e.target.closest("a,button")){siteNav.classList.remove("open");menuBtn.setAttribute("aria-expanded","false")}});
