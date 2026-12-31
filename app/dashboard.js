// =========================================
// DASHBOARD – basic live stats (no payment code)
// =========================================

document.addEventListener("DOMContentLoaded", async () => {
  await loadLayout();
  await loadDashboardStats();
  refreshIcons();
});

async function loadDashboardStats() {
  try {
    showSpinner("Loading dashboard...");

    const [
      productsRes,
      ordersRes,
      customersRes
    ] = await Promise.all([
      supabaseClient.from("products").select("id, quantity, is_active"),
      supabaseClient.from("orders").select("id, order_number, total, status, customer_name, created_at"),
      supabaseClient.from("customers").select("id, full_name, created_at").order("created_at", { ascending: false }).limit(5)
    ]);

    const products = productsRes.data || [];
    const orders = ordersRes.data || [];
    const customers = customersRes.data || [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayOrdersList = orders.filter(o => new Date(o.created_at) >= today);
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthOrdersList = orders.filter(o => new Date(o.created_at) >= monthStart);

    // Revenue from all orders in period (status not cancelled/refunded)
    const isCounted = (o) => !["cancelled", "refunded"].includes(o.status);

    const todayRevenue = todayOrdersList.filter(isCounted).reduce((s, o) => s + Number(o.total || 0), 0);
    const monthRevenue = monthOrdersList.filter(isCounted).reduce((s, o) => s + Number(o.total || 0), 0);

    const pending = orders.filter(o =>
      ["pending", "paid", "processing"].includes(o.status)
    ).length;

    const outOfStock = products.filter(p =>
      p.is_active && Number(p.quantity) <= 0
    ).length;

    setText("todayRevenue", "₦" + todayRevenue.toLocaleString());
    setText("monthRevenue", "₦" + monthRevenue.toLocaleString());
    setText("todayOrders", todayOrdersList.length);
    setText("pendingOrders", pending);
    setText("productsCount", products.length);
    setText("customersCount", customers.length || "—");
    setText("outOfStock", outOfStock);

    // Recent orders table
    const recent = orders.slice(0, 8);
    const tbody = document.getElementById("ordersTable");
    if (tbody) {
      if (!recent.length) {
        tbody.innerHTML = `<tr><td colspan="4">No orders yet.</td></tr>`;
      } else {
        tbody.innerHTML = recent.map(o => `
          <tr>
            <td>${o.order_number || (o.id || "").slice(0, 8)}</td>
            <td>${o.customer_name || "Guest"}</td>
            <td>₦${Number(o.total || 0).toLocaleString()}</td>
            <td><span class="status ${o.status || ""}">${capitalize(o.status || "pending")}</span></td>
          </tr>
        `).join("");
      }
    }

    // Latest customers
    const latestEl = document.getElementById("latestCustomers");
    if (latestEl) {
      if (!customers.length) {
        latestEl.textContent = "No customers yet.";
      } else {
        latestEl.innerHTML = customers.map(c =>
          `<div style="padding:8px 0;border-bottom:1px solid #eee;">${c.full_name || "Customer"}</div>`
        ).join("");
      }
    }

  } catch (err) {
    console.error(err);
    // Keep placeholders if tables missing during setup
  } finally {
    hideSpinner();
  }
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function capitalize(t = "") {
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : "";
}
