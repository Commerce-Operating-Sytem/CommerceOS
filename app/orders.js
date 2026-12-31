// =========================================
// ORDERS PAGE (no payment provider code)
// =========================================

let orders = [];
let searchInput, statusFilter, refreshBtn, tableBody, emptyState;

function initializeElements() {
  searchInput = document.getElementById("searchOrder");
  statusFilter = document.getElementById("statusFilter");
  refreshBtn = document.getElementById("refreshOrders");
  tableBody = document.getElementById("ordersTable");
  emptyState = document.getElementById("emptyState");
}

function bindEvents() {
  searchInput?.addEventListener("input", filterOrders);
  statusFilter?.addEventListener("change", filterOrders);
  refreshBtn?.addEventListener("click", loadOrders);
  document.getElementById("closeOrderModal")?.addEventListener("click", () => {
    closeModalById("orderModal");
  });
}

async function loadOrders() {
  try {
    showSpinner("Loading orders...");

    const { data, error } = await supabaseClient
      .from("orders")
      .select(`
        *,
        order_items (
          id,
          product_name,
          product_price,
          quantity,
          line_total
        )
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;

    orders = data || [];
    filterOrders();
    updateStats();
  } catch (err) {
    console.error(err);
    if (tableBody) {
      tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:40px;color:#777;">Unable to load orders. ${err.message || ""}</td></tr>`;
    }
    showError?.(err.message || "Unable to load orders.");
  } finally {
    hideSpinner();
  }
}

function updateStats() {
  const counts = {
    totalOrders: orders.length,
    pendingOrders: 0,
    processingOrders: 0,
    shippedOrders: 0,
    deliveredOrders: 0
  };

  orders.forEach(o => {
    if (o.status === "pending" || o.status === "paid") counts.pendingOrders++;
    if (o.status === "processing") counts.processingOrders++;
    if (o.status === "shipped") counts.shippedOrders++;
    if (o.status === "delivered") counts.deliveredOrders++;
  });

  Object.entries(counts).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  });
}

function filterOrders() {
  const keyword = (searchInput?.value || "").trim().toLowerCase();
  const status = statusFilter?.value || "";

  const filtered = orders.filter(o => {
    const matchesSearch =
      !keyword ||
      (o.order_number || "").toLowerCase().includes(keyword) ||
      (o.customer_name || "").toLowerCase().includes(keyword) ||
      (o.customer_email || "").toLowerCase().includes(keyword) ||
      (o.customer_phone || "").toLowerCase().includes(keyword);

    const matchesStatus = !status || o.status === status;
    return matchesSearch && matchesStatus;
  });

  renderOrders(filtered);
}

function renderOrders(list) {
  if (!tableBody) return;
  tableBody.innerHTML = "";

  const table = tableBody.closest(".table-card")?.querySelector("table");

  if (!list.length) {
    if (emptyState) emptyState.style.display = "flex";
    if (table) table.style.display = "none";
    refreshIcons();
    return;
  }

  if (emptyState) emptyState.style.display = "none";
  if (table) table.style.display = "table";

  list.forEach(order => {
    const totalItems = (order.order_items || []).reduce((s, i) => s + Number(i.quantity || 0), 0);

    tableBody.insertAdjacentHTML("beforeend", `
      <tr>
        <td><span class="order-number">${order.order_number || "—"}</span></td>
        <td>
          <div class="customer-info">
            <span>${order.customer_name || "Guest"}</span>
            <small>${order.customer_email || order.customer_phone || ""}</small>
          </div>
        </td>
        <td>${totalItems} item${totalItems !== 1 ? "s" : ""}</td>
        <td><strong>₦${Number(order.total || 0).toLocaleString()}</strong></td>
        <td><span class="status ${order.status || "pending"}">${capitalize(order.status || "pending")}</span></td>
        <td>${formatDate(order.created_at)}</td>
        <td>
          <div class="actions">
            <button class="icon-btn" title="View" onclick="viewOrder('${order.id}')">
              <i data-lucide="eye"></i>
            </button>
          </div>
        </td>
      </tr>
    `);
  });

  refreshIcons();
}

window.viewOrder = function (id) {
  const order = orders.find(o => o.id === id);
  if (!order) return;

  document.getElementById("orderModalTitle").textContent =
    `Order ${order.order_number || ""}`;

  const itemsHtml = (order.order_items || []).map(item => `
    <tr>
      <td>${item.product_name}</td>
      <td>₦${Number(item.product_price).toLocaleString()}</td>
      <td>${item.quantity}</td>
      <td>₦${Number(item.line_total).toLocaleString()}</td>
    </tr>
  `).join("") || `<tr><td colspan="4" style="text-align:center;color:#777;">No items</td></tr>`;

  const statuses = ["pending", "paid", "processing", "shipped", "delivered", "cancelled", "refunded"];

  document.getElementById("orderDetailBody").innerHTML = `
    <div class="order-meta">
      <div class="order-meta-item">
        <label>Customer</label>
        <span>${order.customer_name || "Guest"}</span>
      </div>
      <div class="order-meta-item">
        <label>Email</label>
        <span>${order.customer_email || "—"}</span>
      </div>
      <div class="order-meta-item">
        <label>Phone</label>
        <span>${order.customer_phone || "—"}</span>
      </div>
      <div class="order-meta-item">
        <label>Shipping Address</label>
        <span>${order.shipping_address || "—"}</span>
      </div>
      <div class="order-meta-item">
        <label>Date</label>
        <span>${formatDate(order.created_at)}</span>
      </div>
      <div class="order-meta-item">
        <label>Status</label>
        <span class="status ${order.status}">${capitalize(order.status || "pending")}</span>
      </div>
    </div>

    <table class="order-items-table">
      <thead>
        <tr>
          <th>Product</th>
          <th>Price</th>
          <th>Qty</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>${itemsHtml}</tbody>
    </table>

    <div class="order-totals">
      <div class="row"><span>Subtotal</span><span>₦${Number(order.subtotal || 0).toLocaleString()}</span></div>
      <div class="row"><span>Discount</span><span>-₦${Number(order.discount_amount || 0).toLocaleString()}</span></div>
      <div class="row"><span>Shipping</span><span>₦${Number(order.shipping_amount || 0).toLocaleString()}</span></div>
      <div class="row total"><span>Total</span><span>₦${Number(order.total || 0).toLocaleString()}</span></div>
    </div>

    <div>
      <label style="font-weight:600;margin-bottom:10px;display:block;">Update Status</label>
      <div class="status-actions">
        ${statuses.map(s => `
          <button class="${order.status === s ? "active" : ""}" onclick="updateOrderStatus('${order.id}', '${s}')">
            ${capitalize(s)}
          </button>
        `).join("")}
      </div>
    </div>
  `;

  openModalById("orderModal");
  refreshIcons();
};

window.updateOrderStatus = async function (id, status) {
  try {
    showSpinner("Updating status...");

    const { error } = await supabaseClient
      .from("orders")
      .update({ status })
      .eq("id", id);

    if (error) throw error;

    showSuccess?.("Order status updated.");
    closeModalById("orderModal");
    await loadOrders();
  } catch (err) {
    console.error(err);
    showError?.(err.message || "Unable to update status.");
  } finally {
    hideSpinner();
  }
};

function capitalize(text = "") {
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatDate(date) {
  if (!date) return "—";
  return new Date(date).toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  try {
    await loadLayout();
    initializeElements();
    bindEvents();
    enableOutsideClickClose?.({
      modalId: "orderModal",
      onClose: () => closeModalById("orderModal")
    });
    await loadOrders();
    refreshIcons();
  } catch (err) {
    console.error(err);
    showError?.(err.message || "Unable to initialize Orders page.");
  }
});
