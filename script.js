// E-Commerce Store - logic (JavaScript)
// Developed by Krishna Kumar Bharti (BCA)
// Scratch se seekhne ke liye: data, calculations aur button actions yahin hain.
// Data browser ke LocalStorage me save hota hai, server ki zaroorat nahi.

function toast(m){let t=document.getElementById('toast');t.textContent=m;t.style.opacity=1;
setTimeout(()=>t.style.opacity=0,2600)}
function downloadCSV(name,rows){let csv=rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
a.download=name;a.click();toast('CSV file download ho gayi')}
function barChart(id,labels,vals,color){let c=document.getElementById(id);if(!c)return;
let x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);
let max=Math.max(...vals,1),bw=c.width/(labels.length*1.6);
vals.forEach((v,i)=>{let h=v/max*(c.height-55),px=30+i*(bw*1.6);
x.fillStyle=color||'#4f46e5';x.beginPath();x.roundRect(px,c.height-32-h,bw,h,5);x.fill();
x.fillStyle='#1e293b';x.font='bold 13px Arial';x.fillText(v,px,c.height-38-h);
x.font='12px Arial';x.fillText(labels[i],px,c.height-12);});}

let P=JSON.parse(localStorage.getItem('shopProducts')||'null')||[
{name:'Wireless Mouse',price:499,cat:'Electronics',icon:'🖱',rating:4.5},
{name:'Mechanical Keyboard',price:1899,cat:'Electronics',icon:'⌨',rating:4.8},
{name:'Pendrive 64GB',price:549,cat:'Electronics',icon:'💾',rating:4.3},
{name:'Noise-Cancel Headphones',price:2499,cat:'Electronics',icon:'🎧',rating:4.7},
{name:'Laptop Bag',price:999,cat:'Accessories',icon:'🎒',rating:4.4},
{name:'Webcam HD 1080p',price:1499,cat:'Electronics',icon:'📷',rating:4.2},
{name:'Phone Stand',price:299,cat:'Accessories',icon:'📱',rating:4.1},
{name:'Notebook Set (Pack of 6)',price:249,cat:'Study',icon:'📓',rating:4.6},
{name:'Scientific Calculator',price:899,cat:'Study',icon:'🧮',rating:4.9}];
let cart={},wish=new Set(JSON.parse(localStorage.getItem('wishlist')||'[]')),coupon=0;
let orderList=JSON.parse(localStorage.getItem('orders')||'[]');
function stars(r){let s='';for(let i=1;i<=5;i++)s+=i<=Math.round(r)?'★':'☆';return s}
function render(){
 let list=P.map((p,i)=>({p,i}))
  .filter(x=>x.p.name.toLowerCase().includes(q.value.toLowerCase())&&(!fcat.value||x.p.cat===fcat.value));
 if(sort.value=='low')list.sort((a,b)=>a.p.price-b.p.price);
 if(sort.value=='high')list.sort((a,b)=>b.p.price-a.p.price);
 if(sort.value=='rate')list.sort((a,b)=>b.p.rating-a.p.rating);
 products.innerHTML=list.map(x=>`<div class='stat' style='position:relative'>
 <button class='gray' style='position:absolute;top:8px;right:8px;padding:4px 9px' onclick='toggleWish(${x.i})'>${wish.has(x.i)?'❤️':'🤍'}</button>
 <div style='font-size:46px'>${x.p.icon}</div><b style='font-size:16px'>${x.p.name}</b>
 <span style='color:#d97706'>${stars(x.p.rating)} ${x.p.rating}</span><br>
 <small>${x.p.cat}</small><br><b style='font-size:19px'>Rs.${x.p.price}</b><br><br>
 <button onclick='addCart(${x.i})'>Add to Cart</button></div>`).join('')||'Koi product nahi mila';
 renderCart();renderOrders();}
function toggleWish(i){wish.has(i)?wish.delete(i):wish.add(i);
 localStorage.setItem('wishlist',JSON.stringify([...wish]));render();
 toast(wish.has(i)?'Wishlist me add ho gaya':'Wishlist se hat gaya')}
function addCart(i){cart[i]=(cart[i]||0)+1;renderCart();toast(P[i].name+' cart me add')}
function change(i,d){cart[i]+=d;if(cart[i]<=0)delete cart[i];renderCart()}
function applyCoupon(){let code=document.getElementById('coupon').value.trim().toUpperCase();
 if(code==='STUDENT10'){coupon=0.10;toast('Coupon lag gaya: 10% OFF')}
 else if(code==='FIRST20'){coupon=0.20;toast('Coupon lag gaya: 20% OFF')}
 else{coupon=0;toast('Galat coupon code')}renderCart()}
function renderCart(){
 let keys=Object.keys(cart);
 if(!keys.length){cartBox.innerHTML='<p>Cart khaali hai.</p>';return}
 let total=0;
 let rows=keys.map(i=>{let sub=P[i].price*cart[i];total+=sub;
  return `<tr><td>${P[i].icon} ${P[i].name}</td><td>Rs.${P[i].price}</td>
  <td><button class='gray' onclick='change(${i},-1)'>-</button> ${cart[i]}
  <button class='gray' onclick='change(${i},1)'>+</button></td><td>Rs.${sub}</td></tr>`}).join('');
 let disc=Math.round(total*coupon),gst=Math.round((total-disc)*0.18),grand=total-disc+gst;
 cartBox.innerHTML=`<table><tr><th>Product</th><th>Price</th><th>Qty</th><th>Subtotal</th></tr>${rows}</table>
 <div class='row' style='margin-top:12px'><input id='coupon' placeholder='Coupon code (try STUDENT10)' style='flex:1'>
 <button class='amber' onclick='applyCoupon()'>Apply Coupon</button></div>
 <p style='text-align:right;margin-top:10px'>Subtotal: Rs.${total}<br>
 Discount: - Rs.${disc}<br>GST (18%): Rs.${gst}<br>
 <b style='font-size:21px'>Total: Rs.${grand}</b></p><br>
 <div class='row'><button class='green' onclick='checkout(${grand})'>Place Order</button>
 <button class='gray' onclick='window.print()'>Print Bill</button></div>`;}
function checkout(grand){
 let id='ORD'+Date.now().toString().slice(-6);
 orderList.unshift({id:id,items:Object.keys(cart).length,total:grand,
 date:new Date().toLocaleString('en-IN'),status:'Confirmed'});
 localStorage.setItem('orders',JSON.stringify(orderList));
 cart={};coupon=0;render();toast('Order '+id+' place ho gaya! Rs.'+grand)}
function renderOrders(){
 orders.innerHTML=orderList.length?'<table><tr><th>Order ID</th><th>Items</th><th>Total</th><th>Date</th><th>Status</th></tr>'+
 orderList.map(o=>`<tr><td><b>${o.id}</b></td><td>${o.items} product</td><td>Rs.${o.total}</td>
 <td>${o.date}</td><td><span class="badge green">${o.status}</span></td></tr>`).join('')+'</table>'
 :'<p>Abhi koi order nahi hai.</p>';}
function addProduct(){if(!pn.value.trim()||!pp.value||pp.value<=0)return toast('Product name aur price bharein');
 P.push({name:pn.value,price:+pp.value,cat:pc.value,icon:'📦',rating:4.0});
 localStorage.setItem('shopProducts',JSON.stringify(P));render();
 pn.value=pp.value='';toast('Product store me add ho gaya')}
function clearDemo(){if(!confirm('Demo products hat jayenge. Apne products shuru karein?'))return;
 P=[];cart={};localStorage.setItem('shopProducts','[]');render();
 toast('Demo band ho gaya — neeche Admin se apna product add karo');
 document.getElementById('pn').scrollIntoView({behavior:'smooth',block:'center'})}
function loadDemo(){if(!confirm('Demo products wapas layein? Maujooda products demo se badal jayenge.'))return;
 localStorage.removeItem('shopProducts');location.reload()}
render();
