/* Hearth — routing and wiring. Hash routes pick a page, forms and buttons
   change the household's data, and every change re-renders the page.
   No network, no framework. */
'use strict';

(function () {
  var H = window.Hearth;
  var mount = document.getElementById('app');

  function readRoute() {
    var raw = (window.location.hash || '#/dashboard').replace(/^#\/?/, '');
    var split = raw.split('?');
    var page = split[0] || 'dashboard';
    var query = {};
    if (split[1]) {
      split[1].split('&').forEach(function (pair) {
        var kv = pair.split('=');
        if (kv[0]) query[kv[0]] = decodeURIComponent(kv[1] || '');
      });
    }
    return { page: page, query: query };
  }

  function render() {
    var route = readRoute();
    var view = window.HearthViews[route.page] || window.HearthViews.dashboard;
    var out = view(route.query);
    /* Typing in the transaction search re-renders the page through the
       hash, which replaces the search box itself: remember whether it had
       focus (and where the caret was) and hand focus back afterwards,
       so typing a whole word works instead of one letter at a time. */
    var searchWasFocused = document.activeElement && document.activeElement.id === 'tx-search';
    var caretAt = searchWasFocused ? document.activeElement.selectionStart : 0;
    mount.innerHTML = out.html;
    document.querySelectorAll('[data-nav]').forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('data-nav') === route.page);
    });
    if (searchWasFocused) {
      var search = document.getElementById('tx-search');
      if (search) {
        search.focus();
        try { search.setSelectionRange(caretAt, caretAt); } catch (err) { /* ignore */ }
      }
    }
    if (out.after) out.after();
    window.scrollTo(0, 0);
  }

  /* The add-transaction form on the Transactions page. */
  function bindAddTransaction() {
    var form = document.getElementById('add-tx');
    if (!form) return;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var amount = parseFloat(document.getElementById('tx-amount').value);
      var direction = document.getElementById('tx-kind').value;
      var picked = document.getElementById('tx-cat').value;
      if (!amount || amount <= 0) return;
      H.addTransaction({
        date: document.getElementById('tx-date').value || '2026-11-25',
        payee: document.getElementById('tx-payee').value.trim(),
        category: direction === 'in' ? 'income' : picked,
        amount: direction === 'in' ? amount : -amount
      });
      render();
    });
  }

  /* Search box and category filter on the Transactions page. They work
     through the hash, so a filtered view is a link you can share. */
  function bindTransactionTools() {
    var search = document.getElementById('tx-search');
    var filter = document.getElementById('tx-filter');
    function jump() {
      var cat = filter ? filter.value : 'all';
      var q = search ? search.value : '';
      window.location.hash = '#/transactions?cat=' + encodeURIComponent(cat) +
        '&q=' + encodeURIComponent(q);
    }
    if (search) search.addEventListener('input', jump);
    if (filter) filter.addEventListener('change', jump);
  }

  /* The new-goal form on the Goals page. */
  function bindAddGoal() {
    var form = document.getElementById('add-goal');
    if (!form) return;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var name = document.getElementById('goal-name').value.trim();
      var target = parseFloat(document.getElementById('goal-target').value);
      if (!name || !target || target <= 0) return;
      H.addGoal(name, target);
      render();
    });
  }

  function bindPageForms() {
    bindAddTransaction();
    bindTransactionTools();
    bindAddGoal();
  }

  /* One delegated handler for every button that changes data. The two
     money questions use window.prompt, because the site ships no dialog
     library of its own. */
  document.addEventListener('click', function (event) {
    var button = event.target.closest('[data-del-tx],[data-edit-target],[data-add-goal],[data-toggle-bill]');
    if (!button) return;

    if (button.hasAttribute('data-del-tx')) {
      if (window.confirm('Remove this transaction?')) {
        H.removeTransaction(Number(button.getAttribute('data-del-tx')));
        render();
      }
      return;
    }

    if (button.hasAttribute('data-edit-target')) {
      var categoryId = button.getAttribute('data-edit-target');
      var cat = H.category(categoryId);
      var answer = window.prompt('Monthly target for ' + cat.name + ' ($):', String(cat.target));
      if (answer === null) return;
      var target = parseFloat(answer);
      if (!isNaN(target) && target >= 0) {
        H.setTarget(categoryId, target);
        render();
      }
      return;
    }

    if (button.hasAttribute('data-add-goal')) {
      var goalId = button.getAttribute('data-add-goal');
      var amountText = window.prompt('Add how much to this goal ($)?', '50');
      if (amountText === null) return;
      var amount = parseFloat(amountText);
      if (!isNaN(amount) && amount > 0) {
        H.addToGoal(goalId, amount);
        render();
      }
      return;
    }

    if (button.hasAttribute('data-toggle-bill')) {
      H.toggleBill(button.getAttribute('data-toggle-bill'));
      render();
    }
  });

  /* The reset link in the footer. */
  document.getElementById('reset-data').addEventListener('click', function () {
    if (window.confirm('Reset Hearth to the Rivera household’s November records? Your edits will be lost.')) {
      H.reset();
      render();
    }
  });

  window.addEventListener('hashchange', function () {
    render();
    bindPageForms();
  });

  render();
  bindPageForms();
})();
