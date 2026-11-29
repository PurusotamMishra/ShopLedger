const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(id, name, sku, hsn, gstRate, price, qty) {
  return { id, name, sku, hsn, gstRate, price, qty };
}

const cases = [
  {
    name: 'CURRENT BEHAVIOUR: #1001 computes mixed 5% and 12% HSN lines without a coupon',
    order: {
      coupon: '',
      items: [
        item(8, '5% HSN item', 'SKU-5', '0713', 5, 140, 2),
        item(2, '12% HSN item', 'SKU-12', '0405', 12, 165, 2)
      ]
    },
    invoice: { subtotal: 610, discount: 0, tax: 53.6, cgst: 26.8, sgst: 26.8, total: 663.6, rates: [5, 12] },
    checkout: { subtotal: 610, discount: 0, tax: 53.6, total: 663.6 }
  },
  {
    name: 'invoice matches checkout for #1002 SAVE10 totals',
    order: {
      coupon: 'SAVE10',
      items: [
        item(1, 'Rice', 'GRN-001', '1006', 5, 640, 1),
        item(4, 'Sunflower oil', 'OIL-001', '1512', 5, 190, 2)
      ]
    },
    invoice: { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9, rates: [5, 5] },
    checkout: { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9 }
  },
  {
    name: 'invoice applies the SAVE10 maxDiscount for #1004',
    order: {
      coupon: 'SAVE10',
      items: [item(5, 'Groundnut oil', 'OIL-002', '1508', 5, 1120, 2)]
    },
    invoice: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5, rates: [5] },
    checkout: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1008 computes all 18% HSN lines without a coupon',
    order: {
      coupon: '',
      items: [
        item(8, 'Packaged tea', 'BEV-001', '0902', 18, 140, 1),
        item(12, 'Kokum sherbet', 'BEV-003', '2106', 18, 180, 2)
      ]
    },
    invoice: { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590, rates: [18, 18] },
    checkout: { subtotal: 500, discount: 0, tax: 90, total: 590 }
  }
];

for (const scenario of cases) {
  test(scenario.name, () => {
    const invoiced = invoice.computeInvoiceFigures(scenario.order);
    const billed = pricing.computeTotals(scenario.order.items, scenario.order.coupon);

    assert.deepEqual(
      {
        subtotal: invoiced.subtotal,
        discount: invoiced.discount,
        tax: invoiced.tax,
        cgst: invoiced.cgst,
        sgst: invoiced.sgst,
        total: invoiced.total,
        rates: invoiced.rows.map((line) => line.gstPercent)
      },
      scenario.invoice
    );
    assert.deepEqual(
      { subtotal: billed.subtotal, discount: billed.discount, tax: billed.tax, total: billed.total },
      scenario.checkout
    );
  });
}

test('correct behaviour: invoice matches checkout HSN GST and capped pre-tax coupon totals', () => {
  const order = {
    coupon: 'SAVE10',
    items: [item(5, 'Groundnut oil', 'OIL-002', '1508', undefined, 1120, 2)]
  };
  const invoiced = invoice.computeInvoiceFigures(order);
  const billed = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(
    {
      subtotal: invoiced.subtotal,
      discount: invoiced.discount,
      tax: invoiced.tax,
      cgst: invoiced.cgst,
      sgst: invoiced.sgst,
      total: invoiced.total,
      lines: invoiced.rows.map((line) => ({ gstPercent: line.gstPercent, lineTax: line.lineTax }))
    },
    {
      subtotal: billed.subtotal,
      discount: billed.discount,
      tax: billed.tax,
      cgst: billed.cgst,
      sgst: billed.sgst,
      total: billed.total,
      lines: billed.lines.map((line) => ({ gstPercent: line.gstPercent, lineTax: line.tax }))
    }
  );
});
