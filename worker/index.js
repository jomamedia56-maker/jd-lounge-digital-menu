const headers={
 'Content-Type':'application/json; charset=utf-8',
 'Cache-Control':'no-store'
};

const json=(data,status=200,extra={})=>
 new Response(JSON.stringify(data),{
  status,
  headers:{...headers,...extra}
 });

const enc=new TextEncoder();

function b64(bytes){
 return btoa(String.fromCharCode(...new Uint8Array(bytes)))
  .replace(/\+/g,'-')
  .replace(/\//g,'_')
  .replace(/=+$/,'');
}

async function sign(value,secret){
 const key=await crypto.subtle.importKey(
  'raw',
  enc.encode(secret),
  {name:'HMAC',hash:'SHA-256'},
  false,
  ['sign']
 );

 return b64(await crypto.subtle.sign(
  'HMAC',
  key,
  enc.encode(value)
 ));
}

async function tokenValid(request,env){
 const c=request.headers.get('Cookie')||'';

 const raw=c.split(';')
  .map(x=>x.trim())
  .find(x=>x.startsWith('jd_admin='))
  ?.slice(9);

 if(!raw)return false;

 const [payload,sig]=raw.split('.');
 if(!payload||!sig)return false;

 const expected=await sign(payload,env.SESSION_SECRET||'');
 if(sig!==expected)return false;

 try{
  const data=JSON.parse(
   atob(payload.replace(/-/g,'+').replace(/_/g,'/'))
  );
  return data.exp>Date.now();
 }catch{
  return false;
 }
}

async function requireAdmin(req,env){
 return await tokenValid(req,env);
}

function slug(){
 return crypto.randomUUID();
}

export default {
 async fetch(request,env){
  const url=new URL(request.url);

  if(!url.pathname.startsWith('/api/')){
   return env.ASSETS
    ?env.ASSETS.fetch(request)
    :new Response('JD Lounge API');
  }

  if(request.method==='OPTIONS'){
   return new Response(null,{
    headers:{
     'Access-Control-Allow-Origin':url.origin,
     'Access-Control-Allow-Credentials':'true',
     'Access-Control-Allow-Headers':'Content-Type',
     'Access-Control-Allow-Methods':'GET,POST,PUT,DELETE,OPTIONS'
    }
   });
  }

  try{

   if(url.pathname==='/api/products'&&request.method==='GET'){
    const {results}=await env.DB.prepare(
     `SELECT id,name,category,
      outdoor_price AS outdoor,
      vip_price AS vip,
      image_url AS image,
      description,available
      FROM products ORDER BY category,name`
    ).all();

    return json({
     products:results.map(p=>({
      ...p,
      available:!!p.available
     }))
    });
   }

   if(url.pathname==='/api/admin/login'&&request.method==='POST'){
    const b=await request.json();

    if(!env.ADMIN_EMAIL||!env.ADMIN_PASSWORD||!env.SESSION_SECRET){
     return json({
      error:'Admin environment variables are not configured.'
     },503);
    }

    if(b.email!==env.ADMIN_EMAIL||b.password!==env.ADMIN_PASSWORD){
     return json({error:'Incorrect email or password.'},401);
    }

    const payload=b64(enc.encode(JSON.stringify({
     exp:Date.now()+8*60*60*1000
    })));

    const sig=await sign(payload,env.SESSION_SECRET);

    return json({ok:true},200,{
     'Set-Cookie':
      `jd_admin=${payload}.${sig}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`
    });
   }

   if(url.pathname==='/api/admin/logout'&&request.method==='POST'){
    return json({ok:true},200,{
     'Set-Cookie':
      'jd_admin=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0'
    });
   }

   if(url.pathname.startsWith('/api/admin/')&&
      !await requireAdmin(request,env)){
    return json({error:'Please sign in again.'},401);
   }

   if(url.pathname==='/api/admin/products'&&request.method==='POST'){
    const b=await request.json();

    if(!b.name||!b.category){
     return json({
      error:'Product name and category are required.'
     },400);
    }

    const id=slug();

    await env.DB.prepare(
     `INSERT INTO products
      (id,name,category,outdoor_price,vip_price,image_url,description,available)
      VALUES (?,?,?,?,?,?,?,?)`
    ).bind(
     id,
     b.name,
     b.category,
     b.outdoor,
     b.vip,
     b.image||'',
     b.description||'',
     b.available?1:0
    ).run();

    return json({ok:true,id},201);
   }

   const match=url.pathname.match(
    /^\/api\/admin\/products\/([^/]+)$/
   );

   if(match&&request.method==='PUT'){
    const b=await request.json();

    await env.DB.prepare(
     `UPDATE products SET
      name=?,category=?,outdoor_price=?,vip_price=?,
      image_url=?,description=?,available=?,
      updated_at=CURRENT_TIMESTAMP
      WHERE id=?`
    ).bind(
     b.name,
     b.category,
     b.outdoor,
     b.vip,
     b.image||'',
     b.description||'',
     b.available?1:0,
     match[1]
    ).run();

    return json({ok:true});
   }

   if(match&&request.method==='DELETE'){
    await env.DB.prepare(
     'DELETE FROM products WHERE id=?'
    ).bind(match[1]).run();

    return json({ok:true});
   }

   return json({error:'Not found'},404);

  }catch(e){
   return json({error:'Server error: '+e.message},500);
  }
 }
};
