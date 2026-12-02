// ==========================================================
//  conexion.js — "¿Quién eres?" y código secreto compartido.
//  Una sola pantalla para los dos celulares: cada uno dice si
//  es Alejita o el Monito y escribe el mismo código.
// ==========================================================
import * as nube from './nube.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Pregunta quién es este celular (solo la primera vez). Llama a listo() cuando ya se sabe. */
export function asegurarYo(listo) {
  if (nube.yo()) { listo(); return; }
  const v = document.createElement('div'); v.className = 'conex-capa';
  v.innerHTML = `<div class="comparte"><h3>¿Quién eres?</h3>
    <p>Así sabremos quién puso cada deseo, quién decoró cada árbol y de quién es cada récord.</p>
    <div class="conex-quien">
      <button data-q="alejita"><i>🌸</i>Soy Alejita</button>
      <button data-q="monito"><i>🐵</i>Soy el Monito</button>
    </div></div>`;
  document.body.appendChild(v);
  v.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { nube.fijarYo(b.dataset.q); v.remove(); listo(); });
}

/** Pantalla de conexión: identidad + código. onCambio() se llama al conectar o desconectar. */
export function abrirConexion(onCambio = () => {}, avisar = () => {}) {
  const v = document.createElement('div'); v.className = 'conex-capa'; document.body.appendChild(v);
  function pintar() {
    const con = nube.conectado(), yo = nube.yo(), P = nube.persona(yo), O = nube.persona(nube.otro());
    v.innerHTML = `<div class="comparte"><h3>👥 Los dos juntos</h3>
      <p>Este celular es de <b style="color:${P.color}">${esc(P.nombre)} ${P.emoji}</b>.
        <a href="#" data-a="cambiar" class="conex-link">${yo ? 'cambiar' : 'elegir'}</a></p>
      ${con ? `<p>Conectados con ${esc(O.nombre)} ${O.emoji}. Lo que pongan en el pozo, la ciudad, los árboles, los récords y el álbum se ve en los dos celulares.</p>
               <p class="codigo">${esc(nube.codigoGuardado())}</p>`
            : `<p>Escriban <b>el mismo código secreto</b> en los dos celulares (una frase de 3 o 4 palabras que solo ustedes sepan).</p>
               <input type="text" id="conCodigo" maxlength="60" placeholder="ej: girasol pankeke arandano ventarron" autocomplete="off">`}
      <div class="fila">${con ? '<button class="btn-sec" data-a="salir">Dejar de compartir</button>' : '<button class="btn-oro" data-a="ir">Conectar</button>'}
      <button class="btn-sec" data-a="cerrar">Cerrar</button></div></div>`;
    v.querySelectorAll('[data-a]').forEach(b => b.onclick = async e => {
      e.preventDefault();
      const a = b.dataset.a;
      if (a === 'cerrar') v.remove();
      if (a === 'cambiar') { nube.fijarYo(nube.yo() === 'alejita' ? 'monito' : 'alejita'); pintar(); onCambio(); }
      if (a === 'salir') { nube.desconectar(); v.remove(); avisar('Ya no se comparte. Todo sigue guardado en este celular.'); onCambio(); }
      if (a === 'ir') {
        b.disabled = true; b.textContent = 'Conectando…';
        try { await nube.conectar(v.querySelector('#conCodigo').value); v.remove(); avisar('¡Conectados! Sincronizando…'); onCambio(); await nube.sincronizarTodo(); onCambio(); }
        catch (err) { b.disabled = false; b.textContent = 'Conectar'; avisar(err.message || 'No se pudo conectar'); }
      }
    });
  }
  asegurarYo(pintar);
}
