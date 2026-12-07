let currentRows = [];

document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token || parseInt(role) !== 1) {
    window.location.href = "/auth/login";
    return;
  }

  const username = localStorage.getItem("username") || "Admin";
  document.getElementById("navUsername").textContent = username;

  const today = new Date();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(today.getMonth() - 6);

  document.getElementById("endDate").value = formatDate(today);
  document.getElementById("startDate").value = formatDate(sixMonthsAgo);
});

function formatDate(date) {
  return date.toISOString().split("T")[0];
}

async function loadSummary() {
  const token = localStorage.getItem("token");
  const msgEl = document.getElementById("message");
  msgEl.className = "message hidden";

  const startDate = document.getElementById("startDate").value;
  const endDate = document.getElementById("endDate").value;
  const productType = document.getElementById("productCategory").value;
  const gender = document.getElementById("genderFilter").value;
  const status = document.getElementById("statusFilter").value;
  let sortBy = document.getElementById("sortBy").value;

  if (sortBy === "order_date") sortBy = "order_date_desc";

  const params = new URLSearchParams();
  if (startDate) params.append("startDate", startDate);
  if (endDate) params.append("endDate", endDate);
  if (productType) params.append("productType", productType);
  if (gender) params.append("gender", gender);
  if (status) params.append("status", status);
  if (sortBy) params.append("sortBy", sortBy);

  try {
    const res = await fetch(`/api/admin/sales-order-summary?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();

    if (!data.success) {
      showMessage(msgEl, data.message || "Failed to load summary.", "error");
      return;
    }

    currentRows = data.summary || [];
    renderTable(currentRows);
    updateStatCards(currentRows);
  } catch (err) {
    showMessage(msgEl, "Error connecting to server.", "error");
  }
}

function renderTable(rows) {
  const tbody = document.getElementById("summaryTableBody");
  const countEl = document.getElementById("resultCount");

  if (!rows || rows.length === 0) {
    countEl.textContent = "0 records found";
    tbody.innerHTML = `
      <tr>
        <td colspan="10" class="table-placeholder">
          <div class="placeholder-content">
            <p>No sales orders matched your filters.</p>
          </div>
        </td>
      </tr>`;
    return;
  }

  countEl.textContent = `Showing ${rows.length} record${rows.length !== 1 ? "s" : ""}`;

  tbody.innerHTML = rows
    .map(
      (r) => `
      <tr>
        <td>${r.orderId}</td>
        <td>${new Date(r.orderDate).toLocaleDateString()}</td>
        <td>${r.customerName}</td>
        <td>${r.gender || "-"}</td>
        <td>${r.productName}</td>
        <td>${r.category || "-"}</td>
        <td>${r.qty}</td>
        <td>S$${parseFloat(r.unitPrice).toFixed(2)}</td>
        <td>S$${parseFloat(r.totalAmount).toFixed(2)}</td>
        <td>${r.status}</td>
      </tr>
    `
    )
    .join("");
}

function updateStatCards(rows) {
  if (!rows || rows.length === 0) {
    ["statTotalOrders", "statTotalRevenue", "statTotalCustomers", "statAvgOrder"].forEach(
      (id) => (document.getElementById(id).textContent = "0")
    );
    return;
  }

  const uniqueOrders = new Set(rows.map((r) => r.orderId)).size;
  const uniqueCustomers = new Set(rows.map((r) => r.customerName)).size;
  const totalRevenue = rows.reduce((sum, r) => sum + parseFloat(r.totalAmount || 0), 0);
  const avgOrder = uniqueOrders > 0 ? totalRevenue / uniqueOrders : 0;

  document.getElementById("statTotalOrders").textContent = uniqueOrders;
  document.getElementById("statTotalRevenue").textContent = `S$${totalRevenue.toFixed(2)}`;
  document.getElementById("statTotalCustomers").textContent = uniqueCustomers;
  document.getElementById("statAvgOrder").textContent = `S$${avgOrder.toFixed(2)}`;
}

function clearTable() {
  currentRows = [];
  const tbody = document.getElementById("summaryTableBody");
  const countEl = document.getElementById("resultCount");
  countEl.textContent = "No data loaded";
  tbody.innerHTML = `
    <tr>
      <td colspan="10" class="table-placeholder">
        <div class="placeholder-content">
          <div class="placeholder-icon">📊</div>
          <p>Use the filters above and click <strong>Search</strong> to load data.</p>
        </div>
      </td>
    </tr>`;

  ["statTotalOrders", "statTotalRevenue", "statTotalCustomers", "statAvgOrder"].forEach(
    (id) => {
      document.getElementById(id).textContent = "–";
    }
  );
}

function resetFilters() {
  const today = new Date();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(today.getMonth() - 6);

  document.getElementById("startDate").value = formatDate(sixMonthsAgo);
  document.getElementById("endDate").value = formatDate(today);
  document.getElementById("productCategory").value = "";
  document.getElementById("sortBy").value = "order_date";
  document.getElementById("genderFilter").value = "";
  document.getElementById("statusFilter").value = "";

  clearTable();
  document.getElementById("message").className = "message hidden";
}

function exportCSV() {
  if (!currentRows.length) {
    alert("No data to export. Run a search first.");
    return;
  }

  const headers = [
    "Order ID",
    "Order Date",
    "Customer",
    "Gender",
    "Product",
    "Category",
    "Qty",
    "Unit Price",
    "Total Amount",
    "Status",
  ];

  const csvRows = [
    headers.join(","),
    ...currentRows.map((r) =>
      [
        r.orderId,
        new Date(r.orderDate).toISOString().split("T")[0],
        `"${r.customerName}"`,
        r.gender || "",
        `"${r.productName}"`,
        `"${r.category || ""}"`,
        r.qty,
        parseFloat(r.unitPrice).toFixed(2),
        parseFloat(r.totalAmount).toFixed(2),
        r.status,
      ].join(",")
    ),
  ];

  const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "sales_order_summary.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function showMessage(el, msg, type) {
  el.textContent = msg;
  el.className = `message ${type}`;
}

function logout() {
  localStorage.clear();
  window.location.href = "/auth/login";
}