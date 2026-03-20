// main.js - Lógica interactiva de la tienda

// ==========================================
// 1. LÓGICA DEL CARRITO (Sidebar Interactivo y Estado)
// ==========================================
let carritoItems = JSON.parse(localStorage.getItem('aurea_carrito_items')) || [];

const elementoContador = document.getElementById('carrito-contador');
const sidebarCarrito = document.getElementById('sidebar-carrito');
const btnAbrirCarrito = document.getElementById('abrir-carrito');
const btnCerrarCarrito = document.getElementById('btn-cerrar-carrito');
const contenedorListaItems = document.getElementById('carrito-lista-items');
const spanTotalPrecio = document.getElementById('carrito-total-precio');
const btnPagarWhatsApp = document.getElementById('btn-pagar-whatsapp');

function renderizarCarrito() {
    if (elementoContador) elementoContador.innerText = carritoItems.length;
    localStorage.setItem('aurea_carrito_items', JSON.stringify(carritoItems));

    if (!contenedorListaItems) return; 
    
    contenedorListaItems.innerHTML = '';
    let total = 0;

    if (carritoItems.length === 0) {
        contenedorListaItems.innerHTML = '<p style="text-align:center; color:#888; margin-top:50px;">Tu carrito está vacío.</p>';
        spanTotalPrecio.innerText = "$0 COP";
        return;
    }

    carritoItems.forEach((item, index) => {
        total += item.precio;
        const itemDiv = document.createElement('div');
        itemDiv.className = 'item-en-carrito';
        itemDiv.innerHTML = `
            <div>
                <p style="font-weight:bold; font-size:14px;">${item.nombre}</p>
                <p style="color:var(--color-dorado); font-size:14px;">$${item.precio.toLocaleString('es-CO')} COP</p>
            </div>
            <button class="btn-eliminar-item" data-index="${index}">✖</button>
        `;
        contenedorListaItems.appendChild(itemDiv);
    });

    spanTotalPrecio.innerText = `$${total.toLocaleString('es-CO')} COP`;

    document.querySelectorAll('.btn-eliminar-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = e.target.getAttribute('data-index');
            carritoItems.splice(idx, 1);
            renderizarCarrito();
        });
    });
}

renderizarCarrito();

if (btnAbrirCarrito && sidebarCarrito && btnCerrarCarrito) {
    btnAbrirCarrito.addEventListener('click', (e) => {
        e.preventDefault();
        sidebarCarrito.classList.add('abierto');
    });
    btnCerrarCarrito.addEventListener('click', () => {
        sidebarCarrito.classList.remove('abierto');
    });
}

const botonesComprar = document.querySelectorAll('.btn-comprar');
botonesComprar.forEach(boton => {
    boton.addEventListener('click', (evento) => {
        // En modo Editor, el nombre y precio pudieron cambiar en el HTML
        const tarjeta = evento.target.closest('.tarjeta-producto');
        let nombreProducto = boton.getAttribute('data-nombre');
        let precioProducto = parseInt(boton.getAttribute('data-precio'));

        if (tarjeta) {
            // Prioridad a lo que dice visualmente por si el admin lo editó (título de h4)
            const h4 = tarjeta.querySelector('h4');
            if (h4) nombreProducto = h4.innerText;
            
            // Prioridad al precio visual (se parsea quitando símbolos, puntos y " COP")
            const pPrecio = tarjeta.querySelector('.precio');
            if (pPrecio) {
                // regex que solo extraiga los dígitos
                const extractNum = pPrecio.innerText.replace(/\D/g,'');
                if(extractNum) precioProducto = parseInt(extractNum);
            }
        }

        carritoItems.push({ nombre: nombreProducto, precio: precioProducto });
        renderizarCarrito();
        if (sidebarCarrito) sidebarCarrito.classList.add('abierto');
    });
});

if (btnPagarWhatsApp) {
    btnPagarWhatsApp.addEventListener('click', () => {
        if (carritoItems.length === 0) {
            alert("Tu carrito está vacío.");
            return;
        }

        let total = carritoItems.reduce((sum, item) => sum + item.precio, 0);
        let mensaje = "Hola, estoy interesado en comprar los siguientes productos de la joyería AUREA:%0A";
        
        carritoItems.forEach(item => {
            mensaje += `- ${item.nombre} ($${item.precio.toLocaleString('es-CO')} COP)%0A`;
        });
        
        mensaje += `%0A*Total Estimado: $${total.toLocaleString('es-CO')} COP*%0A¿Me pueden confirmar disponibilidad?`;
        
        // NÚMERO ESTABLECIDO POR EL USUARIO Y FORMATO INTERNACIONAL CORRECTO
        const telefono = "573243042134";
        const urlWhatsapp = `https://wa.me/${telefono}?text=${mensaje}`;
        window.open(urlWhatsapp, '_blank');
    });
}

// ==========================================
// 2. LÓGICA DEL BANNER PROMOCIONAL ROTATIVO
// ==========================================
const banner = document.getElementById('promo-banner');
if (banner) {
    const promociones = [
        "🔥 ENVÍOS GRATIS A TODO EL PAÍS POR COMPRAS SUPERIORES A $200.000 COP 🔥",
        "💎 15% DE DESCUENTO EN TU PRIMERA COMPRA CON EL CÓDIGO: AUREA15 💎",
        "⚡ OFERTAS FLASH: HASTA 30% OFF SOLO POR HOY ⚡"
    ];
    let promoActual = 0;
    
    setInterval(() => {
        promoActual++;
        if (promoActual >= promociones.length) promoActual = 0;
        
        banner.style.opacity = 0;
        setTimeout(() => {
            banner.innerText = promociones[promoActual];
            banner.style.opacity = 1;
        }, 500); 
    }, 5000);
}

// ==========================================
// 3. LÓGICA DEL MODAL DE INICIO DE SESIÓN
// ==========================================
window.addEventListener('load', () => {
    const modalLogin = document.getElementById('modal-login');
    const btnAbrirLogin = document.getElementById('btn-abrir-login');
    const btnCerrarLogin = document.getElementById('cerrar-modal');

    if (btnAbrirLogin && modalLogin && btnCerrarLogin) {
        btnAbrirLogin.addEventListener('click', (e) => {
            e.preventDefault(); 
            modalLogin.style.display = "flex";
        });

        btnCerrarLogin.addEventListener('click', () => {
            modalLogin.style.display = "none";
        });

        window.addEventListener('click', (evento) => {
            if (evento.target === modalLogin) {
                modalLogin.style.display = "none";
            }
        });
    }
});

// ==========================================
// 4. EDITOR GLOBAL INTELIGENTE (CMS AUTO-DETECTABLE)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    const pathname = window.location.pathname.split('/').pop() || 'index.html';
    
    // Identificar automáticamente los elementos que podemos editar (textos y las imágenes de productos)
    const elementosTexto = document.querySelectorAll('h1, h2, h3, h4, p');
    const elementosImagen = document.querySelectorAll('img');

    // Asignar IDs únicos a cada uno estructurados según la página y su índice en el árbol DOM
    elementosTexto.forEach((el, index) => el.setAttribute('data-cms-id', `${pathname}_texto_${index}`));
    elementosImagen.forEach((el, index) => el.setAttribute('data-cms-id', `${pathname}_img_${index}`));

    // ====== RECUPERAR DATOS DEL LOCALSTORAGE ======
    const datosGuardados = JSON.parse(localStorage.getItem('aurea_cms_data')) || {};
    
    elementosTexto.forEach(el => {
        const _id = el.getAttribute('data-cms-id');
        if (datosGuardados[_id]) el.innerHTML = datosGuardados[_id]; // innerHTML por si incluyen código HTML como la del `<del>` precio
    });
    elementosImagen.forEach(el => {
        const _id = el.getAttribute('data-cms-id');
        if (datosGuardados[_id]) el.src = datosGuardados[_id];
    });


    // ====== LÓGICA AL PRESIONAR EL BOTÓN ======
    const btnAdmin = document.getElementById('btn-admin');
    
    if (btnAdmin) {
        btnAdmin.addEventListener('click', () => {
            const clave = prompt("🔐 Acceso CMS Global (Motor Multimedia).\nIntroduce la clave secreta:");
            if (clave === "1234") {
                alert("✅ ¡Estás en Modo Editor Experto!\n- TEXTOS: Haz clic en CUALQUIER texto (incluyendo títulos y precios) en pantalla para editarlo en vivo.\n- IMÁGENES: Haz DOBLE CLIC sobre cualquier foto para cambiar tu URL e ingresarla desde internet u otra carpeta.\nAl finalizar clica el botón enorme verde debajo de la pantalla 'GUARDAR TODO'.");
                
                // TEXTOS ON
                elementosTexto.forEach(el => {
                    el.contentEditable = "true";
                    el.style.border = "1px dashed var(--color-dorado)";
                    el.style.padding = "2px";
                    el.style.backgroundColor = "rgba(255, 255, 255, 0.05)";
                    el.style.minHeight = "20px";
                });

                // FOTOS ON
                elementosImagen.forEach(el => {
                    el.style.border = "3px dashed #00ffff";
                    el.style.cursor = "pointer";
                    // Alerta hover opcional
                    el.title = "Doble clic para cambiar Source";

                    el.addEventListener('dblclick', function cambiarImg() {
                        const nuevaUrl = prompt("Pega de manera exacta el nuevo enlace (URL) de la imagen:", el.src);
                        if (nuevaUrl) el.src = nuevaUrl;
                    });
                });

                // BOTÓN FLOTANTE PARA GUARDAR
                const btnFloatGuardar = document.createElement('button');
                btnFloatGuardar.innerText = "💾 GUARDAR TODO";
                btnFloatGuardar.style.cssText = "position:fixed; bottom:30px; left:50%; transform:translateX(-50%); z-index:9999; background:#4CAF50; color:#fff; border:none; padding:15px 40px; font-weight:bold; font-size:20px; border-radius:40px; cursor:pointer; box-shadow: 0 10px 40px rgba(0,0,0,0.8); transition: transform 0.2s;";
                
                btnFloatGuardar.onmouseover = () => btnFloatGuardar.style.transform = "translateX(-50%) scale(1.05)";
                btnFloatGuardar.onmouseout = () => btnFloatGuardar.style.transform = "translateX(-50%) scale(1)";

                document.body.appendChild(btnFloatGuardar);
                btnAdmin.style.display = "none";

                btnFloatGuardar.addEventListener('click', () => {
                    const state = JSON.parse(localStorage.getItem('aurea_cms_data')) || {};
                    // Salvamos el contenido innerHTML
                    elementosTexto.forEach(el => { state[el.getAttribute('data-cms-id')] = el.innerHTML; });
                    // Salvamos atributos .src limpios de espacios
                    elementosImagen.forEach(el => { state[el.getAttribute('data-cms-id')] = el.src.trim(); });

                    localStorage.setItem('aurea_cms_data', JSON.stringify(state));
                    alert("✅ Todos los cambios se han propagado e inyectado globalmente en su propio estado. ¡Rediseño guardado impecablemente!");
                    location.reload(); 
                });
            } else {
                alert("❌ Clave incorrecta.");
            }
        });
    }
});
