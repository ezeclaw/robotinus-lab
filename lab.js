/* lab.js — medición de los experimentos del laboratorio (Robotinus, v85).
   Cada página pone <meta name="lab-exp" content="nombre-del-experimento"> y carga este archivo.
   - Cuenta la visita (anónima).
   - Elementos con data-lab="clic" o data-lab="pagar" cuentan un clic (una persona por día).
   - Un formulario con data-lab="interes" (campo email + casilla de consentimiento) guarda el interés.
   - Un elemento con data-lab="aviso" se muestra cuando alguien toca «pagar» en algo que todavía no existe. */
(function () {
  var API = "https://robotinus.com";
  var meta = document.querySelector('meta[name="lab-exp"]');
  if (!meta) return;
  var exp = meta.content;
  var ref = (new URLSearchParams(location.search).get("utm_source") || document.referrer || "").slice(0, 80);
  function evento(nombre) {
    var datos = JSON.stringify({ exp: exp, evento: nombre, ref: ref });
    if (navigator.sendBeacon) navigator.sendBeacon(API + "/lab/evento", datos);
    else fetch(API + "/lab/evento", { method: "POST", body: datos, keepalive: true });
  }
  evento("visita");
  document.querySelectorAll('[data-lab="clic"], [data-lab="pagar"]').forEach(function (el) {
    el.addEventListener("click", function () {
      evento(el.dataset.lab);
      if (el.dataset.lab === "pagar") {
        var aviso = document.querySelector('[data-lab="aviso"]');
        if (aviso) { aviso.hidden = false; aviso.scrollIntoView({ behavior: "smooth" }); }
      }
    });
  });
  document.querySelectorAll('form[data-lab="interes"]').forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = form.querySelector('input[type="email"]').value;
      var acepto = form.querySelector('input[type="checkbox"]').checked;
      var salida = form.querySelector(".lab-mensaje");
      fetch(API + "/lab/interes", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exp: exp, email: email, acepto: acepto }) })
        .then(function (r) { return r.json(); })
        .then(function (r) { if (salida) salida.textContent = r.ok ? "¡Listo! Te avisamos cuando esté disponible." : (r.error || "Revisa los datos."); })
        .catch(function () { if (salida) salida.textContent = "No pudimos guardarlo. Prueba de nuevo."; });
    });
  });
})();
