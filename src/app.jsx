import React,{useEffect,useMemo,useState} from 'react';
import {AnimatePresence,motion} from 'framer-motion';
import {ArrowLeft,ArrowRight,Search,Shield,Plus,Edit3,Trash2,LogOut} from 'lucide-react';

const LOGO='https://ik.imagekit.io/74xswq0gzg/slazzer_editor_1000507482.png';
const ICON='https://ik.imagekit.io/74xswq0gzg/slazzer_editor_1000507652.png';

const CATEGORIES=[
 'Bitters & Herbal Drinks','Spirits','Wines','Shisha','Mocktails',
 'Cocktails','Foods','Smoothies','Energy Drinks','Soft Drinks',
 'Beer','Small Chops','Water','Champagne','Juices'
];

const initial=[
 ['Bitters & Herbal Drinks','Action Butter (Big)',8000,null],
 ['Bitters & Herbal Drinks','Action Butter (Small)',2000,3000],
 ['Bitters & Herbal Drinks','Origin Butter (Big)',2500,null],
 ['Bitters & Herbal Drinks','Origin Butter (Small)',2000,null],
 ['Bitters & Herbal Drinks','Long Jack',2000,null],
 ['Bitters & Herbal Drinks','Nido Malta',1500,3000],
 ['Bitters & Herbal Drinks','Jekomo',1000,null],
 ['Bitters & Herbal Drinks','Lacoco',1000,null],
 ['Spirits','Best Whisky (Big)',9000,null],
 ['Spirits','Best Whisky (Small)',2500,null],
 ['Spirits','Soft Cream (Big)',13000,null],
 ['Spirits','Soft Cream (Small)',3000,null],
 ['Spirits','Gordon Pink',12000,null],
 ['Spirits','Nutri',10000,null],
 ['Spirits','Small Pink',4000,null],
 ['Spirits','Royal Circle (Big)',18000,null],
 ['Spirits','Royal Circle (Medium)',13000,null],
 ['Spirits','Royal Circle (Small)',3000,null],
 ['Spirits','Bailey',25000,null],
 ['Spirits','William Lawson (Big)',20000,25000],
 ['Spirits','William Lawson (Small)',8000,13000],
 ['Spirits','Imperial Blue',10000,15000],
 ['Spirits','8 PM',10500,15000],
 ['Spirits','Magic Moment',10000,15000],
 ['Wines','Four Cousins',15000,20000],
 ['Wines','Baron',10000,15000],
 ['Wines','Carlo Rossi',15000,20000],
 ['Wines','Andre',25000,25000],
 ['Wines','4th Street',15000,20000],
 ['Wines','Asconi Agro',15000,20000],
 ['Wines','Chancor',15000,20000],
 ['Shisha','Shisha Big VIP Lounge',null,15000],
 ['Shisha','Shisha Small VIP Lounge',null,13000]
].map((x,i)=>({
 id:'seed-'+i,
 category:x[0],
 name:x[1],
 outdoor:x[2],
 vip:x[3],
 image:'',
 available:true,
 description:''
}));

const money=n=>n==null?'—':'₦'+Number(n).toLocaleString('en-NG');

const api=async(path,opts={})=>{
 const r=await fetch('/api'+path,{credentials:'include',...opts});
 const d=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(d.error||'Request failed');
 return d;
};

function App(){
 const [page,setPage]=useState('welcome');
 const [lounge,setLounge]=useState('outdoor');
 const [products,setProducts]=useState(initial);
 const [category,setCategory]=useState('All');
 const [query,setQuery]=useState('');
 const [admin,setAdmin]=useState(false);
 const [loading,setLoading]=useState(false);
 const [toast,setToast]=useState('');
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [editing,setEditing]=useState(null);

 const [form,setForm]=useState({
  name:'',
  category:CATEGORIES[0],
  outdoor:'',
  vip:'',
  image:'',
  description:'',
  available:true
 });

 useEffect(()=>{
  api('/products').then(d=>setProducts(d.products||[])).catch(()=>{});
 },[]);

 useEffect(()=>{
  if(toast){
   const t=setTimeout(()=>setToast(''),2800);
   return()=>clearTimeout(t);
  }
 },[toast]);

 const visible=useMemo(()=>products.filter(p=>
  (category==='All'||p.category===category)&&
  (!query||p.name.toLowerCase().includes(query.toLowerCase()))&&
  (lounge==='outdoor'?p.outdoor!=null:p.vip!=null)
 ),[products,category,query,lounge]);

 const categories=useMemo(()=>['All',...CATEGORIES],[]);

 const loadProducts=async()=>{
  try{
   const d=await api('/products');
   setProducts(d.products||[]);
  }catch{}
 };

 const login=async e=>{
  e.preventDefault();
  setLoading(true);
  try{
   await api('/admin/login',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({email,password})
   });
   setAdmin(true);
   setPage('admin');
   setToast('Welcome to the admin dashboard.');
  }catch(err){
   setToast(err.message);
  }finally{
   setLoading(false);
  }
 };

 const save=async e=>{
  e.preventDefault();
  setLoading(true);

  const payload={
   ...form,
   outdoor:form.outdoor===''?null:Number(form.outdoor),
   vip:form.vip===''?null:Number(form.vip)
  };

  try{
   await api('/admin/products'+(editing?'/'+editing:''),{
    method:editing?'PUT':'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify(payload)
   });

   await loadProducts();
   setEditing(null);

   setForm({
    name:'',
    category:CATEGORIES[0],
    outdoor:'',
    vip:'',
    image:'',
    description:'',
    available:true
   });

   setToast('Product saved successfully.');
  }catch(err){
   setToast(err.message);
  }finally{
   setLoading(false);
  }
 };

 const edit=p=>{
  setEditing(p.id);
  setForm({
   name:p.name,
   category:p.category,
   outdoor:p.outdoor??'',
   vip:p.vip??'',
   image:p.image||'',
   description:p.description||'',
   available:!!p.available
  });
  window.scrollTo({top:0,behavior:'smooth'});
 };

 const remove=async id=>{
  if(!confirm('Delete this product?'))return;
  try{
   await api('/admin/products/'+id,{method:'DELETE'});
   await loadProducts();
   setToast('Product deleted.');
  }catch(e){
   setToast(e.message);
  }
 };

 const logout=async()=>{
  try{
   await api('/admin/logout',{method:'POST'});
  }catch{}
  setAdmin(false);
  setPage('welcome');
  setToast('Signed out.');
 };

 return <div className="app">
  <div className="ambient a1"/>
  <div className="ambient a2"/>

  <header className="topbar">
   <button className="brand" onClick={()=>setPage('welcome')}>
    <img src={ICON}/>
    <span>JD <b>LOUNGE</b></span>
   </button>

   <button className="admin-link" onClick={()=>setPage(admin?'admin':'login')}>
    <Shield size={15}/>
    {admin?'Dashboard':'Admin'}
   </button>
  </header>

  <AnimatePresence mode="wait">

   {page==='welcome'&&
   <motion.main className="welcome" key="welcome"
    initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>

    <div className="hero-glow"/>

    <motion.img className="hero-logo" src={LOGO}
     initial={{y:18,opacity:0,scale:.94}}
     animate={{y:0,opacity:1,scale:1}}
     transition={{duration:.9}}/>

    <motion.div className="eyebrow"
     initial={{opacity:0,letterSpacing:'.5em'}}
     animate={{opacity:1,letterSpacing:'.32em'}}
     transition={{delay:.35}}>
     THE NIGHT IS YOURS
    </motion.div>

    <motion.h1 initial={{y:30,opacity:0}}
     animate={{y:0,opacity:1}} transition={{delay:.45}}>
     GOOD VIBES.<br/><em>GREAT TASTE.</em>
    </motion.h1>

    <p className="intro">
     Your lounge experience starts here. Explore our menu and make your choice.
    </p>

    <motion.button className="gold-btn"
     whileHover={{scale:1.04}} whileTap={{scale:.97}}
     onClick={()=>setPage('choose')}>
     EXPLORE MENU <ArrowRight size={17}/>
    </motion.button>

    <div className="welcome-foot">
     <span>GOOD MUSIC</span><i/>
     <span>GREAT COMPANY</span><i/>
     <span>UNFORGETTABLE NIGHTS</span>
    </div>

    <div className="party-scene">
     <div className="discoball">✦</div>
     <div className="dancer d-left">♬</div>
     <div className="dancer d-right">♪</div>
     <div className="bar-counter">
      <span>JD</span>
      <div className="glass g1"/>
      <div className="glass g2"/>
      <div className="bottle"/>
     </div>
    </div>
   </motion.main>
   }

   {page==='choose'&&
   <motion.main className="choose page-wrap" key="choose"
    initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}
    exit={{opacity:0,y:-20}}>

    <button className="back" onClick={()=>setPage('welcome')}>
     <ArrowLeft size={16}/> BACK
    </button>

    <div className="section-kicker">YOUR SPACE. YOUR EXPERIENCE.</div>
    <h1>CHOOSE YOUR <em>LOUNGE</em></h1>
    <p className="muted">Select where you're settling in tonight.</p>

    <div className="lounge-grid">
     <motion.button whileHover={{y:-8}}
      className="lounge-card outdoor"
      onClick={()=>{
       setLounge('outdoor');
       setCategory('All');
       setPage('menu');
      }}>
      <span className="card-number">01 / EXPERIENCE</span>
      <div className="card-icon">✦</div>
      <h2>OUTDOOR<br/><em>LOUNGE</em></h2>
      <span className="card-cta">EXPLORE MENU <ArrowRight size={16}/></span>
     </motion.button>

     <motion.button whileHover={{y:-8}}
      className="lounge-card vip"
      onClick={()=>{
       setLounge('vip');
       setCategory('All');
       setPage('menu');
      }}>
      <span className="card-number">02 / EXPERIENCE</span>
      <div className="card-icon">♛</div>
      <h2>VIP<br/><em>LOUNGE</em></h2>
      <span className="card-cta">EXPLORE MENU <ArrowRight size={16}/></span>
     </motion.button>
    </div>
   </motion.main>
   }

   {page==='menu'&&
   <motion.main className="menu-page page-wrap" key="menu"
    initial={{opacity:0,y:18}} animate={{opacity:1,y:0}}
    exit={{opacity:0}}>

    <button className="back" onClick={()=>setPage('choose')}>
     <ArrowLeft size={16}/> CHANGE LOUNGE
    </button>

    <div className="menu-heading">
     <div>
      <div className="section-kicker">JD LOUNGE / DIGITAL MENU</div>
      <h1>{lounge==='vip'?'VIP':'OUTDOOR'} <em>LOUNGE</em></h1>
      <p className="muted">Take your time. Find your favourite.</p>
     </div>
     <img src={ICON}/>
    </div>

    <div className="search-wrap">
     <Search size={17}/>
     <input value={query} onChange={e=>setQuery(e.target.value)}
      placeholder="Search the menu..."/>
    </div>

    <div className="category-row">
     {categories.map(c=>
      <button key={c} className={category===c?'active':''}
       onClick={()=>setCategory(c)}>{c}</button>
     )}
    </div>

    <div className="product-grid">
     {visible.map((p,i)=>
      <motion.article className="product-card" key={p.id}
       initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}
       transition={{delay:Math.min(i*.025,.3)}}>

       <div className="product-photo">
        {p.image?
         <img src={p.image} loading="lazy"/>:
         <div className="photo-placeholder">
          <img src={ICON}/>
          <span>JD LOUNGE</span>
         </div>
        }
        {!p.available&&<label>UNAVAILABLE</label>}
       </div>

       <div className="product-info">
        <small>{p.category}</small>
        <h3>{p.name}</h3>
        <div className="price-line">
         <span>{money(lounge==='vip'?p.vip:p.outdoor)}</span>
         <i>PER ITEM</i>
        </div>
       </div>
      </motion.article>
     )}
    </div>

    {visible.length===0&&
    <div className="empty-state">
     <div className="empty-star">✧</div>
     <h3>MORE OPTIONS COMING SOON</h3>
     <p>We're refreshing this section. Check back shortly.</p>
    </div>
    }

    <div className="menu-bottom">
     PLEASE ENJOY YOUR TIME AT <b>JD LOUNGE</b>
    </div>
   </motion.main>
   }

   {page==='login'&&
   <motion.main className="login-page" key="login"
    initial={{opacity:0}} animate={{opacity:1}}>

    <form className="login-card" onSubmit={login}>
     <img src={ICON}/>
     <div className="section-kicker">RESTRICTED ACCESS</div>
     <h2>ADMIN <em>LOGIN</em></h2>
     <p className="muted">Sign in to manage the JD Lounge menu.</p>

     <label>Email address
      <input type="email" required value={email}
       onChange={e=>setEmail(e.target.value)}
       placeholder="admin@example.com"/>
     </label>

     <label>Password
      <input type="password" required value={password}
       onChange={e=>setPassword(e.target.value)}
       placeholder="Enter password"/>
     </label>

     <button className="gold-btn full" disabled={loading}>
      {loading?'SIGNING IN...':'SIGN IN'} <ArrowRight size={16}/>
     </button>

     <button type="button" className="back centered"
      onClick={()=>setPage('welcome')}>
      <ArrowLeft size={15}/> BACK TO MENU
     </button>
    </form>
   </motion.main>
   }

   {page==='admin'&&admin&&
   <motion.main className="admin-page page-wrap" key="admin"
    initial={{opacity:0}} animate={{opacity:1}}>

    <div className="admin-head">
     <div>
      <div className="section-kicker">JD LOUNGE / CONTROL ROOM</div>
      <h1>MENU <em>MANAGEMENT</em></h1>
      <p className="muted">Update products, prices and availability.</p>
     </div>
     <button className="logout" onClick={logout}>
      <LogOut size={15}/> LOG OUT
     </button>
    </div>

    <form className="product-form" onSubmit={save}>
     <div className="form-title">
      <h3>{editing?'EDIT PRODUCT':'ADD A PRODUCT'}</h3>
      {editing&&
       <button type="button" className="text-btn"
        onClick={()=>{
         setEditing(null);
         setForm({
          name:'',category:CATEGORIES[0],outdoor:'',vip:'',
          image:'',description:'',available:true
         });
        }}>
        CANCEL EDIT
       </button>
      }
     </div>

     <div className="form-grid">
      <label>Product name
       <input required value={form.name}
        onChange={e=>setForm({...form,name:e.target.value})}
        placeholder="e.g. Classic Mojito"/>
      </label>

      <label>Category
       <select value={form.category}
        onChange={e=>setForm({...form,category:e.target.value})}>
        {CATEGORIES.map(c=><option key={c}>{c}</option>)}
       </select>
      </label>

      <label>Outdoor price (₦)
       <input type="number" min="0" value={form.outdoor}
        onChange={e=>setForm({...form,outdoor:e.target.value})}
        placeholder="Leave blank if unavailable"/>
      </label>

      <label>VIP price (₦)
       <input type="number" min="0" value={form.vip}
        onChange={e=>setForm({...form,vip:e.target.value})}
        placeholder="Leave blank if unavailable"/>
      </label>

      <label className="wide">Product image URL
       <input value={form.image}
        onChange={e=>setForm({...form,image:e.target.value})}
        placeholder="Paste an ImageKit or image URL"/>
      </label>

      <label className="wide">Short description
       <textarea value={form.description}
        onChange={e=>setForm({...form,description:e.target.value})}
        placeholder="Optional description"/>
      </label>
     </div>

     <label className="check-label">
      <input type="checkbox" checked={form.available}
       onChange={e=>setForm({...form,available:e.target.checked})}/>
      Available for customers
     </label>

     <button className="gold-btn" disabled={loading}>
      {loading?'SAVING...':editing?'SAVE CHANGES':'ADD PRODUCT'}
      <Plus size={16}/>
     </button>
    </form>

    <div className="admin-list-head">
     <h3>MENU ITEMS <span>{products.length}</span></h3>
     <button className="refresh" onClick={loadProducts}>REFRESH</button>
    </div>

    <div className="admin-table">
     {products.map(p=>
      <div className="admin-row" key={p.id}>
       <div className="admin-thumb">
        {p.image?<img src={p.image}/>:<img src={ICON}/>}
       </div>

       <div className="admin-product">
        <b>{p.name}</b>
        <small>{p.category} · {p.available?'Available':'Unavailable'}</small>
       </div>

       <div className="admin-prices">
        <span>OUT {money(p.outdoor)}</span>
        <span>VIP {money(p.vip)}</span>
       </div>

       <button className="icon-btn" onClick={()=>edit(p)} title="Edit">
        <Edit3 size={16}/>
       </button>

       <button className="icon-btn danger"
        onClick={()=>remove(p.id)} title="Delete">
        <Trash2 size={16}/>
       </button>
      </div>
     )}
    </div>
   </motion.main>
   }

  </AnimatePresence>

  {toast&&<div className="toast">{toast}</div>}

  <footer className="site-footer">
   © {new Date().getFullYear()} JD LOUNGE
   <span>•</span> GOOD TIMES LIVE HERE
   <span>•</span> DEVELOPED BY JOMA’S MEDIA
  </footer>
 </div>;
}

export default App;
