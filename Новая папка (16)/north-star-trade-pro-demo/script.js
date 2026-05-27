const $=(q,r=document)=>r.querySelector(q);
const $$=(q,r=document)=>[...r.querySelectorAll(q)];
const KEYS={users:'nst_pro_users_v1',current:'nst_pro_current_v1',requests:'nst_pro_requests_v1',favorites:'nst_pro_favorites_v1'};
const statuses=['новая','в обработке','проверяем наличие','согласование цены','ожидает оплаты','выкуплен','в доставке','готов к выдаче','завершён','отменён'];
let currentCategory='iphone';
let visibleCount=12;

function get(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
function set(k,v){localStorage.setItem(k,JSON.stringify(v))}
function uid(){return Math.random().toString(36).slice(2,9)}
function h(v){return String(v??'').replace(/[&<>"]/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]))}
function rub(n){return new Intl.NumberFormat('ru-RU').format(Math.round(Number(n)||0))+' ₽'}
function code(){return 'NST-'+Math.floor(10000+Math.random()*89999)}
function users(){return get(KEYS.users,[])}
function saveUsers(v){set(KEYS.users,v)}
function requests(){return get(KEYS.requests,[])}
function saveRequests(v){set(KEYS.requests,v)}
function favs(){return get(KEYS.favorites,{})}
function saveFavs(v){set(KEYS.favorites,v)}
function currentUser(){let id=localStorage.getItem(KEYS.current);return users().find(u=>u.id===id)||null}
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),3200)}
function openModal(id){$('#'+id+'Modal').classList.add('show')}
function closeModals(){$$('.modal').forEach(m=>m.classList.remove('show'))}

const FAQ=[
 ['Можно ли заказать товар, которого нет в каталоге?','Да. Отправьте ссылку, фото или описание — менеджер проверит возможность выкупа.'],
 ['Финальная цена такая же, как на сайте?','На сайте указан ориентир “от”. Финальная цена зависит от страны, курса, доставки и наличия.'],
 ['Почему цена “от”?','Потому что цена может меняться из-за курса, комплектации, магазина, цвета, размера и доставки.'],
 ['Сколько занимает доставка?','Обычно от 7 до 35 дней в зависимости от маршрута и товара.'],
 ['Можно ли проверить статус заявки?','Да. Введите номер заявки и контакт в блоке проверки статуса.'],
 ['Нужно ли оплачивать сразу?','Нет. Сначала менеджер проверяет товар и согласует условия.'],
 ['Что если товара нет в наличии?','Менеджер предложит альтернативу или отменит заявку без выкупа.'],
 ['Что вы не возите?','Запрещённые товары, подделки, оружие, вещества и товары без легальной перевозки.']
];

function init(){
 if(!localStorage.getItem(KEYS.users)){
  set(KEYS.users,[
   {id:'user-demo',role:'user',name:'Демо клиент',email:'user@northstar.ru',password:'123456',phone:'@client',city:'Москва',created_at:new Date().toLocaleString('ru-RU'),last_active:new Date().toLocaleString('ru-RU')},
   {id:'admin-demo',role:'admin',name:'Админ NST',email:'admin@northstar.ru',password:'admin123',phone:'@admin',city:'Москва',created_at:new Date().toLocaleString('ru-RU'),last_active:new Date().toLocaleString('ru-RU')}
  ]);
 }
 if(!localStorage.getItem(KEYS.requests)){
  set(KEYS.requests,[{code:'NST-54829',type:'catalog',product:'iPhone 16 Pro Max 256GB',route:'Дубай → Россия',publicPrice:'от 95 000–130 000 ₽',publicPriceNum:110000,minPrice:82000,wait:12,name:'Демо клиент',phone:'@client',email:'user@northstar.ru',city:'Москва',status:'проверяем наличие',comment:'Нужен натуральный титан',source:'demo',created_at:new Date().toLocaleString('ru-RU'),manager_comment:'Проверяем наличие и актуальную цену.',internal_comment:'VIP lead, предложить альтернативу при отсутствии цвета.',payment_status:'не оплачено',delivery_status:'не начата',assigned_manager:'Егор',priority:'VIP',userId:'user-demo'}]);
 }
 if(!localStorage.getItem(KEYS.favorites)) set(KEYS.favorites,{});
}

function renderAuth(){
 const u=currentUser();
 const box=$('#authBox');
 if(!u){
  box.innerHTML='<button class="btn ghost" data-open="login">Войти</button><button class="btn primary" data-open="register">Регистрация</button>';
 }else{
  box.innerHTML=`${u.role==='admin'?'<button class="btn primary" id="adminBtn">Админ-панель</button>':''}<button class="btn ghost" id="cabinetBtn">${h(u.name)}</button><button class="btn ghost" id="logoutBtn">Выйти</button>`;
  $('#cabinetBtn').onclick=()=>document.querySelector('#account').scrollIntoView({behavior:'smooth'});
  $('#logoutBtn').onclick=()=>{localStorage.removeItem(KEYS.current);showPublic();renderAll();toast('Вы вышли')};
  if($('#adminBtn')) $('#adminBtn').onclick=showAdmin;
 }
 bindOpen();
}
function bindOpen(){
 $$('[data-open]').forEach(b=>b.onclick=()=>openModal(b.dataset.open.trim()));
 $$('[data-scroll]').forEach(b=>b.onclick=()=>$(b.dataset.scroll).scrollIntoView({behavior:'smooth'}));
}
function renderStatic(){
 $('#faqGrid').innerHTML=FAQ.map(f=>`<div class="faqItem"><b>${h(f[0])}</b><span>${h(f[1])}</span></div>`).join('');
 $('#heroProducts').textContent=String(NST_PRODUCTS.length);
}
function renderCatalogControls(){
 $('#categoryTabs').innerHTML=NST_CATEGORIES.map(c=>`<button class="catTab ${c[0]===currentCategory?'active':''}" onclick="setCategory('${c[0]}')">${c[2]} ${h(c[1])}</button>`).join('');
 $('#routeFilter').innerHTML='<option value="all">Все маршруты</option>'+NST_ROUTES.map(r=>`<option value="${r[0]}">${h(r[1])}</option>`).join('');
}
function filteredPublic(){
 const q=$('#publicSearch').value.trim().toLowerCase();
 const route=$('#routeFilter').value;
 const budget=$('#budgetFilter').value;
 const wait=$('#waitFilter').value;
 const sort=$('#sortFilter').value;
 let arr=NST_PRODUCTS.filter(p=>p.visible&&p.categoryKey===currentCategory);
 if(q)arr=arr.filter(p=>(p.title+' '+p.description+' '+p.category+' '+p.badges.join(' ')).toLowerCase().includes(q));
 if(route!=='all')arr=arr.filter(p=>p.routeKey===route);
 if(budget!=='all')arr=arr.filter(p=>p.publicMin<=Number(budget));
 if(wait!=='all')arr=arr.filter(p=>p.wait<=Number(wait));
 arr.sort((a,b)=>{if(sort==='cheap')return a.publicMin-b.publicMin;if(sort==='expensive')return b.publicMin-a.publicMin;if(sort==='fast')return a.wait-b.wait;return (b.popular?1:0)-(a.popular?1:0)||a.publicMin-b.publicMin});
 return arr;
}
function isFav(id){const u=currentUser();if(!u)return false;const all=favs();return (all[u.id]||[]).includes(id)}
function publicProduct(p){
 return `<article class="productCard"><img class="productImg" src="${h(p.img)}" alt="${h(p.title)}" loading="lazy"><div class="productBody"><div class="badgeRow">${p.badges.map(b=>`<span class="badge">${h(b)}</span>`).join('')}</div><h3>${h(p.title)}</h3><p>${h(p.description)}</p><div class="productMeta"><span class="badge">${h(p.category)}</span><span class="badge">${h(p.route)}</span><span class="badge">${p.wait} дн.</span></div><div class="pubPrice">${h(p.publicPrice)}</div><p>Финальная цена зависит от страны, курса, доставки и наличия.</p><div class="itemActions"><button class="btn primary" onclick="openOrder(${p.id})">Заказать товар</button><button class="btn ghost" onclick="openOrder(${p.id}, true)">Уточнить цену</button><button class="mini ${isFav(p.id)?'ok':''}" onclick="toggleFavorite(${p.id})">${isFav(p.id)?'★ В избранном':'☆ В избранное'}</button></div></div></article>`;
}
function renderCatalog(){
 const arr=filteredPublic();
 $('#catalogMeta').textContent=`Категория: ${NST_CATEGORIES.find(c=>c[0]===currentCategory)[1]} · найдено ${arr.length} товаров · показано ${Math.min(visibleCount,arr.length)}`;
 $('#publicCatalog').innerHTML=arr.slice(0,visibleCount).map(publicProduct).join('')||'<div class="item"><b>Ничего не найдено</b><span>Попробуйте другой фильтр или отправьте заявку по ссылке.</span></div>';
 $('#showMoreBtn').style.display=arr.length>visibleCount?'inline-flex':'none';
}
window.setCategory=(key)=>{currentCategory=key;visibleCount=12;renderCatalogControls();renderCatalog()}
window.toggleFavorite=(id)=>{const u=currentUser();if(!u){toast('Войдите или зарегистрируйтесь, чтобы сохранять избранное');openModal('login');return}const all=favs();all[u.id]=all[u.id]||[];if(all[u.id].includes(id))all[u.id]=all[u.id].filter(x=>x!==id);else all[u.id].push(id);saveFavs(all);renderAll()}
function openOrder(id,clarify=false){const p=NST_PRODUCTS.find(x=>x.id===id);$('#orderProduct').value=p.title;$('#orderRoute').value=p.route;$('#orderPublicPrice').value=clarify?'цена уточняется после проверки':p.publicPrice;$('#orderProduct').dataset.productId=id;const u=currentUser();if(u){$('#orderName').value=u.name||'';$('#orderPhone').value=u.phone||'';$('#orderEmail').value=u.email||'';$('#orderCity').value=u.city||''}openModal('order')}
window.openOrder=openOrder;

function makeRequest(data){
 const u=currentUser();
 const productId=Number(data.productId||0);
 const p=NST_PRODUCTS.find(x=>x.id===productId);
 const publicNum=p?p.publicMin:(Number(data.budget)||0);
 const item={code:code(),type:data.type||'catalog',product:data.product||'',route:data.route||'по согласованию',publicPrice:data.publicPrice||'цена уточняется',publicPriceNum:publicNum,minPrice:p?p.internalMin:0,wait:Number(data.wait)||14,name:data.name||'Клиент',phone:data.phone||'',email:data.email||'',city:data.city||'',status:'новая',comment:data.comment||'',source:data.source||'public_catalog',created_at:new Date().toLocaleString('ru-RU'),manager_comment:'',internal_comment:'',payment_status:'не оплачено',delivery_status:'не начата',assigned_manager:'Егор',priority:data.priority||'обычная',userId:u?u.id:'guest'};
 const arr=requests();arr.unshift(item);saveRequests(arr);renderAll();showAccepted(item);
}
function showAccepted(r){closeModals();toast('Заявка принята: '+r.code);$('#statusCode').value=r.code;$('#statusContact').value=r.phone||r.email;$('#statusResult').innerHTML=`<div class="statusCard"><h3>Заявка принята</h3><p class="muted">Номер: <b>${h(r.code)}</b>. Менеджер свяжется с вами. Статус можно проверить по номеру и контакту.</p></div>`;document.querySelector('#status').scrollIntoView({behavior:'smooth'})}
function renderAccount(){
 const u=currentUser();$('#accountName').textContent=u?u.name:'Гость';$('#accountMeta').textContent=u?`${u.email} · ${u.phone||'контакт не указан'} · ${u.city||'город не указан'}`:'Войдите, чтобы видеть заявки, избранное и историю.';$('#roleStat').textContent=u?u.role:'guest';
 let mine=[], favoriteIds=[];if(u){mine=requests().filter(r=>r.userId===u.id||r.email===u.email||(u.phone&&r.phone===u.phone));favoriteIds=(favs()[u.id]||[])}
 $('#myCount').textContent=mine.length;$('#activeCount').textContent=mine.filter(r=>!['завершён','отменён'].includes(r.status)).length;$('#favCount').textContent=favoriteIds.length;
 $('#myRequests').innerHTML=mine.map(r=>`<div class="item"><b>${h(r.code)} · ${h(r.product)}</b><span>Маршрут: ${h(r.route)} · цена: ${h(r.publicPrice)} · срок: ${h(r.wait)} дн.<br>Статус: ${h(r.status)} · оплата: ${h(r.payment_status)} · доставка: ${h(r.delivery_status)}<br>Комментарий менеджера: ${h(r.manager_comment||'пока нет')}</span></div>`).join('')||'<div class="item"><b>Нет заявок</b><span>Выберите товар или отправьте ссылку.</span></div>';
 $('#favoriteList').innerHTML=favoriteIds.map(id=>NST_PRODUCTS.find(p=>p.id===id)).filter(Boolean).map(p=>`<div class="item"><b>${h(p.title)}</b><span>${h(p.category)} · ${h(p.publicPrice)} · ${h(p.route)}</span><div class="itemActions"><button class="mini ok" onclick="openOrder(${p.id})">Заказать</button><button class="mini bad" onclick="toggleFavorite(${p.id})">Удалить</button></div></div>`).join('')||'<div class="item"><b>Пусто</b><span>Добавьте товары из каталога.</span></div>';
}
function checkStatus(){const c=$('#statusCode').value.trim().toUpperCase();const contact=$('#statusContact').value.trim().toLowerCase();const r=requests().find(x=>x.code.toUpperCase()===c&&(!contact||String(x.phone).toLowerCase().includes(contact)||String(x.email).toLowerCase().includes(contact)));if(!r){$('#statusResult').innerHTML='<div class="statusCard"><h3>Заявка не найдена</h3><p class="muted">Проверьте номер заявки и контакт.</p></div>';return}const active=statuses.indexOf(r.status);$('#statusResult').innerHTML=`<div class="statusCard"><h3>${h(r.code)} · ${h(r.product)}</h3><p class="muted">Маршрут: ${h(r.route)} · цена: ${h(r.publicPrice)} · срок: ${h(r.wait)} дн.</p><p class="muted">Статус: <b>${h(r.status)}</b> · оплата: ${h(r.payment_status)} · доставка: ${h(r.delivery_status)}</p><p class="muted">Комментарий менеджера: ${h(r.manager_comment||'пока нет')}</p><div class="timeline">${statuses.map((s,i)=>`<span class="tstep ${i<=active?'active':''}">${h(s)}</span>`).join('')}</div></div>`}

function renderAdminStats(){const req=requests();const sum=req.reduce((s,r)=>s+(Number(r.publicPriceNum)||0),0);const paid=req.filter(r=>r.payment_status==='оплачено').reduce((s,r)=>s+(Number(r.publicPriceNum)||0),0);const margin=req.reduce((s,r)=>s+Math.max(0,(Number(r.publicPriceNum)||0)-(Number(r.minPrice)||0)),0);const avg=req.length?Math.round(sum/req.length):0;const stats=[['Товаров',NST_PRODUCTS.length],['Пользователей',users().length],['Заявок',req.length],['Новые',req.filter(r=>r.status==='новая').length],['В обработке',req.filter(r=>r.status==='в обработке').length],['Ожидают оплаты',req.filter(r=>r.status==='ожидает оплаты').length],['Оплачено',rub(paid)],['Сумма заявок',rub(sum)],['Потенц. прибыль',rub(margin)],['Средний чек',rub(avg)]];$('#adminStats').innerHTML=stats.map(s=>`<div><span>${s[0]}</span><b>${s[1]}</b></div>`).join('');$('#financeStats').innerHTML=stats.slice(6).map(s=>`<div><span>${s[0]}</span><b>${s[1]}</b></div>`).join('')}
function renderAdminUsers(){const req=requests();const fav=favs();$('#adminUsers').innerHTML=users().map(u=>`<div class="item"><b>${h(u.name)} · ${h(u.role)}</b><span>${h(u.email)} · ${h(u.phone||'')} · ${h(u.city||'')}<br>заявок: ${req.filter(r=>r.userId===u.id||r.email===u.email).length} · избранное: ${(fav[u.id]||[]).length}<br>created_at: ${h(u.created_at||'')} · last_active: ${h(u.last_active||'')}</span></div>`).join('')}
function adminProductCard(p){return `<article class="productCard adminProduct"><img class="productImg" src="${h(p.img)}" alt="${h(p.title)}" loading="lazy"><div class="productBody"><div class="badgeRow">${p.badges.map(b=>`<span class="badge">${h(b)}</span>`).join('')}<span class="badge">${p.visible?'публичный':'скрыт'}</span><span class="badge">риск: ${h(p.riskLevel)}</span></div><h3>${h(p.title)}</h3><p>${h(p.category)} · ${h(p.route)} · ${p.wait} дн.<br>Источник: ${h(p.source)} · ${h(p.supplierNote)}</p><div class="priceGrid"><div><small>Публично</small><b>${h(p.publicPrice)}</b></div><div><small>minPrice</small><b>${rub(p.internalMin)}</b></div><div><small>Закупка</small><b>${rub(p.purchasePrice)}</b></div><div><small>Маржа</small><b>${rub(p.margin)}</b></div></div><p>${h(p.adminComment)}</p><div class="itemActions"><button class="mini ok" onclick="adminCreateRequest(${p.id})">Создать заявку</button><button class="mini" onclick="adminEditPrice(${p.id})">Цена</button><button class="mini" onclick="togglePopular(${p.id})">${p.popular?'Убрать хит':'В хит'}</button><button class="mini bad" onclick="toggleVisible(${p.id})">${p.visible?'Скрыть':'Показать'}</button></div></div></article>`}
function filteredAdminProducts(){const q=$('#adminSearch').value.trim().toLowerCase();const cat=$('#adminCategory').value,route=$('#adminRoute').value,sort=$('#adminSort').value;let arr=NST_PRODUCTS.filter(p=>(!q||(p.title+' '+p.category+' '+p.source+' '+p.adminComment).toLowerCase().includes(q))&&(cat==='all'||p.categoryKey===cat)&&(route==='all'||p.routeKey===route));arr.sort((a,b)=>{if(sort==='margin')return b.margin-a.margin;if(sort==='cheap')return a.publicMin-b.publicMin;if(sort==='expensive')return b.publicMin-a.publicMin;return (b.popular?1:0)-(a.popular?1:0)||b.margin-a.margin});return arr.slice(0,180)}
function renderAdminCatalog(){$('#adminCatalog').innerHTML=filteredAdminProducts().map(adminProductCard).join('')}
window.toggleVisible=id=>{let p=NST_PRODUCTS.find(x=>x.id===id);p.visible=!p.visible;renderAdminCatalog();renderCatalog();toast('Видимость изменена в demo')}
window.togglePopular=id=>{let p=NST_PRODUCTS.find(x=>x.id===id);p.popular=!p.popular;if(!p.badges.includes('популярно'))p.badges.unshift('популярно');else p.badges=p.badges.filter(b=>b!=='популярно');renderAdminCatalog();renderCatalog()}
window.adminEditPrice=id=>{let p=NST_PRODUCTS.find(x=>x.id===id);let v=prompt('Публичная цена',p.publicPrice);if(v){p.publicPrice=v;renderAdminCatalog();renderCatalog()}}
window.adminCreateRequest=id=>{let p=NST_PRODUCTS.find(x=>x.id===id);let name=prompt('Имя клиента','Клиент');let phone=prompt('Телефон / Telegram','@client');if(!phone)return;makeRequest({type:'catalog',product:p.title,route:p.route,publicPrice:p.publicPrice,productId:p.id,name,phone,wait:p.wait,source:'admin_catalog'});showAdminTab('requests')}

function reqItem(r){return `<div class="item"><b>${h(r.code)} · ${h(r.product)}</b><span>type: ${h(r.type)} · priority: ${h(r.priority)} · assigned: ${h(r.assigned_manager)}<br>route: ${h(r.route)} · publicPrice: ${h(r.publicPrice)} · minPrice: ${r.minPrice?rub(r.minPrice):'—'} · wait: ${h(r.wait)}<br>name: ${h(r.name)} · phone: ${h(r.phone)} · email: ${h(r.email)} · city: ${h(r.city)}<br>status: ${h(r.status)} · payment: ${h(r.payment_status)} · delivery: ${h(r.delivery_status)}<br>source: ${h(r.source)} · created_at: ${h(r.created_at)}<br>comment: ${h(r.comment)}<br>manager_comment: ${h(r.manager_comment||'')}<br>internal_comment: ${h(r.internal_comment||'')}</span><div class="itemActions">${statuses.map(s=>`<button class="mini" onclick="setStatus('${r.code}','${s}')">${s}</button>`).join('')}<button class="mini ok" onclick="setPayment('${r.code}')">Оплачено</button><button class="mini" onclick="setDelivery('${r.code}')">Доставка</button><button class="mini" onclick="setManagerComment('${r.code}')">Коммент</button><button class="mini" onclick="setInternalComment('${r.code}')">Внутр.</button><button class="mini" onclick="setPriority('${r.code}')">Приоритет</button><button class="mini" onclick="setRequestPrice('${r.code}')">Цена</button></div></div>`}
function renderAdminRequests(){const status=$('#requestStatusFilter').value;let arr=requests();if(status!=='all')arr=arr.filter(r=>r.status===status);$('#adminRequests').innerHTML=arr.map(reqItem).join('')||'<div class="item"><b>Заявок нет</b></div>';$('#adminLatest').innerHTML=requests().slice(0,8).map(reqItem).join('')||'<div class="item"><b>Заявок нет</b></div>'}
window.setStatus=(code,status)=>{let arr=requests();let r=arr.find(x=>x.code===code);if(r)r.status=status;saveRequests(arr);renderAdmin();renderAccount()}
window.setPayment=code=>{let arr=requests();let r=arr.find(x=>x.code===code);if(r)r.payment_status='оплачено';saveRequests(arr);renderAdmin();renderAccount()}
window.setDelivery=code=>{let arr=requests();let r=arr.find(x=>x.code===code);if(r)r.delivery_status=prompt('Статус доставки',r.delivery_status)||r.delivery_status;saveRequests(arr);renderAdmin();renderAccount()}
window.setManagerComment=code=>{let arr=requests();let r=arr.find(x=>x.code===code);if(r)r.manager_comment=prompt('Комментарий менеджера',r.manager_comment)||r.manager_comment;saveRequests(arr);renderAdmin();renderAccount()}
window.setInternalComment=code=>{let arr=requests();let r=arr.find(x=>x.code===code);if(r)r.internal_comment=prompt('Внутренний комментарий',r.internal_comment)||r.internal_comment;saveRequests(arr);renderAdmin()}
window.setPriority=code=>{let arr=requests();let r=arr.find(x=>x.code===code);if(r)r.priority=prompt('Приоритет: обычная / срочная / VIP / дорогая',r.priority)||r.priority;saveRequests(arr);renderAdmin()}
window.setRequestPrice=code=>{let arr=requests();let r=arr.find(x=>x.code===code);if(r){r.publicPrice=prompt('Согласованная цена',r.publicPrice)||r.publicPrice;r.publicPriceNum=parseInt(String(r.publicPrice).replace(/\D/g,''))||r.publicPriceNum}saveRequests(arr);renderAdmin();renderAccount()}
function countBy(arr,fn){const m={};arr.forEach(x=>{let k=fn(x)||'—';m[k]=(m[k]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])}
function renderFinance(){const req=requests();$('#categoryStats').innerHTML=countBy(req,r=>{const p=NST_PRODUCTS.find(x=>x.title===r.product);return p?p.category:r.type}).map(x=>`<div class="item"><b>${h(x[0])}</b><span>${x[1]} заявок</span></div>`).join('');$('#routeStats').innerHTML=countBy(req,r=>r.route).map(x=>`<div class="item"><b>${h(x[0])}</b><span>${x[1]} заявок</span></div>`).join('');$('#marginStats').innerHTML=[...NST_PRODUCTS].sort((a,b)=>b.margin-a.margin).slice(0,10).map(p=>`<div class="item"><b>${h(p.title)}</b><span>${h(p.category)} · маржа от min: ${rub(p.margin)} · ${h(p.publicPrice)}</span></div>`).join('');$('#popularStats').innerHTML=NST_PRODUCTS.filter(p=>p.popular).slice(0,10).map(p=>`<div class="item"><b>${h(p.title)}</b><span>${h(p.category)} · ${h(p.route)} · ${h(p.publicPrice)}</span></div>`).join('')}
function renderStatuses(){$('#statusGrid').innerHTML=statuses.map(s=>`<div><b>${h(s)}</b><span>${requests().filter(r=>r.status===s).length} заявок</span></div>`).join('')}
function renderAdmin(){renderAdminStats();renderAdminUsers();renderAdminCatalog();renderAdminRequests();renderStatuses();renderFinance()}
function showAdmin(){const u=currentUser();if(!u||u.role!=='admin'){toast('Админ-панель доступна только admin-аккаунту');return}$('#publicApp').classList.add('hidden');$('#adminApp').classList.remove('hidden');renderAdmin();window.scrollTo({top:0,behavior:'smooth'})}
function showPublic(){$('#publicApp').classList.remove('hidden');$('#adminApp').classList.add('hidden');window.scrollTo({top:0,behavior:'smooth'})}
function showAdminTab(tab){$$('.adminTab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));$$('.adminView').forEach(v=>v.classList.remove('active'));$('#admin-'+tab).classList.add('active');renderAdmin()}
function exportCSV(){const fields=['code','type','product','route','publicPrice','minPrice','wait','name','phone','email','city','status','comment','source','created_at','manager_comment','internal_comment','payment_status','delivery_status','assigned_manager','priority'];const csv=[fields,...requests().map(r=>fields.map(f=>r[f]??''))].map(row=>row.map(v=>`"${String(v).replaceAll('"','""')}"`).join(',')).join('\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='north_star_pro_requests.csv';a.click()}
function renderAll(){renderAuth();renderCatalogControls();renderCatalog();renderAccount();if(!$('#adminApp').classList.contains('hidden'))renderAdmin()}

document.addEventListener('DOMContentLoaded',()=>{
 init();renderStatic();
 $('#linkRoute').innerHTML=NST_ROUTES.map(r=>`<option>${r[1]}</option>`).join('');
 $('#adminCategory').innerHTML='<option value="all">Все категории</option>'+NST_CATEGORIES.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join('');
 $('#adminRoute').innerHTML='<option value="all">Все маршруты</option>'+NST_ROUTES.map(r=>`<option value="${r[0]}">${r[1]}</option>`).join('');
 $('#requestStatusFilter').innerHTML='<option value="all">Все статусы</option>'+statuses.map(s=>`<option value="${s}">${s}</option>`).join('');
 renderAll();
 $('#burger').onclick=()=>$('#nav').classList.toggle('show');
 $$('[data-open]').forEach(b=>b.onclick=()=>openModal(b.dataset.open.trim()));
 $$('[data-scroll]').forEach(b=>b.onclick=()=>$(b.dataset.scroll).scrollIntoView({behavior:'smooth'}));
 $$('[data-close]').forEach(b=>b.onclick=closeModals);
 $$('.modal').forEach(m=>m.onclick=e=>{if(e.target===m)closeModals()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModals()});
 ['publicSearch','routeFilter','budgetFilter','waitFilter','sortFilter'].forEach(id=>$('#'+id).oninput=()=>{visibleCount=12;renderCatalog()});
 $('#showMoreBtn').onclick=()=>{visibleCount+=12;renderCatalog()};
 $('#loginBtn').onclick=()=>{const email=$('#loginEmail').value.trim(),pass=$('#loginPassword').value.trim();const arr=users();const u=arr.find(x=>x.email===email&&x.password===pass);if(!u)return toast('Неверный email или пароль');u.last_active=new Date().toLocaleString('ru-RU');saveUsers(arr);localStorage.setItem(KEYS.current,u.id);closeModals();renderAll();u.role==='admin'?showAdmin():document.querySelector('#account').scrollIntoView({behavior:'smooth'});toast('Вход выполнен')};
 $('#registerBtn').onclick=()=>{const name=$('#regName').value.trim(),email=$('#regEmail').value.trim(),pass=$('#regPassword').value.trim();if(!name||!email||!pass)return toast('Заполните имя, email и пароль');const arr=users();if(arr.some(u=>u.email===email))return toast('Такой email уже есть');const u={id:uid(),role:'user',name,email,password:pass,phone:$('#regPhone').value.trim(),city:$('#regCity').value.trim(),created_at:new Date().toLocaleString('ru-RU'),last_active:new Date().toLocaleString('ru-RU')};arr.push(u);saveUsers(arr);localStorage.setItem(KEYS.current,u.id);closeModals();renderAll();document.querySelector('#account').scrollIntoView({behavior:'smooth'})};
 $('#sendOrderBtn').onclick=()=>{const product=$('#orderProduct').value.trim(),phone=$('#orderPhone').value.trim();if(!product||!phone)return toast('Укажите товар и контакт');makeRequest({type:'catalog',product,route:$('#orderRoute').value.trim(),publicPrice:$('#orderPublicPrice').value.trim()||'цена уточняется',productId:$('#orderProduct').dataset.productId,name:$('#orderName').value.trim(),phone,email:$('#orderEmail').value.trim(),city:$('#orderCity').value.trim(),wait:$('#orderWait').value,comment:$('#orderComment').value,source:'public_catalog'})};
 $('#sendLinkBtn').onclick=()=>{const text=$('#linkText').value.trim(),phone=$('#linkPhone').value.trim();if(!text||!phone)return toast('Укажите описание и контакт');makeRequest({type:'link',product:text,route:$('#linkRoute').value,publicPrice:'цена уточняется',budget:$('#linkBudget').value,name:'Клиент',phone,comment:$('#linkComment').value,source:'link_order'})};
 $('#sendSelectionBtn').onclick=()=>{const need=$('#selectionNeed').value.trim(),phone=$('#selectionPhone').value.trim();if(!need||!phone)return toast('Укажите задачу и контакт');makeRequest({type:'selection',product:'Подбор: '+need,route:'по согласованию',publicPrice:'цена уточняется',budget:$('#selectionBudget').value,wait:$('#selectionWait').value,name:'Клиент',phone,comment:'Для кого: '+$('#selectionFor').value,source:'selection_form'})};
 $('#sendUrgentBtn').onclick=()=>{const need=$('#urgentNeed').value.trim(),phone=$('#urgentPhone').value.trim();if(!need||!phone)return toast('Укажите товар и контакт');makeRequest({type:'urgent',product:need,route:'срочно / по согласованию',publicPrice:'цена уточняется',budget:$('#urgentBudget').value,wait:1,name:'Клиент',phone,comment:'До даты: '+$('#urgentDate').value+'. '+$('#urgentComment').value,source:'urgent_form',priority:'срочная'})};
 $('#checkStatusBtn').onclick=checkStatus;$('#backPublic').onclick=showPublic;
 $$('.adminTab').forEach(b=>b.onclick=()=>showAdminTab(b.dataset.tab));
 ['adminSearch','adminCategory','adminRoute','adminSort'].forEach(id=>$('#'+id).oninput=renderAdminCatalog);
 $('#requestStatusFilter').oninput=renderAdminRequests;$('#exportCsvBtn').onclick=exportCSV;
 $('#clearRequestsBtn').onclick=()=>{if(confirm('Очистить все заявки?')){saveRequests([]);renderAll();renderAdmin()}};
 $('#retryBtn').onclick=()=>toast('Demo-mode: реальные повторы отправки появятся после подключения backend.');
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')}),{threshold:.12});
 $$('.reveal').forEach(e=>io.observe(e));
});
