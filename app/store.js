/* Hearth — the household's live state.
   Starts from the seed records in data.js. The moment anyone changes
   anything — a new purchase, a moved target, a paid bill — the whole state
   is saved to this browser's localStorage, so a reload picks up where the
   household left off. Nothing is ever sent anywhere. */
'use strict';

(function () {
  var STORAGE_KEY = 'hearth-budget-v1';
  var usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  function deepCopy(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function readSaved() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.categories)) return null;
      return parsed;
    } catch (err) {
      /* Storage off or corrupted: the seed is the fallback. */
      return null;
    }
  }

  var state = readSaved() || deepCopy(window.HEARTH_SEED);

  function persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) { /* storage full or off — the page still works in memory */ }
  }

  function resetAll() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (err) { /* ignore */ }
    state = deepCopy(window.HEARTH_SEED);
  }

  function money(amount) {
    return usd.format(amount);
  }

  function moneySigned(amount) {
    return (amount < 0 ? '−' : '+') + usd.format(Math.abs(amount));
  }

  function findCategory(id) {
    for (var i = 0; i < state.categories.length; i++) {
      if (state.categories[i].id === id) return state.categories[i];
    }
    return null;
  }

  /* Money spent per category, from the transactions alone. */
  function spentByCategory() {
    var spent = {};
    state.categories.forEach(function (c) { spent[c.id] = 0; });
    state.transactions.forEach(function (t) {
      if (t.category === 'income') return;
      if (spent[t.category] === undefined) return;
      spent[t.category] += -t.amount;
    });
    return spent;
  }

  /* The month's headline figures, all added up from the rows. */
  function totals() {
    var income = 0;
    var spent = 0;
    state.transactions.forEach(function (t) {
      if (t.category === 'income') income += t.amount;
      else spent += -t.amount;
    });
    var budgeted = 0;
    state.categories.forEach(function (c) { budgeted += c.target; });
    var saved = spentByCategory().savings || 0;
    return {
      income: income,
      spent: spent,
      left: income - spent,
      budgeted: budgeted,
      toAssign: income - budgeted,
      savingsRate: income > 0 ? saved / income : 0
    };
  }

  function highestId(list) {
    var top = 0;
    list.forEach(function (item) {
      if (item.id > top) top = item.id;
    });
    return top;
  }

  function byDateThenId(a, b) {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    return a.id - b.id;
  }

  function addTransaction(entry) {
    entry.id = highestId(state.transactions) + 1;
    state.transactions.push(entry);
    state.transactions.sort(byDateThenId);
    persist();
    return entry;
  }

  function removeTransaction(id) {
    state.transactions = state.transactions.filter(function (t) { return t.id !== id; });
    persist();
  }

  function setTarget(categoryId, target) {
    var c = findCategory(categoryId);
    if (!c) return;
    c.target = Math.max(0, Math.round(target * 100) / 100);
    persist();
  }

  function addToGoal(goalId, amount) {
    for (var i = 0; i < state.goals.length; i++) {
      if (state.goals[i].id !== goalId) continue;
      state.goals[i].saved = Math.round((state.goals[i].saved + amount) * 100) / 100;
      persist();
      return state.goals[i];
    }
    return null;
  }

  function addGoal(name, target) {
    var goal = {
      id: 'goal-' + Date.now(),
      name: name,
      note: 'Added by the household.',
      saved: 0,
      target: target
    };
    state.goals.push(goal);
    persist();
    return goal;
  }

  function toggleBill(billId) {
    for (var i = 0; i < state.bills.length; i++) {
      if (state.bills[i].id !== billId) continue;
      state.bills[i].paid = !state.bills[i].paid;
      persist();
      return state.bills[i];
    }
    return null;
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  var MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function prettyDate(isoDate) {
    var parts = isoDate.split('-');
    return MONTH_SHORT[Number(parts[1]) - 1] + ' ' + Number(parts[2]);
  }

  window.Hearth = {
    state: state,
    save: persist,
    reset: resetAll,
    money: money,
    moneySigned: moneySigned,
    esc: escapeHtml,
    prettyDate: prettyDate,
    category: findCategory,
    spentByCategory: spentByCategory,
    totals: totals,
    addTransaction: addTransaction,
    removeTransaction: removeTransaction,
    setTarget: setTarget,
    addToGoal: addToGoal,
    addGoal: addGoal,
    toggleBill: toggleBill
  };
})();
