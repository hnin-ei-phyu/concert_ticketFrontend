// Demo shows
var SHOWS = [
  {id:1, city:"Seoul", venue:"Jamsil Olympic Stadium", date:"2025-10-03T19:00:00", price:120, img:"img/img1.jpg", popular:true},
  {id:2, city:"Tokyo", venue:"Tokyo Dome", date:"2025-10-12T18:30:00", price:135, img:"img/img2.jpg", popular:true},
  {id:3, city:"Los Angeles", venue:"SoFi Stadium", date:"2025-11-02T19:30:00", price:149, img:"img/img3.jpg", popular:true},
  {id:4, city:"Bangkok", venue:"Rajamangala Stadium", date:"2025-11-15T19:00:00", price:99, img:"img/img4.jpg", popular:true},
  {id:5, city:"London", venue:"Wembley Stadium", date:"2025-12-05T19:30:00", price:140, img:"img/img5.jpg"},
  {id:6, city:"New York", venue:"MetLife Stadium", date:"2025-12-12T19:30:00", price:142, img:"img/img6.webp"},
  {id:7, city:"Singapore", venue:"National Stadium", date:"2026-01-10T19:00:00", price:110, img:"img/img7.jpg"},
  {id:8, city:"Sydney", venue:"Accor Stadium", date:"2026-01-25T19:00:00", price:115, img:"img/img8.jpg"}
];

var page=1, pageSize=8, current=null, cart=[];

// Helpers
function money(n){ return "$" + n.toFixed(2) }
function fmtDate(iso){ return new Date(iso).toLocaleString([], {dateStyle:"medium", timeStyle:"short"}) }
function uniqueCities(){ return [...new Set(SHOWS.map(s=>s.city))].sort() }

// Renderers
function renderPopular(){
  let el = $('#popularRow');
  let list = SHOWS.filter(s=>s.popular).slice(0,4);
  el.html(list.map(s=>`
    <div class="col-12 col-sm-6 col-lg-3">
      <div class="pop-mini">
        <img src="${s.img}" alt="popular">
        <div>
          <div class="font-weight-bold">${s.city}</div>
          <div class="small text-muted">${s.venue} • From ${money(s.price)}</div>
        </div>
      </div>
    </div>
  `).join(''));
}

function cardHTML(s){
  return `
    <div class="col-12 col-sm-6 col-lg-3 mb-4">
      <div class="card border-0 shadow-sm h-100">
        <div class="position-relative">
          <img class="card-img-top" src="${s.img}" alt="${s.city}">
          ${s.popular?'<span class="badge-popular">Popular</span>':''}
        </div>
        <div class="card-body">
          <h5 class="card-title mb-1">BTS • ${s.city}</h5>
          <div class="small text-muted">${s.venue}</div>
          <div class="small text-muted mb-2">${fmtDate(s.date)}</div>
          <div class="d-flex justify-content-between align-items-center">
            <span class="badge badge-soft-purple">From ${money(s.price)}</span>
            <button class="btn btn-warning btn-sm" data-id="${s.id}">
              <i class="fas fa-arrow-right mr-1"></i>Tickets
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function applyFilters(list){
  let q = $('#search').val().trim().toLowerCase();
  let city = $('#city').val();
  let out = list.filter(s=>{
    let matchQ = !q || s.city.toLowerCase().includes(q) || s.venue.toLowerCase().includes(q);
    let matchC = !city || s.city===city;
    return matchQ && matchC;
  });
  let sort = $('#sort').val();
  if(sort==='priceAsc') out.sort((a,b)=>a.price-b.price);
  if(sort==='priceDesc') out.sort((a,b)=>b.price-a.price);
  if(sort==='dateAsc') out.sort((a,b)=>new Date(a.date)-new Date(b.date));
  return out;
}

function renderCities(){
  let el = $('#city');
  el.html('<option value="">All cities</option>' + uniqueCities().map(c=>`<option>${c}</option>`).join(''));
}

function renderGrid(){
  let filtered = applyFilters(SHOWS);
  let slice = filtered.slice(0, page*pageSize);
  $('#eventsGrid').html(slice.map(cardHTML).join(''));
  $('#loadMore').toggle(slice.length < filtered.length);
}

function renderCart(){
  let wrap = $('#cartItems');
  if(cart.length===0){
    wrap.html(`<p class="text-center text-muted mt-5">
      <i class="fa fa-shopping-bag fa-3x d-block mb-2"></i>
      No items yet.
    </p>`);
    $('#cartTotal').text(money(0));
    $('#cart-count').text(0);
    return;
  }
  wrap.html(cart.map((it,i)=>`
    <div class="d-flex align-items-center mb-3">
      <img src="${it.img}" width="64" height="64" class="rounded mr-3" style="object-fit:cover">
      <div class="flex-grow-1">
        <div class="font-weight-bold">BTS • ${it.city}</div>
        <div class="small text-muted">${it.venue} • ${fmtDate(it.date)}</div>
        <div class="small">Qty ${it.qty} × ${money(it.price)}</div>
      </div>
      <button class="btn btn-sm btn-outline-danger" data-remove="${i}">
        <i class="fa fa-trash"></i>
      </button>
    </div>
  `).join(''));
  let total = cart.reduce((s,it)=>s+it.price*it.qty,0);
  $('#cartTotal').text(money(total));
  $('#cart-count').text(cart.length);
}

   // Remove item from cart
  $(document).on('click', '#cartItems button[data-remove]', function(){
      let index = +$(this).data('remove'); // get index
      cart.splice(index, 1);               // remove from array
      renderCart();                        // re-render cart
  });

// Interactions
$(document).on('click', 'button[data-id]', function(){
  let id = +$(this).data('id');
  current = SHOWS.find(s=>s.id===id);
  $('#modalTitle').text('BTS • ' + current.city);
  $('#modalImg').attr('src', current.img);
  $('#modalMeta').text(`${current.venue} • ${fmtDate(current.date)}`);
  $('#modalPrice').text(money(current.price));
  $('#qty').val(2);
  $('#ticketModal').modal('show');

});

$('#qtyMinus').click(()=> $('#qty').val(Math.max(1, +$('#qty').val()-1)));
$('#qtyPlus').click(()=> $('#qty').val(Math.min(10, +$('#qty').val()+1)));

$('#addToCart').click(()=>{
  if(!current) return;
  const qty = Math.max(1, Math.min(10, +$('#qty').val()||1));
  cart.push({...current, qty});
  $('#ticketModal').modal('hide');
  renderCart();
  $('#cart').collapse('show');
});

$('#search').on('keyup change', ()=>{ page=1; renderGrid(); });
$('#clearSearch').click(()=>{ $('#search').val(''); page=1; renderGrid(); });
$('#city').change(()=>{ page=1; renderGrid(); });
$('#sort').change(renderGrid);
$('#loadMore').click(() => { page++; renderGrid(); });

// Checkout button
$('#checkout').click(()=>{
    if(cart.length === 0){
        alert('Your cart is empty!');
        return;
    }
    alert('Demo checkout — connect payment later.');
    
    // Clear cart
    cart = [];
    
    // Re-render cart
  renderCart();
  
  // Optionally, close the cart sidebar
  $('#cart').collapse('hide');

});

$('#year').text(new Date().getFullYear());

// Init
renderPopular();
renderCities();
renderGrid();
renderCart();
