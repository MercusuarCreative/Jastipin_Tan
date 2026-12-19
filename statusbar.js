(function(){
  const SUPABASE_URL='https://lsvxjmndfvnnwnkwbvxh.supabase.co';
  const SUPABASE_KEY='sb_publishable_6owl1V9bFlggci78fo2r-A_msQZaDML';
  const DEFAULT_LOGO='/logo-jastipin-tan.png';
  const SAVED_LOGIN_KEY='jastipin_saved_login_v1';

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
    *{box-sizing:border-box;margin:0;padding:0}
    body{
      font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;
      background:radial-gradient(circle at 12% 0%,#FCE7E4 0%,var(--bg) 52%);
      color:var(--text);
      line-height:1.55;
      min-height:100vh;
    }
    a{color:inherit;text-decoration:none}
    button,input,select,textarea{font-family:inherit;font-size:.925rem}
    .pc-only{display:none}.hp-only{display:block}
    @media(min-width:1024px){.pc-only{display:flex}.hp-only{display:none}}

    /* Full-frame top status bar */
    .jt-statusbar{
      position:sticky;top:0;z-index:40;width:100%;
      background:rgba(255,255,255,.96);backdrop-filter:blur(14px);
      border-bottom:1px solid var(--border);
      box-shadow:0 4px 18px rgba(74,50,43,.05);
    }
    .jt-statusbar-inner{
      width:100%;max-width:100%;height:62px;padding:0 18px;
      display:flex;align-items:center;justify-content:space-between;gap:12px;
    }
    .brand-pill{display:inline-flex;align-items:center;gap:10px;font-weight:700;color:var(--text);letter-spacing:.01em}
    .brand-logo{
      height:34px;width:auto;max-width:136px;
      border-radius:6px;object-fit:contain;background:transparent;flex-shrink:0;
    }
    .portal-btn{
      display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border-radius:12px;
      background:var(--text);color:#FDF5F3;border:1.5px solid var(--brand);
      font-size:.9rem;font-weight:600;cursor:pointer;transition:.18s ease;
    }
    .portal-btn:hover{background:var(--brand);color:#fff}
    .btn{
      display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:8px 14px;
      border-radius:10px;border:1px solid var(--border);background:#fff;color:var(--text);
      font-weight:500;cursor:pointer;transition:.16s ease;
    }
    .btn-sm{padding:6px 12px;font-size:.82rem}
    .hidden{display:none!important}

    /* Bottom Tab Bar (Mobile / HP, max 5 item) */
    .jt-bottom-nav{
      position:fixed;left:0;right:0;bottom:0;z-index:45;
      display:grid;grid-template-columns:repeat(5,1fr);
      background:rgba(255,255,255,.97);backdrop-filter:blur(16px);
      border-top:1px solid var(--border);
      box-shadow:0 -8px 26px rgba(74,50,43,.08);
      padding:6px 6px calc(6px + env(safe-area-inset-bottom));
    }
    @media(min-width:1024px){.jt-bottom-nav{display:none}}
    .jt-tab-btn{
      display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;
      padding:6px 4px;border-radius:12px;border:none;background:none;
      color:var(--muted);font-size:.7rem;font-weight:600;cursor:pointer;transition:.15s ease;
    }
    .jt-tab-btn.active,.jt-tab-btn:hover{color:var(--text);background:#FCE7E4}
    .jt-tab-btn.active i,.jt-tab-btn.active svg{color:var(--brand)}
    .has-bottom-nav main,.has-bottom-nav .admin-shell{padding-bottom:84px}

    /* Password eye toggle */
    .pass-wrap{position:relative;display:flex;align-items:center}
    .pass-wrap .input{padding-right:42px}
    .pass-toggle{
      position:absolute;right:10px;top:50%;transform:translateY(-50%);
      border:none;background:none;color:var(--muted);cursor:pointer;
      display:inline-flex;align-items:center;justify-content:center;padding:4px;border-radius:8px;
    }
    .pass-toggle:hover{color:var(--text);background:#FCE7E4}

    .install-sheet{
      position:fixed;inset:0;z-index:80;background:rgba(74,50,43,.45);backdrop-filter:blur(4px);
      display:flex;align-items:center;justify-content:center;padding:18px;
    }
    .install-box{width:100%;max-width:420px;background:#fff;border-radius:20px;padding:22px;border:1px solid var(--border);box-shadow:0 20px 50px rgba(74,50,43,.2)}
  `;
  document.head.appendChild(style);

  if(window.supabase && !window.sb){
    window.sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  }

  window.RBAC=window.RBAC||{
    INTERNAL:['super_admin','owner','admin'],
    PERMS:{
      view_admin:['super_admin','owner','admin'],
      manage_event:['super_admin','owner','admin'],
      view_member:['super_admin','owner','admin'],
      view_role:['super_admin','owner']
    },
    can(role,perm){return !!role&&(this.PERMS[perm]||[]).includes(role);},
    isInternal(role){return this.INTERNAL.includes(role);},
    apply(role,root=document){
      root.querySelectorAll('[data-perm]').forEach(el=>{
        el.classList.toggle('hidden',!this.can(role,el.getAttribute('data-perm')));
      });
    }
  };

  function isCircularAvatarUrl(url){
    if(!url)return false;
    return /avatar|profile|pp_|foto_profil/i.test(url);
  }

  window.applyStoreTheme=function(toko){
    if(!toko)return;
    const root=document.documentElement.style;
    if(toko.warna_utama)root.setProperty('--brand',toko.warna_utama);
    if(toko.warna_sekunder)root.setProperty('--text',toko.warna_sekunder);
    if(toko.warna_bg)root.setProperty('--bg',toko.warna_bg);
    if(toko.nama_toko){
      document.title=toko.nama_toko;
      document.querySelectorAll('[data-store-name]').forEach(el=>el.textContent=toko.nama_toko);
    }
    const rawLogo=toko.logo_url || (!isCircularAvatarUrl(toko.avatar_url)?toko.avatar_url:'') || DEFAULT_LOGO;
    document.querySelectorAll('[data-store-logo]').forEach(img=>{
      img.src=rawLogo;
      img.onerror=()=>{img.src=DEFAULT_LOGO;};
    });
  };

  window.loadStoreProfile=async function(){
    if(!window.sb)return null;
    const{data}=await window.sb.from('profile_toko').select('*').limit(1).maybeSingle();
    window.applyStoreTheme(data);
    return data;
  };

  window.togglePasswordField=function(inputId,btn){
    const input=document.getElementById(inputId);
    if(!input)return;
    const isPass=input.type==='password';
    input.type=isPass?'text':'password';
    if(btn){
      btn.innerHTML=`<i data-lucide="${isPass?'eye-off':'eye'}" size="17"></i>`;
      if(window.lucide)window.lucide.createIcons();
    }
  };

  window.saveLoginCreds=function(email,password,remember){
    try{
      if(!remember){localStorage.removeItem(SAVED_LOGIN_KEY);return;}
      localStorage.setItem(SAVED_LOGIN_KEY,JSON.stringify({
        email:email||'',
        secret:btoa(unescape(encodeURIComponent(password||'')))
      }));
    }catch(_){}
  };

  window.readSavedLoginCreds=function(){
    try{
      const raw=localStorage.getItem(SAVED_LOGIN_KEY);
      if(!raw)return null;
      const parsed=JSON.parse(raw);
      const password=parsed.secret?decodeURIComponent(escape(atob(parsed.secret))):'';
      return{email:parsed.email||'',password};
    }catch(_){return null;}
  };

  let deferredInstallPrompt=null;
  function isStandaloneApp(){
    return window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  }
  function isIOSDevice(){
    return /iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.MSStream;
  }
  window.syncInstallButtons=function(){
    const hide=isStandaloneApp();
    document.querySelectorAll('[data-install-btn]').forEach(btn=>{
      btn.classList.toggle('hidden',hide);
    });
  };
  window.addEventListener('beforeinstallprompt',e=>{
    e.preventDefault();
    deferredInstallPrompt=e;
    window.syncInstallButtons();
  });
  window.addEventListener('appinstalled',()=>{
    deferredInstallPrompt=null;
    window.syncInstallButtons();
  });
  window.triggerInstallApp=async function(){
    if(isStandaloneApp())return;
    if(deferredInstallPrompt){
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice.catch(()=>{});
      deferredInstallPrompt=null;
      window.syncInstallButtons();
      return;
    }
    const modal=document.getElementById('installGuideModal');
    if(!modal)return;
    const txt=document.getElementById('installGuideText');
    if(isIOSDevice()){
      txt.innerHTML='Di Safari iPhone/iPad: ketuk tombol <b>Share</b> (kotak dengan panah ke atas) lalu pilih <b>Add to Home Screen</b>.';
    }else{
      txt.innerHTML='Di browser Chrome/Edge: buka menu <b>⋮</b> (titik tiga) lalu pilih <b>Install app</b> atau <b>Add to Home screen</b>.';
    }
    modal.classList.remove('hidden');
  };
  window.closeInstallModal=function(){
    const modal=document.getElementById('installGuideModal');
    if(modal)modal.classList.add('hidden');
  };

  if('serviceWorker'in navigator){
    window.addEventListener('load',()=>{
      navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(()=>{});
      window.syncInstallButtons();
    });
  }

  window.getSessionProfile=async function(){
    if(!window.sb)return{session:null,profile:null};
    const{data:{session}}=await window.sb.auth.getSession();
    if(!session)return{session:null,profile:null};
    const{data:profile}=await window.sb
      .from('anggota')
      .select('id_anggota,nama_anggota,email,role,status_akun')
      .eq('auth_user_id',session.user.id)
      .maybeSingle();
    return{session,profile};
  };

  window.logout=async function(){
    if(window.sb)await window.sb.auth.signOut();
    location.href='/login';
  };

  window.renderStatusBar=function(opts={}){
    const mode=opts.mode||'app'; // 'app' | 'auth' | 'admin'
    const activeTab=opts.activeTab||'home';
    const existing=document.getElementById('jtStatusBar');
    if(existing)existing.remove();
    const existingBottom=document.getElementById('jtBottomNav');
    if(existingBottom)existingBottom.remove();

    const modalHtml=`
      <div id="installGuideModal" class="install-sheet hidden" onclick="if(event.target===this)closeInstallModal()">
        <div class="install-box">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
            <h3 style="font-size:1.05rem;color:var(--text)">Install Aplikasi</h3>
            <button class="btn btn-sm" onclick="closeInstallModal()">Tutup</button>
          </div>
          <p id="installGuideText" style="font-size:.9rem;color:var(--muted);line-height:1.6"></p>
        </div>
      </div>
    `;
    if(!document.getElementById('installGuideModal')){
      document.body.insertAdjacentHTML('beforeend',modalHtml);
    }

    const rightHtml = mode==='auth'
      ? `<a href="/" class="btn btn-sm"><i data-lucide="arrow-left" size="14"></i>Kembali</a>`
      : `
        <button type="button" data-install-btn class="btn btn-sm" onclick="triggerInstallApp()"><i data-lucide="download" size="14"></i>Install App</button>
        <a href="/admin" data-perm="view_admin" class="btn btn-sm hidden">Admin</a>
        <a href="/login" id="jtLoginBtn" class="portal-btn" title="Masuk" aria-label="Masuk"><i data-lucide="log-in" size="16"></i></a>
        <button id="jtLogoutBtn" class="btn btn-sm hidden" onclick="logout()" title="Keluar" aria-label="Keluar"><i data-lucide="log-out" size="15"></i></button>
      `;

    const bar=document.createElement('header');
    bar.id='jtStatusBar';
    bar.className='jt-statusbar';
    bar.innerHTML=`
      <div class="jt-statusbar-inner">
        <a href="/" class="brand-pill">
          <img data-store-logo src="${DEFAULT_LOGO}" alt="Logo" class="brand-logo">
          <span data-store-name>Jastipin_Tan</span>
        </a>
        <div style="display:flex;align-items:center;gap:8px">${rightHtml}</div>
      </div>
    `;
    document.body.prepend(bar);

    if(mode==='app' || mode==='admin'){
      document.body.classList.add('has-bottom-nav');
      const items = mode==='admin' ? [
        {id:'event',label:'Event',icon:'calendar',action:"tab('event')"},
        {id:'member',label:'Member',icon:'users',action:"tab('member')"},
        {id:'role',label:'Role',icon:'key-round',action:"tab('role')"},
        {id:'home',label:'Home',icon:'home',action:"location.href='/'"},
        {id:'install',label:'Install',icon:'download',action:"triggerInstallApp()"}
      ] : [
        {id:'home',label:'Home',icon:'home',action:"location.href='/'"},
        {id:'event',label:'Event',icon:'calendar',action:"scrollToSection('eventSection')"},
        {id:'info',label:'Info',icon:'sparkles',action:"scrollToSection('kontenSection')"},
        {id:'install',label:'Install',icon:'download',action:"triggerInstallApp()"},
        {id:'akun',label:'Akun',icon:'user',action:"location.href='/login'"}
      ];

      const nav=document.createElement('nav');
      nav.id='jtBottomNav';
      nav.className='jt-bottom-nav';
      nav.setAttribute('aria-label','Bottom Tab Bar');
      nav.innerHTML=items.slice(0,5).map(it=>`
        <button type="button" data-bottom-tab="${it.id}" class="jt-tab-btn ${activeTab===it.id?'active':''}" onclick="${it.action}">
          <i data-lucide="${it.icon}" size="19"></i>
          <span>${it.label}</span>
        </button>
      `).join('');
      document.body.append(nav);
    }else{
      document.body.classList.remove('has-bottom-nav');
    }

    if(window.lucide)window.lucide.createIcons();
    window.syncInstallButtons();
  };

  window.scrollToSection=function(id){
    const el=document.getElementById(id);
    if(el)el.scrollIntoView({behavior:'smooth',block:'start'});
  };
})();
