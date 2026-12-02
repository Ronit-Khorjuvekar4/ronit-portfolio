/* RONIT — Concept D · Contact form (client-side validation only — NOT connected)
   - name: required · email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ · desc: at least 10 characters · type + budget optional.
   - Errors appear under each field (aria-invalid="true", aria-describedby → message); focus moves to the first error.
   - On success, the dark panel at the top of the form thanks the visitor by name and explains that the prototype
     doesn't send anything. Production: Route Handler / Server Action + email service + server-side validation +
     spam protection (honeypot or Turnstile).
*/
(function (D) {
  'use strict';

  var MESSAGES = {
    name: 'Please add your name.',
    email: 'Please add an email address Ronit can reply to.',
    desc: 'A sentence or two about the project helps.'
  };

  D.initForm = function (root) {
    var form = root.querySelector('[data-form]');
    var done = form.querySelector('[data-form-done]');
    var nameOut = form.querySelector('[data-form-name]');

    function setError(name, msg) {
      var field = form.elements[name];
      var err = form.querySelector('#f-' + name + '-e');
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
      err.textContent = msg || '';
      err.hidden = !msg;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      function v(n) { return ((form.elements[n] && form.elements[n].value) || '').trim(); }
      var name = v('name'), email = v('email'), desc = v('desc');
      var errs = {};
      if (!name) errs.name = MESSAGES.name;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = MESSAGES.email;
      if (desc.length < 10) errs.desc = MESSAGES.desc;
      ['name', 'email', 'desc'].forEach(function (n) { setError(n, errs[n]); });
      var keys = Object.keys(errs);
      if (keys.length) { done.hidden = true; form.elements[keys[0]].focus(); return; }
      nameOut.textContent = name;
      done.hidden = false;
    });
  };
})(window.RonitD = window.RonitD || {});
