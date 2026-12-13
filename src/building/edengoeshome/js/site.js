// Eden Goes Home — tiny enhancements. Site works fully without JS.
(function () {
  // Rehearsal strip: open a photo large in a dialog (links still work without JS)
  var prints = document.querySelectorAll('.print');
  if (prints.length && window.HTMLDialogElement) {
    var dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.innerHTML = '<button type="button">Close</button><img alt="">';
    document.body.appendChild(dlg);
    var big = dlg.querySelector('img');
    dlg.querySelector('button').onclick = function () { dlg.close(); };
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target === big) dlg.close(); });
    prints.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        big.src = a.getAttribute('href');
        big.alt = a.querySelector('img').alt;
        dlg.showModal();
      });
    });
  }
})();
