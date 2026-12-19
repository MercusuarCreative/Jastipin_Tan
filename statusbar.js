(function(){
  const SUPABASE_URL='https://lsvxjmndfvnnwnkwbvxh.supabase.co';
  const SUPABASE_KEY='sb_publishable_6owl1V9bFlggci78fo2r-A_msQZaDML';
  const DEFAULT_LOGO='/logo-jastipin-tan.png';
  const THEME_KEY='jastipin_theme_v1';
  const SESSION_KEY='jastipin_anggota_session_v1';
  const SAVED_LOGIN_KEY='jastipin_saved_login_v1';

  window.setFavicon=function(url){
    const raw=url||DEFAULT_LOGO;
    const sep=raw.includes('?')?'&':'?';
    const iconUrl=raw+sep+'v=20261219';
    document.querySelectorAll('link[rel="icon"],link[rel="shortcut icon"],link[rel="apple-touch-icon"]').forEach(el=>el.remove());
    const l=document.createElement('link');
    l.rel='icon';l.type='image/png';l.sizes='64x64';l.href=iconUrl;
    document.head.appendChild(l);
  };
  window.setFavicon(DEFAULT_LOGO);

  const style=document.createElement('style');
  style.textContent=`
    :root{
      --bg:#FDF5F3;
      --surface:#FFFFFF;
      --text:#4A322B;
      --muted:#8C6D65;
      --border:rgba(74,50,43,.10);
      --brand:#E87A90;
      --brand-2:#D6637B;
      --accent:#7C5CFA;
      --danger:#dc2626;
      --ok:#15803d;
    }
    html[data-theme="dark"]{
      --bg:#181211;
      --surface:#241B19;
      --text:#F8ECE8;
      --muted:#C3A8A1;
      --border:rgba(248,236,232,.14);
    }
    *{box-sizing:border-box;margin:0;padding:0}
    body{
      font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;
      background:radial-gradient(circle at 12% 0%,rgba(232,122,144,.16) 0%,var(--bg) 52%);
      color:var(--text);
      line-height:1.55;
      min-height:100vh;
    }
    a{color:inherit;text-decoration:none}
    button,input,select,textarea{font-family:inherit;font-size:.925rem}
    .hidden{display:none!important}

    /* Top bar: di HP rata/full-frame tanpa pill mengambang; di desktop pill full-frame */
    .jt-statusbar{position:sticky;top:0;z-index:40;width:100%;padding:0}
    .jt-statusbar-inner{
      width:100%;height:56px;padding:0 14px;
      background:var(--surface);border-bottom:1px solid var(--border);
      display:flex;align-items:center;justify-content:space-between;gap:10px;
    }
    @media(min-width:1024px){
      .jt-statusbar{top:14px;padding:0 24px}
      .jt-statusbar-inner{
        max-width:1180px;margin:0 auto;height:62px;padding:0 14px 0 18px;
        border-radius:999px;border:1px solid var(--border);
        box-shadow:0 12px 32px rgba(74,50,43,.08);
      }
    }
    .brand-pill{display:inline-flex;align-items:center;gap:10px;font-weight:700;color:var(--text);font-size:.95rem}
    .brand-logo{height:32px;width:auto;max-width:120px;border-radius:6px;object-fit:contain;flex-shrink:0}
    .jt-nav-links{display:none;align-items:center;gap:6px}
    @media(min-width:1024px){.jt-nav-links{display:flex}}
    .jt-nav-link{padding:7px 14px;border-radius:999px;font-size:.86rem;font-weight:600;color:var(--muted)}
    .jt-nav-link.active,.jt-nav-link:hover{background:var(--text);color:var(--bg)}

    .icon-btn{
      position:relative;display:inline-flex;align-items:center;justify-content:center;
      width:36px;height:36px;border-radius:999px;border:1px solid var(--border);
      background:var(--surface);color:var(--text);cursor:pointer;
    }
    .icon-btn:hover{border-color:var(--brand);color:var(--brand)}
    .icon-badge{
      position:absolute;top:-3px;right:-3px;min-width:16px;height:16px;padding:0 4px;
      border-radius:999px;background:var(--brand);color:#fff;font-size:.63rem;font-weight:700;
      display:inline-flex;align-items:center;justify-content:center;
    }
    .portal-btn{
      display:inline-flex;align-items:center;gap:7px;padding:8px 14px;border-radius:999px;
      background:var(--text);color:var(--bg);border:1.5px solid var(--brand);
      font-size:.84rem;font-weight:600;cursor:pointer;max-width:170px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
    }
    .portal-btn:hover{background:var(--brand);color:#fff}
    .btn{
      display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:7px 12px;
      border-radius:999px;border:1px solid var(--border);background:var(--surface);color:var(--text);
      font-size:.8rem;font-weight:600;cursor:pointer;
    }

    /* Floating Bottom Tab Bar (khusus HP / standalone) */
    .jt-bottom-nav{
      position:fixed;left:14px;right:14px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:45;
      max-width:460px;margin:0 auto;
      display:grid;grid-template-columns:repeat(3,1fr);gap:4px;
      background:var(--surface);border:1px solid var(--border);border-radius:999px;
      box-shadow:0 14px 36px rgba(74,50,43,.16);padding:6px 10px;
    }
    .jt-bottom-nav.has-admin{grid-template-columns:repeat(4,1fr)}
    .jt-bottom-nav.admin-tabs{grid-template-columns:repeat(4,1fr)}
    @media(min-width:1024px){.jt-bottom-nav{display:none}}
    .jt-tab-btn{
      display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;
      padding:6px 4px;border-radius:999px;border:none;background:none;
      color:var(--muted);font-size:.66rem;font-weight:600;cursor:pointer;
    }
    .jt-tab-btn.active,.jt-tab-btn:hover{color:var(--text);background:rgba(232,122,144,.16)}
    .has-bottom-nav main,.has-bottom-nav .admin-shell{padding-bottom:96px}

    /* Drawer akun di apps */
    .account-sheet{
      position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.45);
      display:flex;align-items:flex-end;justify-content:center;padding:12px;
    }
    .account-box{
      width:100%;max-width:440px;background:var(--surface);color:var(--text);
      border:1px solid var(--border);border-radius:22px;padding:18px;
      box-shadow:0 20px 50px rgba(0,0,0,.25);
    }
    .account-item{
      width:100%;display:flex;align-items:center;justify-content:space-between;
      padding:11px 12px;border-radius:12px;border:1px solid var(--border);
      background:var(--bg);color:var(--text);font-size:.88rem;font-weight:600;cursor:pointer;margin-top:8px;
    }

    /* Password eye toggle */
    .pass-wrap{position:relative;display:flex;align-items:center}
    .pass-wrap .input{padding-right:42px}
    .pass-toggle{
      position:absolute;right:10px;top:50%;transform:translateY(-50%);
      border:none;background:none;color:var(--muted);cursor:pointer;
      display:inline-flex;align-items:center;justify-content:center;padding:4px;border-radius:8px;
    }
  `;
  document.head.appendChild(style);

  function applySavedTheme(){
    const saved=localStorage.getItem(THEME_KEY)||'light';
    document.documentElement.setAttribute('data-theme',saved);
  }
  applySavedTheme();

  window.toggleTheme=function(){
    const cur=document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light';
    const next=cur==='dark'?'light':'dark';
    localStorage.setItem(THEME_KEY,next);
    document.documentElement.setAttribute('data-theme',next);
    document.querySelectorAll('[data-theme-icon]').forEach(el=>{
      el.setAttribute('data-lucide',next==='dark'?'sun':'moon');
    });
    if(window.lucide)window.lucide.createIcons();
  };

  if(window.supabase && !window.sb){
    window.sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  }

  // Role internal yang boleh melihat menu Admin: hanya 0, 1, 2 (dan alias labelnya jika ada)
  const ADMIN_ROLES=['0','1','2',0,1,2,'super_admin','owner','admin'];
  window.RBAC=window.RBAC||{
    isAdminRole(role){
      if(role===null||role===undefined)return false;
      const val=String(role).trim().toLowerCase();
      return ['0','1','2','super_admin','owner','admin'].includes(val);
    },
    isInternal(role){return this.isAdminRole(role);}
  };

  function isCircularAvatarUrl(url){
    if(!url)return false;
    return /avatar|profile|pp_|foto_profil/i.test(url);
  }

  window.applyStoreTheme=function(toko){
    if(!toko)return;
    const root=document.documentElement.style;
    if(toko.warna_utama)root.setProperty('--brand',toko.warna_utama);
    if(toko.nama_toko){
      document.title=toko.nama_toko;
      window.__storeName=toko.nama_toko;
      document.querySelectorAll('[data-store-name]').forEach(el=>el.textContent=toko.nama_toko);
    }
    const rawLogo=toko.logo_url || (!isCircularAvatarUrl(toko.avatar_url)?toko.avatar_url:'') || DEFAULT_LOGO;
    window.setFavicon(rawLogo);
    document.querySelectorAll('[data-store-logo]').forEach(img=>{
      img.src=rawLogo;
      img.onerror=()=>{img.src=DEFAULT_LOGO;window.setFavicon(DEFAULT_LOGO);};
    });
  };

  window.loadStoreProfile=async function(){
    if(!window.sb)return null;
    const{data}=await window.sb.from('profile_toko').select('*').limit(1).maybeSingle();
    window.applyStoreTheme(data);
    return data;
  };

  window.buildDefaultAnggotaId=function(storeName){
    const base=(storeName||window.__storeName||'Jastipin_Tan')
      .trim()
      .replace(/[^A-Za-z0-9]+/g,'_')
      .replace(/^_+|_+$/g,'') || 'Jastipin_Tan';
    return base+'-0000';
  };

  window.togglePasswordField=function(inputId,btn){
    const input=document.getElementById(inputId);
    if(!input)return;
    const isPass=input.type==='password';
    input.type=isPass?'text':'password';
    if(btn){
      btn.innerHTML=`<i data-lucide="${isPass?'eye-off':'eye'}" size="16"></i>`;
      if(window.lucide)window.lucide.createIcons();
    }
  };

  window.saveLoginCreds=function(email,password,remember){
    try{
      if(!remember){localStorage.removeItem(SAVED_LOGIN_KEY);return;}
      localStorage.setItem(SAVED_LOGIN_KEY,JSON.stringify({email:email||'',password:password||''}));
    }catch(_){}
  };
  window.readSavedLoginCreds=function(){
    try{return JSON.parse(localStorage.getItem(SAVED_LOGIN_KEY)||'null');}catch(_){return null;}
  };

  window.getMemberSession=function(){
    try{return JSON.parse(localStorage.getItem(SESSION_KEY)||'null');}catch(_){return null;}
  };
  window.setMemberSession=function(user){
    try{
      if(!user)localStorage.removeItem(SESSION_KEY);
      else localStorage.setItem(SESSION_KEY,JSON.stringify(user));
    }catch(_){}
  };
  window.logoutMember=function(){
    window.setMemberSession(null);
    location.href='/login';
  };

  function isStandaloneApp(){
    return window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  }

  window.getWishlistCount=function(){
    try{return (JSON.parse(localStorage.getItem('jastipin_wishlist_v1')||'[]')).length;}catch(_){return 0;}
  };
  window.getCartCount=function(){
    try{
      const arr=JSON.parse(localStorage.getItem('jastipin_cart_v1')||'[]');
      return arr.reduce((s,x)=>s+(Number(x.qty)||1),0);
    }catch(_){return 0;}
  };

  window.openAccountMenu=function(){
    const member=window.getMemberSession();
    const canAdmin=member && window.RBAC.isAdminRole(member.role);
    const existing=document.getElementById('jtAccountSheet');
    if(existing)existing.remove();
    const sheet=document.createElement('div');
    sheet.id='jtAccountSheet';
    sheet.className='account-sheet';
    sheet.onclick=e=>{if(e.target===sheet)sheet.remove();};
    sheet.innerHTML=`
      <div class="account-box">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
          <div>
            <div style="font-weight:700;font-size:1rem">${member?member.nama_anggota:'Akun Member'}</div>
            <div style="font-size:.78rem;color:var(--muted)">${member?(member.email||member.username):'Belum masuk'}</div>
          </div>
          <button class="btn" onclick="document.getElementById('jtAccountSheet').remove()">Tutup</button>
        </div>
        ${member?`
          ${canAdmin?`<a class="account-item" href="/admin"><span>Panel Admin</span><i data-lucide="shield" size="16"></i></a>`:''}
          <button class="account-item" onclick="toggleTheme()"><span>Ganti Darkmode</span><i data-lucide="moon" size="16"></i></button>
          <button class="account-item" onclick="logoutMember()" style="color:var(--danger)"><span>Keluar</span><i data-lucide="log-out" size="16"></i></button>
        `:`
          <a class="account-item" href="/login"><span>Masuk / Daftar</span><i data-lucide="log-in" size="16"></i></a>
          <button class="account-item" onclick="toggleTheme()"><span>Ganti Darkmode</span><i data-lucide="moon" size="16"></i></button>
        `}
      </div>
    `;
    document.body.append(sheet);
    if(window.lucide)window.lucide.createIcons();
  };

  if('serviceWorker'in navigator){
    window.addEventListener('load',()=>{navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(()=>{});});
  }

  window.renderStatusBar=function(opts={}){
    const mode=opts.mode||'app'; // 'app' | 'auth' | 'admin'
    const activeTab=opts.activeTab||'home';
    const standalone=isStandaloneApp();
    const member=window.getMemberSession();
    const canAdmin=!!(member && window.RBAC.isAdminRole(member.role));
    const themeIcon=(localStorage.getItem(THEME_KEY)||'light')==='dark'?'sun':'moon';
    const wishCount=window.getWishlistCount();
    const cartCount=window.getCartCount();

    document.getElementById('jtStatusBar')?.remove();
    document.getElementById('jtBottomNav')?.remove();

    if(mode==='auth'){
      document.body.classList.remove('has-bottom-nav');
      return;
    }

    const leftHtml = standalone
      ? `<a href="/" class="brand-pill"><span data-store-name>Jastipin_Tan</span></a>`
      : `<a href="/" class="brand-pill"><img data-store-logo src="${DEFAULT_LOGO}" alt="Logo" class="brand-logo"><span data-store-name>Jastipin_Tan</span></a>`;

    const navLinksHtml = mode==='admin' ? '' : `
      <nav class="jt-nav-links">
        <a href="/" class="jt-nav-link ${activeTab==='home'?'active':''}">Beranda</a>
        <a href="/#eventSection" class="jt-nav-link">Event</a>
        ${canAdmin?`<a href="/admin" class="jt-nav-link ${activeTab==='admin'?'active':''}">Admin</a>`:''}
      </nav>
    `;

    // Icon darkmode di sebelah icon wishlist
    const shopIconsHtml = `
      <button type="button" class="icon-btn" title="Wishlist" aria-label="Wishlist" onclick="scrollToSection('eventSection')">
        <i data-lucide="heart" size="16"></i>
        ${wishCount?`<span class="icon-badge">${wishCount}</span>`:''}
      </button>
      <button type="button" class="icon-btn" title="Darkmode" aria-label="Darkmode" onclick="toggleTheme()">
        <i data-theme-icon data-lucide="${themeIcon}" size="16"></i>
      </button>
      <button type="button" class="icon-btn" title="Keranjang" aria-label="Keranjang" onclick="scrollToSection('eventSection')">
        <i data-lucide="shopping-bag" size="16"></i>
        ${cartCount?`<span class="icon-badge">${cartCount}</span>`:''}
      </button>
    `;

    let rightHtml='';
    if(standalone){
      rightHtml=`${shopIconsHtml}${canAdmin?`<a href="/admin" class="btn">Admin</a>`:''}`;
    }else if(member){
      rightHtml=`
        ${shopIconsHtml}
        ${canAdmin?`<a href="/admin" class="btn">Admin</a>`:''}
        <button type="button" class="portal-btn" onclick="openAccountMenu()"><i data-lucide="user-check" size="15"></i><span>${member.nama_anggota||member.username}</span></button>
      `;
    }else{
      rightHtml=`
        ${shopIconsHtml}
        <a href="/login" class="portal-btn" title="Masuk" aria-label="Masuk"><i data-lucide="log-in" size="15"></i></a>
      `;
    }

    const bar=document.createElement('header');
    bar.id='jtStatusBar';
    bar.className='jt-statusbar';
    bar.innerHTML=`
      <div class="jt-statusbar-inner">
        ${leftHtml}
        ${navLinksHtml}
        <div style="display:flex;align-items:center;gap:6px">${rightHtml}</div>
      </div>
    `;
    document.body.prepend(bar);

    if(mode==='app' || mode==='admin'){
      document.body.classList.add('has-bottom-nav');
      let items;
      if(mode==='admin'){
        items=[
          {id:'event',label:'Event',icon:'calendar',action:"tab('event')"},
          {id:'member',label:'Member',icon:'users',action:"tab('member')"},
          {id:'role',label:'Role',icon:'key-round',action:"tab('role')"},
          {id:'home',label:'Home',icon:'home',action:"location.href='/'"}
        ];
      }else if(member && canAdmin){
        items=[
          {id:'home',label:'Home',icon:'home',action:"location.href='/'"},
          {id:'event',label:'Event',icon:'calendar',action:"scrollToSection('eventSection')"},
          {id:'admin',label:'Admin',icon:'shield',action:"location.href='/admin'"},
          {id:'akun',label:member.nama_anggota||'Akun',icon:'user',action:"openAccountMenu()"}
        ];
      }else{
        items=[
          {id:'home',label:'Home',icon:'home',action:"location.href='/'"},
          {id:'event',label:'Event',icon:'calendar',action:"scrollToSection('eventSection')"},
          {id:'akun',label:member?(member.nama_anggota||'Akun'):'Akun',icon:'user',action:member?"openAccountMenu()":"location.href='/login'"}
        ];
      }

      const nav=document.createElement('nav');
      nav.id='jtBottomNav';
      nav.className='jt-bottom-nav'+(mode==='admin'?' admin-tabs':(member&&canAdmin?' has-admin':''));
      nav.innerHTML=items.map(it=>`
        <button type="button" data-bottom-tab="${it.id}" class="jt-tab-btn ${activeTab===it.id?'active':''}" onclick="${it.action}">
          <i data-lucide="${it.icon}" size="17"></i>
          <span>${it.label}</span>
        </button>
      `).join('');
      document.body.append(nav);
    }

    if(window.lucide)window.lucide.createIcons();
  };

  window.scrollToSection=function(id){
    const el=document.getElementById(id);
    if(el)el.scrollIntoView({behavior:'smooth',block:'start'});
  };
})();
