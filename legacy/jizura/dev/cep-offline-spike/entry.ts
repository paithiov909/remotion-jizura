// Import order is intentional: initialize J before the production bridge modules.
import './bootstrap';
import installCEP from '../../cep/cep.js';
import installWebMCP from '../../src/13_webmcp.js';
installCEP(window.J);
installWebMCP(window.J);

window.__spike.started = true;
document.querySelector('#startup')!.textContent = 'JavaScript, CSS and asset loaded';
