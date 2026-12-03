// ================================================
// FLUJO DE PEDIDO IMPERIOWATCH
// El pedido se confirma por Instagram. Este formulario
// prepara el mensaje con los datos y lo copia al portapapeles.
// ================================================
(function () {
  const accion = document.getElementById("pedido-accion");
  const productBox = document.getElementById("pedido-producto");
  if (!accion || !productBox) return;

  const params = new URLSearchParams(window.location.search);
  const producto = getProducto(params.get("producto")) || PRODUCTOS[0];
  const opcion = params.get("opcion") || producto.tallas?.[0] || "—";
  const INSTAGRAM_URL = "https://www.instagram.com/imperiowatchesp/";

  productBox.innerHTML = `
    <img src="${producto.imagen}" alt="${producto.nombre}">
    <div><span class="cat">${producto.categoria}</span><h2>${producto.nombre}</h2><p>${opcion}</p><strong>${formatPrecio(producto.precio)}</strong></div>
  `;

  // Si el drop cierra con la página abierta, se oculta el botón
  let avisoNoDisponibleEl = null;
  function bloquearPedidoSiNoDisponible() {
    if (puedeComprarse(producto)) return false;
    accion.hidden = true;
    const info = avisoNoDisponible(producto);
    if (!avisoNoDisponibleEl) {
      avisoNoDisponibleEl = document.createElement("div");
      avisoNoDisponibleEl.className = "order-agotado";
      avisoNoDisponibleEl.setAttribute("role", "status");
      accion.parentNode.insertBefore(avisoNoDisponibleEl, accion);
    }
    avisoNoDisponibleEl.innerHTML = `
      <h2>${info.titulo}</h2>
      <p><strong>${producto.nombre}</strong>. ${info.texto}</p>
      <a class="btn instagram-btn" href="catalogo.html">Ver catálogo</a>`;
    return true;
  }

  if (bloquearPedidoSiNoDisponible()) return;

  const vigilarDisponibilidad = window.setInterval(() => {
    if (bloquearPedidoSiNoDisponible())
      window.clearInterval(vigilarDisponibilidad);
  }, 1000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && bloquearPedidoSiNoDisponible())
      window.clearInterval(vigilarDisponibilidad);
  });

  const mensaje = `Hola, quiero hacer un pedido en IMPERIOWATCH.\n\nProducto: ${producto.nombre}\nOpción: ${opcion}\nPrecio: ${formatPrecio(producto.precio)}\n\nMétodo de pago: Contra reembolso`;

  async function copiarMensaje() {
    try {
      await navigator.clipboard.writeText(mensaje);
      return true;
    } catch (e) {
      const area = document.createElement("textarea");
      area.value = mensaje;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    }
  }

  const btnInstagram = document.getElementById("open-instagram");
  const btnCopiar = document.getElementById("copy-again");
  const textoOriginal = btnInstagram.innerHTML;

  btnInstagram.addEventListener("click", async () => {
    if (bloquearPedidoSiNoDisponible()) return;
    // Se abre Instagram en el mismo gesto del clic para que el navegador no lo bloquee
    const copia = copiarMensaje();
    window.open(INSTAGRAM_URL, "_blank", "noopener");
    const ok = await copia;
    document.getElementById("success-text").textContent = ok
      ? "Mensaje copiado. Pégalo en nuestro chat de Instagram y te pedimos allí los datos de envío."
      : "No pudimos copiarlo solo. Pulsa “Copiar mensaje otra vez” o escríbenos el producto en el chat.";
  });

  btnCopiar.addEventListener("click", async () => {
    const ok = await copiarMensaje();
    btnCopiar.textContent = ok ? "¡Mensaje copiado ✓" : "No se pudo copiar";
    setTimeout(() => (btnCopiar.textContent = "Copiar mensaje otra vez"), 2200);
  });
})();
