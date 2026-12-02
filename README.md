# Crochet con Kalis — Sitio web

Sitio de una sola página para la marca **Crochet con Kalis**. Presenta el catálogo de tops, bikinis y bolsos tejidos a mano, cuenta la historia de la marca y permite armar un pedido que se envía por WhatsApp.

Hecho con **HTML5, CSS3 y JavaScript vanilla**, sin frameworks ni paso de compilación.

---

## Índice

- [Ver el sitio localmente](#ver-el-sitio-localmente)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Datos de contacto y redes](#datos-de-contacto-y-redes)
- [Agregar o editar productos](#agregar-o-editar-productos)
- [Cambiar las fotos](#cambiar-las-fotos)
- [Carrito y pedido por WhatsApp](#carrito-y-pedido-por-whatsapp)
- [Newsletter](#newsletter)
- [Publicar el sitio](#publicar-el-sitio)
- [Personalizar el diseño](#personalizar-el-diseño)
- [Pendientes antes de publicar](#pendientes-antes-de-publicar)

---

## Ver el sitio localmente

1. Abre `index.html` con doble clic en tu navegador.

También puedes levantar un servidor local (recomendado para probar tal como quedará publicado):

```bash
# Desde la carpeta del proyecto
python -m http.server 8000
```

Luego visita `http://localhost:8000`.

> El sitio carga las tipografías Cormorant Garamond y Jost desde Google Fonts, así que necesita conexión a internet para verse exactamente igual. Las fotos son locales y funcionan sin conexión.

---

## Estructura del proyecto

```
PROYECTO DE KAREN/
├── index.html          → Toda la página (hero, tienda, sobre mí, contacto, footer, carrito)
├── css/
│   └── styles.css      → Diseño, colores, tipografías y responsive
├── js/
│   └── main.js         → Configuración, carrito, WhatsApp, buscador, filtros
├── img/
│   ├── logo.jpg
│   └── productos/      → Fotos del catálogo (7 piezas)
├── fotos/              → Fotos originales recibidas por WhatsApp (no se usan en el sitio)
└── README.md
```

Las fotos de `fotos/` son los originales. No es necesario subirlas al servidor; puedes conservarlas como respaldo o eliminarlas de la copia publicada para ahorrar espacio.

---

## Datos de contacto y redes

Todos los enlaces se controlan desde el bloque `CONFIG` al inicio de `js/main.js`:

```js
const CONFIG = {
  whatsapp: "5350100149",          // número sin +, espacios ni guiones
  email: "hola@crochetconkalis.com",
  instagram: "https://www.instagram.com/",
  pinterest: "https://www.pinterest.com/",
  facebook: "https://www.facebook.com/"
};
```

Al cambiar un valor, se actualizan automáticamente:

- Los botones de WhatsApp (contacto, tarjeta de preguntas y botón flotante).
- El correo de contacto.
- Los iconos de redes del contacto y del pie de página.

**Importante:** el número de WhatsApp debe ir solo con dígitos y código de país (ejemplo: `5350100149`). El enlace final será `https://wa.me/5350100149`.

Si cambias el número, no hace falta tocar el HTML: `js/main.js` reescribe los enlaces al cargar. Los `href` escritos en `index.html` son solo el respaldo para cuando JavaScript está desactivado.

---

## Agregar o editar productos

Cada producto es un bloque `<article class="product-card">` dentro de la sección `#tienda` en `index.html`:

```html
<article class="product-card reveal"
         data-id="top-girasol"
         data-name="Top Halter Girasol"
         data-price="26"
         data-category="tops"
         data-image="img/productos/top-girasol.jpg">
  <span class="badge">Nuevo</span>
  <figure>
    <img src="img/productos/top-girasol.jpg"
         alt="Top halter tejido a crochet color café con girasoles"
         width="1080" height="1080" loading="lazy">
  </figure>
  <div class="product-body">
    <h3>Top Halter Girasol</h3>
    <p class="price">$26.00 <small>USD</small></p>
    <button class="btn btn-dark add-btn" data-add="top-girasol">
      Agregar al carrito
    </button>
  </div>
</article>
```

Para editarlo o duplicarlo, cambia:

| Parte | Qué significa |
| --- | --- |
| `data-id` | Identificador único. Debe coincidir con `data-add` del botón y con el `data-goto` de la búsqueda. |
| `data-name` | Nombre que aparece en el carrito y en el mensaje de WhatsApp. |
| `data-price` | Precio en USD, solo números (ej. `26` o `26.50`). |
| `data-category` | `tops`, `bikinis` o `bolsos`. Controla los filtros. |
| `data-image` | Ruta de la foto que usa el buscador. |
| `data-add` | Debe ser igual al `data-id`. |
| `<h3>` | Título visible en la tarjeta. |
| `.price` | Precio visible. Puedes usar `<del>$42.00</del>` para mostrar un precio anterior. |
| `.badge` | Opcional: `Nuevo`, `Más vendido`, `Oferta`… Si no lo quieres, borra esa línea. |

El **buscador** y los **filtros** leen los productos directamente del HTML, así que una tarjeta nueva queda disponible en ambos automáticamente.

La tarjeta de preguntas (`<aside class="cta-card">`) también forma parte de la cuadrícula. Puedes moverla de posición o eliminarla sin afectar el resto.

### Precios

Los precios se muestran en dólares (`USD`) y el carrito los formatea con dos decimales. Para cambiar la moneda habría que ajustar la función `money()` en `js/main.js` y los textos del HTML.

---

## Cambiar las fotos

1. Guarda la foto nueva en `img/productos/`.
2. Actualiza el `src` de la imagen y el `data-image` de la tarjeta.
3. Actualiza el `alt` con una descripción real de la pieza (importante para accesibilidad y Google).

Recomendaciones:

- Formato cuadrado (**1:1**), mínimo **1000 × 1000 px**. La tarjeta recorta con `object-fit: cover`.
- Para que toda la pieza se vea, deja aire alrededor del producto en la foto original.
- Exporta en JPG de buena calidad. Las fotos actuales pesan entre 53 y 135 KB, un tamaño ideal.
- Si quieres mantener el mismo nombre de archivo, solo reemplaza el archivo y no cambies el HTML.

El logo está en `img/logo.jpg` y se usa en el encabezado, el pie y la sección “Sobre mí”.

---

## Carrito y pedido por WhatsApp

- El carrito se guarda en el navegador con `localStorage` (clave `kalis_cart_v1`), así que no se pierde al recargar la página.
- El cliente puede aumentar, disminuir o quitar productos desde el panel lateral.
- Al pulsar **“Finalizar pedido por WhatsApp”**, se abre WhatsApp con un mensaje ya escrito:

```
¡Hola Crochet con Kalis! 👋
Quiero hacer este pedido:

• 2 × Bikini Crochet Blanco — $64.00 USD
• 1 × Bolso Girasol — $35.00 USD

Total: $99.00 USD

¿Me confirmas disponibilidad y envío? ¡Gracias!
```

- No hay pasarela de pago: el pedido se coordina por WhatsApp, tal como se definió.
- Para vaciar el carrito en tus pruebas, abre la consola del navegador y ejecuta `localStorage.removeItem("kalis_cart_v1")`, o elimina los productos desde el panel.

Si más adelante quieres cobrar en línea, se puede integrar Stripe, PayPal o Mercado Pago, pero requiere backend o enlaces de pago externos.

---

## Newsletter

El formulario del pie de página **valida el correo y muestra el mensaje de agradecimiento, pero todavía no guarda los correos en ningún servicio**. Es una demostración visual.

Para conectarlo, edita `handleNewsletter()` en `js/main.js` y envía el correo a tu plataforma. Ejemplo con [Formspree](https://formspree.io/):

```js
async function handleNewsletter(event) {
  event.preventDefault();
  const email = newsletterEmail.value.trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    newsletterMsg.textContent = "Escribe un correo electrónico válido.";
    newsletterMsg.classList.add("is-error");
    return;
  }

  try {
    await fetch("https://formspree.io/f/TU_ID", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email })
    });

    newsletterMsg.classList.remove("is-error");
    newsletterMsg.textContent = "¡Gracias! Pronto recibirás nuestras novedades.";
    newsletterForm.reset();
  } catch (error) {
    newsletterMsg.textContent = "No pudimos registrar tu correo. Inténtalo de nuevo.";
    newsletterMsg.classList.add("is-error");
  }
}
```

Alternativas: Mailchimp, Brevo, Google Forms o un Google Apps Script. Cualquiera que acepte un `POST` sirve.

---

## Publicar el sitio

No hay que compilar nada: se sube la carpeta tal cual.

### Netlify (la forma más rápida)

1. Entra a [app.netlify.com/drop](https://app.netlify.com/drop).
2. Arrastra la carpeta del proyecto.
3. Netlify te da una URL temporal; desde ahí puedes conectar tu dominio.

### Vercel

1. Crea un proyecto y elige “Other” como framework.
2. Sube la carpeta o conéctala desde GitHub.
3. No necesita comando de build ni carpeta de salida especial.

### GitHub Pages

1. Sube el proyecto a un repositorio.
2. Ve a **Settings → Pages**.
3. Selecciona la rama `main` y la carpeta `/ (root)`.

### Hosting tradicional (cPanel, Hostinger, etc.)

1. Comprime `index.html`, `css/`, `js/` e `img/`.
2. Súbelos a `public_html`.
3. Verifica que `index.html` quede en la raíz.

### Antes de publicar

- Cambia el correo y las redes placeholder en `CONFIG`.
- Actualiza `og:image` en `index.html` con una URL absoluta (ej. `https://tudominio.com/img/productos/top-girasol.jpg`); algunas redes sociales no aceptan rutas relativas.
- Añade tu dominio real en `og:url` si quieres mejorar cómo se comparte el enlace.
- Comprueba los enlaces de WhatsApp desde el teléfono.
- Si no vas a usar la carpeta `fotos/`, no la subas.

---

## Personalizar el diseño

Los colores y medidas principales están como variables CSS al inicio de `css/styles.css`:

```css
:root {
  --rose: #b08384;
  --brown: #3d2320;
  --cream: #f7eadf;
  --paper: #fff9f3;
  --gold: #b98a4b;
  ...
}
```

Cambiando esos valores se ajusta toda la paleta (encabezado, botones, fondos, detalles). Las tipografías se cargan en el `<head>` de `index.html`; si quieres otras, reemplaza el enlace de Google Fonts y las familias en el CSS.

El sitio es responsive y está probado en:

- Escritorio amplio (1440 px).
- Portátil (1000–1200 px).
- Móvil real (390 px): menú desplegable, cuadrícula de una columna, carrito a pantalla completa y buscador.

Incluye navegación por teclado, foco atrapado en el carrito/buscador, textos `alt`, `aria-label` y respeto por `prefers-reduced-motion`.

---

## Pendientes antes de publicar

Estos datos siguen siendo genéricos y debes reemplazarlos por los reales:

- [ ] Correo electrónico definitivo (`CONFIG.email`).
- [ ] Enlaces de Instagram, Pinterest y Facebook (`CONFIG`).
- [ ] Texto de “Sobre mí” si Kalis quiere contar su historia con sus propias palabras.
- [ ] Revisar precios y disponibilidad de las 7 piezas.
- [ ] Conectar el newsletter a un servicio real (opcional).
- [ ] Añadir dominio y `og:image` absoluta.
- [ ] Decidir si se mantiene el botón de cuenta (“próximamente”) o se elimina.

---

Hecho con dedicación para **Crochet con Kalis** · 2026
