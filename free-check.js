/* General Shield — free check request form.
   The site is static, so the form cannot send email by itself.
   On submit, this builds a mailto: link addressed to GFI with the
   form fields in the body and opens the visitor's own email program.
   Nothing is sent until the visitor presses send there. */
(function () {
  'use strict';

  var form = document.getElementById('check-form');
  if (!form) { return; }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    function value(id) {
      var el = document.getElementById(id);
      return el ? el.value.trim() : '';
    }

    var lines = [
      'Business name: ' + value('business'),
      'Contact name: ' + value('contact-name'),
      'Email: ' + value('email'),
      'Website to check: ' + value('website'),
      'Notes: ' + (value('notes') || '(none)'),
      '',
      'Authorization: I confirm this is my website (or I have written permission to test it) and I authorize General Federal Industries to run a non-intrusive security check.'
    ];

    var href = 'mailto:jeffprudengficompany@gmail.com'
      + '?subject=' + encodeURIComponent('Free Shield Check Request')
      + '&body=' + encodeURIComponent(lines.join('\n'));

    window.location.href = href;

    var note = document.getElementById('form-note');
    if (note) {
      note.textContent = 'Your email program should now be open with the request ready — just press send there. If nothing opened, email us at jeffprudengficompany@gmail.com with the subject "Free Shield Check Request".';
    }
  });
})();
