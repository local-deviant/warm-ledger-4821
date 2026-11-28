/* Hearth — charts, drawn straight onto canvas with plain code.
   No chart library: a donut of where the month's money went, and a
   grouped bar chart of six months of income against spending. */
'use strict';

(function () {
  var FONT = '-apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  var INK = '#22302a';
  var FAINT = '#6b756e';
  var GRID_LINE = '#e4dccb';
  var GREEN = '#1f4d3a';
  var AMBER = '#d98a1f';

  /* Size the canvas for the screen's pixel density, then hand back a
     context that draws in CSS pixels. */
  function prepare(canvas, cssWidth, cssHeight) {
    var scale = window.devicePixelRatio || 1;
    canvas.width = cssWidth * scale;
    canvas.height = cssHeight * scale;
    canvas.style.width = cssWidth + 'px';
    canvas.style.height = cssHeight + 'px';
    var ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.font = '13px ' + FONT;
    return ctx;
  }

  /* Donut: one slice per category that spent anything, largest first.
     The hole in the middle carries the month's total. */
  function donut(canvas, slices) {
    var SIZE = 300;
    var centre = SIZE / 2;
    var outer = 118;
    var hole = 72;
    var ctx = prepare(canvas, SIZE, SIZE);
    var total = slices.reduce(function (sum, s) { return sum + s.value; }, 0);
    if (total <= 0) {
      ctx.fillStyle = FAINT;
      ctx.textAlign = 'center';
      ctx.fillText('No spending yet', centre, centre);
      return;
    }
    var angle = -Math.PI / 2;
    slices.forEach(function (slice) {
      var sweep = (slice.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(centre, centre);
      ctx.arc(centre, centre, outer, angle, angle + sweep);
      ctx.closePath();
      ctx.fillStyle = slice.color;
      ctx.fill();
      angle += sweep;
    });
    /* Punch the hole out of the middle. */
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(centre, centre, hole, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.font = '800 21px ' + FONT;
    ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), centre, centre - 2);
    ctx.font = '13px ' + FONT;
    ctx.fillStyle = FAINT;
    ctx.fillText('spent in November', centre, centre + 20);
  }

  /* Grouped bars: green income beside amber spending, one pair a month. */
  function monthBars(canvas, months) {
    var WIDTH = 640;
    var HEIGHT = 300;
    var leftPad = 52;
    var bottomPad = 30;
    var topPad = 14;
    var ctx = prepare(canvas, WIDTH, HEIGHT);
    var ceiling = 0;
    months.forEach(function (m) {
      ceiling = Math.max(ceiling, m.income, m.spent);
    });
    ceiling = Math.ceil(ceiling / 1000) * 1000;
    var plotWidth = WIDTH - leftPad - 16;
    var plotHeight = HEIGHT - topPad - bottomPad;
    var slotWidth = plotWidth / months.length;
    var barWidth = Math.min(30, (slotWidth - 26) / 2);

    /* Horizontal gridlines, $0k to the top of the scale. */
    ctx.strokeStyle = GRID_LINE;
    ctx.fillStyle = FAINT;
    ctx.textAlign = 'right';
    ctx.lineWidth = 1;
    for (var step = 0; step <= 3; step++) {
      var value = (ceiling / 3) * step;
      var y = topPad + plotHeight - (value / ceiling) * plotHeight;
      ctx.beginPath();
      ctx.moveTo(leftPad, y);
      ctx.lineTo(WIDTH - 16, y);
      ctx.stroke();
      ctx.fillText('$' + (value / 1000) + 'k', leftPad - 8, y + 4);
    }

    ctx.textAlign = 'center';
    months.forEach(function (m, i) {
      var midX = leftPad + i * slotWidth + slotWidth / 2;
      var incomeHeight = (m.income / ceiling) * plotHeight;
      var spentHeight = (m.spent / ceiling) * plotHeight;
      ctx.fillStyle = GREEN;
      ctx.fillRect(midX - barWidth - 2, topPad + plotHeight - incomeHeight, barWidth, incomeHeight);
      ctx.fillStyle = AMBER;
      ctx.fillRect(midX + 2, topPad + plotHeight - spentHeight, barWidth, spentHeight);
      ctx.fillStyle = INK;
      ctx.fillText(m.month, midX, HEIGHT - 8);
    });

    /* Legend in the top-right corner. */
    ctx.textAlign = 'left';
    ctx.fillStyle = GREEN;
    ctx.fillRect(WIDTH - 176, 6, 12, 12);
    ctx.fillStyle = INK;
    ctx.fillText('Income', WIDTH - 160, 16);
    ctx.fillStyle = AMBER;
    ctx.fillRect(WIDTH - 96, 6, 12, 12);
    ctx.fillStyle = INK;
    ctx.fillText('Spent', WIDTH - 80, 16);
  }

  window.HearthCharts = { donut: donut, monthBars: monthBars };
})();
