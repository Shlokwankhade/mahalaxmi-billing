export function printThermal(invoice) {
  const items = invoice.invoice_items || [];
  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Invoice ${invoice.invoice_number}</title>
  <style>@page{margin:0;size:80mm auto}*{box-sizing:border-box;margin:0;padding:0}body{font-family:monospace;font-size:11px;width:80mm;padding:4mm;color:#000}.center{text-align:center}.bold{font-weight:bold}.line{border-top:1px dashed #000;margin:4px 0}.row{display:flex;justify-content:space-between;margin:2px 0}.sn{font-size:14px;font-weight:bold;text-align:center;margin-bottom:2px}.in{font-size:12px;font-weight:bold;text-align:center}.il{flex:1;margin-right:4px}.tr{font-size:13px;font-weight:bold}</style></head>
  <body>
  <div class="sn">Mahalaxmi Mobile</div>
  <div class="center">U&i Authorised Distributor</div>
  <div class="center">Warud, Maharashtra | 9359540810</div>
  <div class="line"></div>
  <div class="in">${invoice.invoice_number}</div>
  <div class="row"><span>${new Date(invoice.created_at).toLocaleDateString("en-IN")}</span><span>${new Date(invoice.created_at).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})}</span></div>
  <div class="row"><span>${invoice.customer_name}</span></div>
  <div class="line"></div>
  <div class="row bold"><span class="il">ITEM</span><span>QTY</span><span style="margin-left:8px">AMT</span></div>
  <div class="line"></div>
  ${items.map(i=>`<div class="row"><span class="il">${(i.product_name||"").slice(0,18)}</span><span>${i.quantity}</span><span style="margin-left:8px">Rs.${Number(i.unit_price*i.quantity).toFixed(0)}</span></div>`).join("")}
  <div class="line"></div>
  ${invoice.discount_amount>0?`<div class="row"><span>Discount</span><span>-Rs.${Number(invoice.discount_amount).toFixed(0)}</span></div>`:""}
  <div class="row tr"><span>TOTAL</span><span>Rs.${Number(invoice.grand_total).toFixed(0)}</span></div>
  <div class="row"><span>Paid</span><span>Rs.${Number(invoice.amount_paid).toFixed(0)}</span></div>
  ${invoice.amount_due>0?`<div class="row bold"><span>DUE</span><span>Rs.${Number(invoice.amount_due).toFixed(0)}</span></div>`:""}
  <div class="line"></div>
  <div class="center">Payment: ${(invoice.payment_method||"CASH").toUpperCase()}</div>
  <div class="line"></div>
  <div class="center">Thank you!</div>
  <div style="height:8mm"></div>
  </body></html>`;
  const win = window.open("","_blank","width=320,height=600");
  if (!win) { alert("Allow popups to print thermal receipt"); return; }
  win.document.write(html); win.document.close();
  win.onload = () => { win.print(); setTimeout(()=>win.close(),1000); };
}