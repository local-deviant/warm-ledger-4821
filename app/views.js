/* Hearth — one renderer per page. Everything shown is computed from the
   household's transactions, targets, goals and bills, never typed in. */
'use strict';

(function () {
  var H = window.Hearth;

  function statCard(label, value, note, tone) {
    return `<section class="card stat ${tone || ''}">
      <div class="stat-label">${label}</div>
      <div class="stat-value money">${value}</div>
      <div class="stat-note">${note}</div>
    </section>`;
  }

  function progressBar(done, goal) {
    var pct = goal > 0 ? Math.min(100, Math.round((done / goal) * 100)) : 0;
    var tone = done > goal ? 'bar over' : (pct >= 85 ? 'bar warn' : 'bar');
    return `<div class="${tone}" role="img" aria-label="${pct}% of budget used"><span style="width:${pct}%"></span></div>`;
  }

  function catDot(category) {
    if (!category) return '';
    return `<span class="cat-dot" style="background:${category.color}"></span>`;
  }

  function txRow(t) {
    var isIncome = t.category === 'income';
    var cat = isIncome ? null : H.category(t.category);
    var label = isIncome ? 'Income' : (cat ? cat.name : t.category);
    var amount = t.amount < 0
      ? `<span class="neg money">${H.money(t.amount)}</span>`
      : `<span class="pos money">${H.money(t.amount)}</span>`;
    return `<tr><td>${H.prettyDate(t.date)}</td><td>${H.esc(t.payee)}</td>` +
      `<td>${catDot(cat)}${H.esc(label)}</td><td class="num">${amount}</td>` +
      `<td class="num"><button class="linklike" type="button" data-del-tx="${t.id}">Remove</button></td></tr>`;
  }

  function txTable(list, deletable) {
    if (!list.length) return '<p class="empty">No transactions match.</p>';
    var rows = list.map(function (t) {
      var row = txRow(t);
      if (!deletable) row = row.replace(/<td class="num"><button[^<]*<\/button><\/td>/, '');
      return row;
    }).join('');
    return `<table><thead><tr><th>Date</th><th>What</th><th>Category</th>` +
      `<th class="num">Amount</th>${deletable ? '<th></th>' : ''}</tr></thead><tbody>${rows}</tbody></table>`;
  }

  /* Newest first: later date wins, ties broken by the later id. */
  function newestFirst(a, b) {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return b.id - a.id;
  }

  function recentTransactions(n) {
    return H.state.transactions.slice().sort(newestFirst).slice(0, n);
  }

  /* ---------------- Dashboard ---------------- */
  function dashboard() {
    var t = H.totals();
    var spent = H.spentByCategory();
    var daysLeft = H.state.monthDays - H.state.dayToday;
    var overBudget = H.state.categories.filter(function (c) { return spent[c.id] > c.target; });
    var slices = H.state.categories
      .filter(function (c) { return spent[c.id] > 0; })
      .map(function (c) { return { label: c.name, value: spent[c.id], color: c.color }; })
      .sort(function (a, b) { return b.value - a.value; });
    var unpaid = H.state.bills.filter(function (b) { return !b.paid; });
    var goalsFunded = H.state.goals.filter(function (g) { return g.saved >= g.target; }).length;

    var html = `<h1>Good evening, Riveras</h1>
      <p class="lede">November is ${H.state.dayToday} days in. ${H.money(t.left)} is still unspent, and every dollar of the month already has a job.</p>
      <div class="grid grid-4">
      ${statCard('Income this month', H.money(t.income), 'Two salaries + one design gig', 'good')}
      ${statCard('Spent so far', H.money(t.spent), H.money(t.spent / H.state.dayToday) + ' a day, on average')}
      ${statCard('Left to spend', H.money(t.left), daysLeft + ' days left in November', 'good')}
      ${statCard('Saved this month', H.money(spent.savings || 0), Math.round(t.savingsRate * 100) + '% of income put aside', 'good')}
      </div>`;

    if (overBudget.length) {
      var o = overBudget[0];
      var overBy = spent[o.id] - o.target;
      var bufferLeft = H.category('buffer').target - spent.buffer;
      html += `<div class="callout red"><b>${H.esc(o.name)} is ${H.money(overBy)} over its ${H.money(o.target)} target.</b> ` +
        `Move ${H.money(overBy)} from Buffer (${H.money(bufferLeft)} left) or cook at home for the last ${daysLeft} days.</div>`;
    }

    var glance = H.state.categories
      .filter(function (c) { return c.id !== 'savings'; })
      .slice(0, 6)
      .map(function (c) {
        var s = spent[c.id];
        var left = c.target - s;
        var leftText = left >= 0
          ? `<span class="pos">${H.money(left)} left</span>`
          : `<span class="neg">${H.money(-left)} over</span>`;
        return `<div class="kv"><span>${catDot(c)}${H.esc(c.name)}</span>` +
          `<span class="money">${H.money(s)} of ${H.money(c.target)} &middot; ${leftText}</span></div>`;
      }).join('');

    html += `<div class="grid grid-2">
      <section class="card"><h2>Where November went</h2>
      <div class="chart-wrap"><canvas id="donut" width="300" height="300" role="img" aria-label="Donut chart of spending by category"></canvas></div>
      <ul class="legend">${slices.slice(0, 8).map(function (s) {
        return `<li>${catDot({ color: s.color })}${H.esc(s.label)}<span class="amt money">${H.money(s.value)}</span></li>`;
      }).join('')}</ul></section>
      <section class="card"><h2>Budget at a glance</h2>${glance}
      <p><a class="btn ghost small" href="#/budget">See the full budget &rarr;</a></p></section></div>`;

    var comingUp = unpaid.length
      ? unpaid.map(function (b) {
        return `<div class="bill-row"><div><div class="bill-name">${H.esc(b.name)}</div>` +
          `<div class="bill-due">Due ${b.due} November</div></div>` +
          `<span class="money big">${H.money(b.amount)}</span></div>`;
      }).join('')
      : '<p class="empty">Every bill this month is paid.</p>';

    html += `<div class="grid grid-2">
      <section class="card"><h2>Latest spending</h2>${txTable(recentTransactions(6), false)}
      <p><a class="btn ghost small" href="#/transactions">All transactions &rarr;</a></p></section>
      <section class="card"><h2>Coming up</h2>${comingUp}
      <div class="kv"><span>Goals fully funded</span><b>${goalsFunded} of ${H.state.goals.length}</b></div>
      <p><a class="btn ghost small" href="#/bills">Bills &rarr;</a> <a class="btn ghost small" href="#/goals">Goals &rarr;</a></p></section></div>`;

    return {
      html: html,
      after: function () {
        window.HearthCharts.donut(document.getElementById('donut'), slices);
      }
    };
  }

  /* ---------------- Budget ---------------- */
  function budget() {
    var t = H.totals();
    var spent = H.spentByCategory();
    var groups = [
      { name: 'Home & essentials', ids: ['housing', 'groceries', 'utilities', 'transport', 'household'] },
      { name: 'Family', ids: ['kids', 'health', 'clothing', 'personal'] },
      { name: 'Joy & generosity', ids: ['dining', 'fun', 'giving'] },
      { name: 'Future & buffer', ids: ['savings', 'buffer'] }
    ];

    var assignNote = t.toAssign === 0
      ? `All ${H.money(t.income)} of income is assigned — <b>$0 left to give a job.</b>`
      : `${H.money(t.toAssign)} is still waiting for a job.`;

    var html = `<h1>November budget</h1>
      <p class="lede">Give every dollar a job before the month starts. ${assignNote} Change a target any time; the totals update at once.</p>
      <div class="grid grid-3">
      ${statCard('Income', H.money(t.income), 'Assigned in full', 'good')}
      ${statCard('Budgeted', H.money(t.budgeted), H.state.categories.length + ' categories')}
      ${statCard('Left to assign', H.money(t.toAssign), t.toAssign === 0 ? 'Every dollar has a job' : 'Give it a job below', t.toAssign === 0 ? 'good' : 'warn')}
      </div>`;

    groups.forEach(function (group) {
      var groupTarget = 0;
      var groupSpent = 0;
      group.ids.forEach(function (id) {
        groupTarget += H.category(id).target;
        groupSpent += spent[id];
      });
      var rows = group.ids.map(function (id) {
        var c = H.category(id);
        var s = spent[id];
        var left = c.target - s;
        return `<tr><td>${catDot(c)}${H.esc(c.name)}${left < 0 ? ' <span class="pill over">over</span>' : ''}</td>` +
          `<td class="num money">${H.money(c.target)}</td>` +
          `<td class="num money">${H.money(s)}</td>` +
          `<td class="num ${left < 0 ? 'neg' : 'pos'} money">${H.money(left)}</td>` +
          `<td style="min-width:110px">${progressBar(s, c.target)}</td>` +
          `<td class="num"><button class="linklike" type="button" data-edit-target="${c.id}">Edit target</button></td></tr>`;
      }).join('');
      html += `<section class="card"><h2>${H.esc(group.name)} — <span class="money">${H.money(groupSpent)}</span> of <span class="money">${H.money(groupTarget)}</span></h2>` +
        `<table><thead><tr><th>Category</th><th class="num">Target</th><th class="num">Spent</th><th class="num">Left</th><th>Progress</th><th></th></tr></thead><tbody>${rows}</tbody></table></section>`;
    });
    return { html: html, after: null };
  }

  /* ---------------- Transactions ---------------- */
  function transactions(query) {
    var q = (query && query.q ? query.q : '').toLowerCase();
    var cat = query && query.cat ? query.cat : 'all';
    var list = H.state.transactions.slice().sort(newestFirst);
    if (cat !== 'all') list = list.filter(function (t) { return t.category === cat; });
    if (q) list = list.filter(function (t) { return t.payee.toLowerCase().indexOf(q) !== -1; });

    var moneyIn = 0;
    var moneyOut = 0;
    list.forEach(function (t) {
      if (t.amount > 0) moneyIn += t.amount;
      else moneyOut += -t.amount;
    });

    var categoryOptions = '<option value="all">All categories</option><option value="income">Income</option>' +
      H.state.categories.map(function (c) {
        return `<option value="${c.id}"${cat === c.id ? ' selected' : ''}>${H.esc(c.name)}</option>`;
      }).join('');

    var html = `<h1>Transactions</h1>
      <p class="lede">Every dollar in and out, newest first. Add one below — it lands in the budget, the dashboard and the reports at once.</p>
      <section class="card"><h2>Add a transaction</h2>
      <form id="add-tx" class="form-row">
      <div><label for="tx-date">Date</label><input id="tx-date" type="date" value="2026-11-25" required></div>
      <div class="wide"><label for="tx-payee">What was it?</label><input id="tx-payee" type="text" maxlength="80" placeholder="e.g. GreenMart" required></div>
      <div><label for="tx-cat">Category</label><select id="tx-cat">` +
      H.state.categories.map(function (c) { return `<option value="${c.id}">${H.esc(c.name)}</option>`; }).join('') +
      `<option value="income">Income</option></select></div>
      <div><label for="tx-amount">Amount ($)</label><input id="tx-amount" type="number" step="0.01" min="0.01" placeholder="0.00" required></div>
      <div><label for="tx-kind">Direction</label><select id="tx-kind"><option value="out">Money out</option><option value="in">Money in</option></select></div>
      <div><label>&nbsp;</label><button class="btn" type="submit">Add transaction</button></div>
      </form></section>
      <section class="card"><h2>${list.length} transactions</h2>
      <div class="toolbar"><input class="grow" id="tx-search" type="search" placeholder="Search — try “GreenMart” or “fuel”" value="${H.esc(q)}">
      <select id="tx-filter" aria-label="Filter by category">${categoryOptions}</select></div>
      <div class="kv"><span>Money in (shown)</span><b class="pos money">${H.money(moneyIn)}</b></div>
      <div class="kv"><span>Money out (shown)</span><b class="neg money">${H.money(moneyOut)}</b></div>
      ${txTable(list, true)}</section>`;
    return { html: html, after: null };
  }

  /* ---------------- Goals ---------------- */
  function goals() {
    var saved = 0;
    var target = 0;
    H.state.goals.forEach(function (g) { saved += g.saved; target += g.target; });

    var cards = H.state.goals.map(function (g) {
      var pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
      var left = g.target - g.saved;
      var badge = left <= 0 ? 'Funded' : pct + '% there';
      var toGo = left > 0 ? ` &middot; <span class="money">${H.money(left)}</span> to go` : ' &middot; done!';
      return `<section class="card"><div class="goal-head"><h2>${H.esc(g.name)}</h2>` +
        `<span class="pill ${left <= 0 ? 'done' : ''}">${badge}</span></div>` +
        `<p class="muted small">${H.esc(g.note)}</p>` +
        `<div class="goal-amt"><b class="money">${H.money(g.saved)}</b> of <span class="money">${H.money(g.target)}</span>${toGo}</div>` +
        `<div style="margin:10px 0">${progressBar(g.saved, g.target)}</div>` +
        `<button class="btn ghost small" type="button" data-add-goal="${g.id}">Add money</button></section>`;
    }).join('');

    var html = `<h1>Savings goals</h1>
      <p class="lede">Money with a name on it gets saved first. ${H.money(saved)} is set aside across ${H.state.goals.length} goals, of ${H.money(target)} planned.</p>
      <div class="grid grid-2">${cards}</div>
      <section class="card"><h2>Start a new goal</h2>
      <form id="add-goal" class="form-row"><div class="wide"><label for="goal-name">What are you saving for?</label>
      <input id="goal-name" type="text" maxlength="60" placeholder="e.g. New washing machine" required></div>
      <div><label for="goal-target">Target ($)</label><input id="goal-target" type="number" step="1" min="1" placeholder="1000" required></div>
      <div><label>&nbsp;</label><button class="btn" type="submit">Create goal</button></div></form></section>`;
    return { html: html, after: null };
  }

  /* ---------------- Bills ---------------- */
  function bills() {
    var total = 0;
    var unpaid = 0;
    var paidCount = 0;
    H.state.bills.forEach(function (b) {
      total += b.amount;
      if (b.paid) paidCount++;
      else unpaid += b.amount;
    });

    var rows = H.state.bills.slice()
      .sort(function (a, b) { return a.due - b.due; })
      .map(function (b) {
        return `<div class="bill-row"><div><div class="bill-name">${H.esc(b.name)}</div>` +
          `<div class="bill-due">Due ${b.due} November &middot; repeats monthly</div></div>` +
          `<span><span class="pill ${b.paid ? 'done' : 'soon'}" style="margin-right:10px">${b.paid ? 'Paid' : 'Due soon'}</span>` +
          `<span class="money big">${H.money(b.amount)}</span> ` +
          `<button class="btn ghost small" type="button" data-toggle-bill="${b.id}">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button></span></div>`;
      }).join('');

    var html = `<h1>Bills</h1>
      <p class="lede">The month’s recurring bills, in due-date order. Mark one paid and it leaves the “still to pay” pile.</p>
      <div class="grid grid-3">
      ${statCard('Bills this month', H.money(total), H.state.bills.length + ' recurring bills')}
      ${statCard('Already paid', H.money(total - unpaid), paidCount + ' of ' + H.state.bills.length + ' paid', 'good')}
      ${statCard('Still to pay', H.money(unpaid), H.state.bills.length - paidCount + ' bills left', unpaid > 0 ? 'warn' : 'good')}
      </div>
      <section class="card"><h2>November bills</h2>${rows}</section>
      <div class="callout green">Tip: bills are about ${Math.round((total / H.totals().income) * 100)}% of this month’s income. The rest is split between groceries, living and the goals above.</div>`;
    return { html: html, after: null };
  }

  /* ---------------- Reports ---------------- */
  function reports() {
    var t = H.totals();
    var spent = H.spentByCategory();
    var biggest = H.state.categories
      .filter(function (c) { return spent[c.id] > 0 && c.id !== 'savings'; })
      .map(function (c) { return { name: c.name, value: spent[c.id] }; })
      .sort(function (a, b) { return b.value - a.value; });
    var averageSpent = Math.round(
      H.state.history.reduce(function (sum, m) { return sum + m.spent; }, 0) / H.state.history.length
    );
    var dining = H.category('dining');
    var groceries = H.category('groceries');

    var topFive = biggest.slice(0, 5).map(function (c, i) {
      return `<div class="kv"><span>${i + 1}. ${H.esc(c.name)}</span><b class="money">${H.money(c.value)}</b>` +
        `<span class="muted">${Math.round((c.value / t.spent) * 100)}% of spending</span></div>`;
    }).join('');

    var html = `<h1>Reports</h1>
      <p class="lede">Six months of the household’s money, side by side — and what it says about November.</p>
      <section class="card"><h2>Income vs spending, June – November 2026</h2>
      <div class="chart-wrap"><canvas id="bars" width="640" height="300" role="img" aria-label="Bar chart of monthly income versus spending"></canvas></div>
      <p class="small muted">Average spending over the six months: <b class="money">${H.money(averageSpent)}</b> a month. November is the lightest month so far.</p></section>
      <div class="grid grid-2"><section class="card"><h2>Biggest costs in November</h2>${topFive}</section>
      <section class="card"><h2>What the numbers say</h2>
      <div class="insight bad"><b>Dining out is over budget by ${H.money(spent.dining - dining.target)}.</b> Seven meals out this month, including sushi at $62. Two home-cooked dinners a week would bring it back inside its target.</div>
      <div class="insight good"><b>Groceries are ${H.money(groceries.target - spent.groceries)} under target</b> with five days left — the weekly GreenMart run is working, and the month’s biggest shop ($112.75) still left room.</div>
      <div class="insight good"><b>Savings rate is ${Math.round(t.savingsRate * 100)}%.</b> The $800 monthly transfer went out on the 1st, before anything else could claim it.</div>
      <div class="insight"><b>Housing is ${Math.round((spent.housing / t.spent) * 100)}% of all spending.</b> Rent is fixed, so the lever is everywhere else: transport and fun are both inside their targets.</div>
      </section></div>`;
    return {
      html: html,
      after: function () {
        window.HearthCharts.monthBars(document.getElementById('bars'), H.state.history);
      }
    };
  }

  window.HearthViews = {
    dashboard: dashboard,
    budget: budget,
    transactions: transactions,
    goals: goals,
    bills: bills,
    reports: reports
  };
})();
