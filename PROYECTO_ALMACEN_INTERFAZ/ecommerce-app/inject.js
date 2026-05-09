const fs = require('fs');

const indexFile = 'c:\\Users\\User\\Desktop\\PROYECTOS DEV IA\\P1\\PROYECTO_ALMACEN_INTERFAZ\\almacen-app\\index.html';
const ecommerceFile = 'c:\\Users\\User\\Desktop\\PROYECTOS DEV IA\\P1\\PROYECTO_ALMACEN_INTERFAZ\\almacen-app\\ecommerce.html';
const cartFile = 'c:\\Users\\User\\Desktop\\PROYECTOS DEV IA\\P1\\PROYECTO_ALMACEN_INTERFAZ\\almacen-app\\cart.html';

let indexHtml = fs.readFileSync(indexFile, 'utf8');
const ecommerceHtml = fs.readFileSync(ecommerceFile, 'utf8');
const cartHtml = fs.readFileSync(cartFile, 'utf8');

// 1. Inject sidebar navigation
const navHtml = `
    <div class="nav-section">
      <div class="nav-label">E-Commerce</div>
      <div class="nav-item" onclick="showPage('ecommerce', this)">
        <svg class="nav-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M2 2h3l2 8h6l2-6H5" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="7" cy="13" r="1.5"/><circle cx="12" cy="13" r="1.5"/>
        </svg>
        Tienda
      </div>
      <div class="nav-item" onclick="showPage('cart', this)">
        <svg class="nav-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M3 3h10v10H3z M3 7h10"/>
        </svg>
        Mi Carrito
      </div>
    </div>
`;
indexHtml = indexHtml.replace('    </div>\r\n\r\n  </div>\r\n\r\n  <!-- Usuario en sesión -->', '    </div>\r\n\r\n' + navHtml + '\r\n  </div>\r\n\r\n  <!-- Usuario en sesión -->');
indexHtml = indexHtml.replace('    </div>\n\n  </div>\n\n  <!-- Usuario en sesión -->', '    </div>\n\n' + navHtml + '\n  </div>\n\n  <!-- Usuario en sesión -->');

// 2. Inject pages
const pagesHtml = '\n\n' + ecommerceHtml + '\n\n' + cartHtml + '\n\n  </div>\r\n  <!-- END .content -->';
indexHtml = indexHtml.replace('  </div>\r\n  <!-- END .content -->', pagesHtml);
indexHtml = indexHtml.replace('  </div>\n  <!-- END .content -->', pagesHtml);

// 3. Inject scripts
const scriptsHtml = `
<script type="module">
  import { renderEcommerce } from './js/render/ecommerceView.js';
  import { renderCart } from './js/render/cartView.js';
  
  window.renderEcommerce = renderEcommerce;
  window.renderCart = renderCart;
  
  document.addEventListener('DOMContentLoaded', () => {
    // Timeout para asegurar que app.js ya haya generado la data si era necesario
    setTimeout(() => {
      if (typeof window.renderEcommerce === 'function') window.renderEcommerce();
      if (typeof window.renderCart === 'function') window.renderCart();
    }, 100);
  });
</script>
</body>
`;
indexHtml = indexHtml.replace('</body>', scriptsHtml);

fs.writeFileSync(indexFile, indexHtml, 'utf8');
console.log('Injection successful');
