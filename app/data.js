/* Hearth — the Rivera household's November 2026 records.
   Maya and Jordan, two kids, one month of money. The rows below are the
   household's own ledger: two paydays, one freelance job, and every
   purchase from the 1st to the 24th. Nothing here is typed twice — every
   total on the site is added up from these rows at run time.
   Amounts are in dollars. A negative amount is money going out. */
'use strict';

(function () {
  /* [id, name, colour, monthly target] */
  var CATEGORY_ROWS = [
    ['housing', 'Housing', '#1f4d3a', 1850],
    ['groceries', 'Groceries', '#2e7d6b', 720],
    ['dining', 'Dining out', '#d98a1f', 220],
    ['transport', 'Transport', '#33658a', 380],
    ['utilities', 'Utilities', '#6a8caf', 310],
    ['kids', 'Kids & school', '#8a6fb8', 260],
    ['health', 'Health', '#4a9a8a', 180],
    ['fun', 'Fun & treats', '#c65d7b', 150],
    ['clothing', 'Clothing', '#7a6a53', 120],
    ['household', 'Household', '#9a8a5a', 140],
    ['giving', 'Giving', '#5a7d5a', 100],
    ['savings', 'Savings', '#1f4d3a', 800],
    ['personal', 'Personal', '#b08968', 160],
    ['buffer', 'Buffer', '#8a8f98', 360]
  ];

  /* [id, date, where it went, category, amount] */
  var TRANSACTION_ROWS = [
    [1, '2026-11-01', 'Northwind Studio — Maya salary', 'income', 2700.00],
    [2, '2026-11-01', 'Harbor Logistics — Jordan salary', 'income', 2700.00],
    [3, '2026-11-01', 'Maple Court Apartments — rent', 'housing', -1850.00],
    [4, '2026-11-01', 'Hearth Savings — monthly transfer', 'savings', -800.00],
    [5, '2026-11-02', 'GreenMart', 'groceries', -96.40],
    [6, '2026-11-02', 'Shell — fuel', 'transport', -48.00],
    [7, '2026-11-03', 'Taco truck', 'dining', -18.50],
    [8, '2026-11-03', 'City Food Bank', 'giving', -100.00],
    [9, '2026-11-04', 'City Power — electricity', 'utilities', -96.40],
    [10, '2026-11-05', 'FreshBox Market', 'groceries', -84.20],
    [11, '2026-11-05', 'BrightNet — internet', 'utilities', -59.99],
    [12, '2026-11-05', 'CleanHome — cleaning supplies', 'household', -34.20],
    [13, '2026-11-06', 'Metro — monthly transit card', 'transport', -65.00],
    [14, '2026-11-06', 'Riverside Elementary — school lunch', 'kids', -45.00],
    [15, '2026-11-07', 'Pizza night — Luigis', 'dining', -34.75],
    [16, '2026-11-07', 'Cineplex — movie night', 'fun', -38.00],
    [17, '2026-11-08', 'GreenMart', 'groceries', -112.75],
    [18, '2026-11-08', 'Pharmacy — prescriptions', 'health', -32.40],
    [19, '2026-11-09', 'City Water', 'utilities', -42.10],
    [20, '2026-11-09', 'Clip Joint — Maya haircut', 'personal', -42.00],
    [21, '2026-11-10', 'Shell — fuel', 'transport', -52.40],
    [22, '2026-11-10', 'Outfitters — Jordan winter jacket', 'clothing', -68.99],
    [23, '2026-11-11', 'Sushi House', 'dining', -62.00],
    [24, '2026-11-12', 'Corner Market', 'groceries', -58.30],
    [25, '2026-11-12', 'Ms. Alvarez — piano lesson', 'kids', -60.00],
    [26, '2026-11-13', 'City parking garage', 'transport', -22.00],
    [27, '2026-11-13', 'StreamBox — streaming', 'fun', -15.99],
    [28, '2026-11-14', 'Design gig — logo for bakery', 'income', 350.00],
    [29, '2026-11-14', 'Corner Bakery — coffee & bagels', 'dining', -24.15],
    [30, '2026-11-15', 'GreenMart', 'groceries', -104.60],
    [31, '2026-11-15', 'Shoe Barn — Leo school shoes', 'kids', -58.50],
    [32, '2026-11-16', 'TelCo — two phone lines', 'utilities', -70.41],
    [33, '2026-11-16', 'Clip Joint — Jordan haircut', 'personal', -28.00],
    [34, '2026-11-17', 'Shell — fuel', 'transport', -47.80],
    [35, '2026-11-17', 'FixIt Hardware — bulbs & tools', 'household', -48.10],
    [36, '2026-11-18', 'Thai Orchid — takeout', 'dining', -41.60],
    [37, '2026-11-18', 'Bookshop — Sofia picture book', 'personal', -18.60],
    [38, '2026-11-19', 'FreshBox Market', 'groceries', -76.85],
    [39, '2026-11-19', 'Dental Care — check-up copay', 'health', -45.00],
    [40, '2026-11-20', 'Rideshare — airport run', 'transport', -31.00],
    [41, '2026-11-20', 'Game Shop — board game', 'fun', -46.50],
    [42, '2026-11-21', 'Burger Barn — family lunch', 'dining', -28.90],
    [43, '2026-11-21', 'Riverside Elementary — field trip', 'kids', -25.00],
    [44, '2026-11-21', 'QuickFix Plumbing — kitchen tap', 'buffer', -145.00],
    [45, '2026-11-22', 'GreenMart', 'groceries', -79.30],
    [46, '2026-11-22', 'Vitamins & supplements', 'health', -17.60],
    [47, '2026-11-22', 'Arcade — Leo birthday treat', 'fun', -31.91],
    [48, '2026-11-23', 'Shell — fuel', 'transport', -45.00],
    [49, '2026-11-23', 'Craft Store — art supplies', 'kids', -26.00],
    [50, '2026-11-23', 'Glow Salon — Maya', 'personal', -30.00],
    [51, '2026-11-24', 'Corner Deli — lunch out', 'dining', -28.50],
    [52, '2026-11-24', 'Paper Goods — tissues & towels', 'household', -30.00],
    [53, '2026-11-24', 'Car Wash', 'transport', -30.00],
    [54, '2026-11-24', 'Gift wrap & cards', 'buffer', -22.50]
  ];

  /* [id, name, why it matters, saved so far, target] */
  var GOAL_ROWS = [
    ['emergency', 'Emergency fund', 'Six months of essentials, for the month nobody plans.', 6400, 10000],
    ['vacation', 'Oregon coast vacation', 'A week by the sea next summer — cabin, fuel and ice cream.', 1850, 2400],
    ['car', 'Next car down payment', 'Replace the 2013 hatchback before it strands us.', 3200, 8000],
    ['holiday', 'Holiday gifts', 'Gifts for family, bought early and without debt.', 540, 900]
  ];

  /* [id, name, amount, day of the month it falls due, paid?] */
  var BILL_ROWS = [
    ['rent', 'Rent — Maple Court Apartments', 1850.00, 1, true],
    ['electric', 'City Power — electricity', 96.40, 4, true],
    ['internet', 'BrightNet — internet', 59.99, 5, true],
    ['water', 'City Water', 42.10, 9, true],
    ['piano', 'Ms. Alvarez — piano lessons', 60.00, 12, true],
    ['streaming', 'StreamBox — streaming', 15.99, 13, true],
    ['phone', 'TelCo — two phone lines', 70.41, 16, true],
    ['insurance', 'SafeDrive — car insurance', 128.00, 27, false],
    ['gym', 'Riverside Gym — family membership', 39.00, 28, false]
  ];

  /* [month, income, spent] — half a year, for the Reports page. */
  var HISTORY_ROWS = [
    ['Jun 2026', 5750, 5310],
    ['Jul 2026', 5750, 5480],
    ['Aug 2026', 5950, 5620],
    ['Sep 2026', 5750, 5190],
    ['Oct 2026', 5750, 5405],
    ['Nov 2026', 5750, 5120.19]
  ];

  function toCategories(rows) {
    return rows.map(function (r) {
      return { id: r[0], name: r[1], color: r[2], target: r[3] };
    });
  }

  function toTransactions(rows) {
    return rows.map(function (r) {
      return { id: r[0], date: r[1], payee: r[2], category: r[3], amount: r[4] };
    });
  }

  function toGoals(rows) {
    return rows.map(function (r) {
      return { id: r[0], name: r[1], note: r[2], saved: r[3], target: r[4] };
    });
  }

  function toBills(rows) {
    return rows.map(function (r) {
      return { id: r[0], name: r[1], amount: r[2], due: r[3], paid: r[4] };
    });
  }

  function toHistory(rows) {
    return rows.map(function (r) {
      return { month: r[0], income: r[1], spent: r[2] };
    });
  }

  window.HEARTH_SEED = {
    household: 'The Rivera household',
    monthLabel: 'November 2026',
    monthDays: 30,
    dayToday: 25,
    categories: toCategories(CATEGORY_ROWS),
    transactions: toTransactions(TRANSACTION_ROWS),
    goals: toGoals(GOAL_ROWS),
    bills: toBills(BILL_ROWS),
    history: toHistory(HISTORY_ROWS)
  };
})();
