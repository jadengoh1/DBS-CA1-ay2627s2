// Basic instructions are provided to guide students.
// Students are required to implement any additional code deem necessary
// for their app to work.
document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // Redirect non-admins away
  if (!token || parseInt(role) !== 1) {
    window.location.href = "/auth/login";
    return;
  }

  const username = localStorage.getItem("username") || "Admin";
  document.getElementById("navUsername").textContent = username;

  // Set default date range: last 6 months to today
  const today = new Date();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(today.getMonth() - 6);

  document.getElementById("endDate").value = formatDate(today);
  document.getElementById("startDate").value = formatDate(sixMonthsAgo);
});

function formatDate(date) {
  return date.toISOString().split("T")[0];
}

// =============================================================
// TODO: Implement this function to load the sales order summary
// This function should:
// 1. Read the filter values from the form
// 2. Send a GET request to the API endpoint with the filters
// 3. Display the results in the table 
// 4. Update the stat cards with the summary data
// =============================================================
async function loadSummary() {
  const message = document.getElementById("message");
  const button = document.querySelector(".btn-search");
  const params = new URLSearchParams({
    startDate: document.getElementById("startDate").value,
    endDate: document.getElementById("endDate").value,
    productType: document.getElementById("productCategory").value,
    gender: document.getElementById("genderFilter").value,
    sortBy: document.getElementById("sortBy").value
  });

  button.disabled = true;
  showMessage(message, "Loading sales summary…", "");

  try {
    const response = await fetch(`/api/admin/sales-summary?${params}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      }
    });

    if (!response.headers.get("content-type")?.includes("application/json")) {
      throw new Error(`The sales API returned HTTP ${response.status}.`);
    }

    const result = await response.json();

    if (!response.ok || !result.success || !Array.isArray(result.rows)) {
      throw new Error(result.message || "Could not load the sales summary.");
    }

    const rows = result.rows.map((row) => ({
      productId: row.productId ?? row.product_id,
      productName: row.productName ?? row.product_name,
      productType: row.productType ?? row.product_type,
      unitsSold: row.unitsSold ?? row.units_sold,
      orderCount: row.orderCount ?? row.order_count,
      salesValue: row.salesValue ?? row.sales_value
    }));

    renderTable(rows);
    updateStatCards(rows);
    message.className = "message hidden";
  } catch (error) {
    clearTable();
    showMessage(message, error.message, "error");
  } finally {
    button.disabled = false;
  }
}

// TODO: Students to implement this function  


// =============================================================
// TODO: Implement this function to render the table
// This function should:
// 1. Accept an array of rows as a parameter
// 2. Loop through the rows and generate HTML table rows
// 3. Dispaly the rows in the table body
// =============================================================
function renderTable(rows) {
  const tbody = document.getElementById("summaryTableBody");
  tbody.replaceChildren();

  document.getElementById("resultCount").textContent =
    `${rows.length} product${rows.length === 1 ? "" : "s"}`;

  if (rows.length === 0) {
    const cell = tbody.insertRow().insertCell();
    cell.colSpan = 6;
    cell.className = "table-placeholder";
    cell.textContent = "No completed sales match these filters.";
    return;
  }

  for (const row of rows) {
    const tr = tbody.insertRow();
    const values = [
      row.productId,
      row.productName,
      row.productType,
      row.unitsSold,
      row.orderCount,
      `S$${Number(row.salesValue).toFixed(2)}`
    ];

    for (const value of values) {
      tr.insertCell().textContent = value ?? "";
    }
  }
}
// TODO: Students to implement this function


// =============================================================
// TODO: Implement this function to update the stat cards
// This function should:
// 1. Accept an array of rows as a parameter
// 2. Calculate the total orders, total revenue, total customers
//    and average order value 
// 3. Display the values in the stat cards
// =============================================================
function updateStatCards(rows) {
  const units = rows.reduce((sum, row) => sum + Number(row.unitsSold), 0);
  const sales = rows.reduce((sum, row) => sum + Number(row.salesValue), 0);

  // Keep the original IDs so the existing clearTable function still works.
  document.getElementById("statTotalOrders").textContent = units;
  document.getElementById("statTotalRevenue").textContent = `S$${sales.toFixed(2)}`;
  document.getElementById("statTotalCustomers").textContent = rows.length;
  document.getElementById("statAvgOrder").textContent =
    units > 0 ? `S$${(sales / units).toFixed(2)}` : "–";
}
// TODO: Students to implement this function


function clearTable() {
  const tbody = document.getElementById("summaryTableBody");
  const countEl = document.getElementById("resultCount");
  countEl.textContent = "No data loaded";
  tbody.innerHTML = `
    <tr>
      <td colspan="6" class="table-placeholder">
        <div class="placeholder-content">
          <div class="placeholder-icon">📊</div>
          <p>Use the filters above and click <strong>Search</strong> to load data.</p>
        </div>
      </td>
    </tr>`;

  // Reset stat cards
  ["statTotalOrders", "statTotalRevenue", "statTotalCustomers", "statAvgOrder"]
    .forEach((id) => {
      document.getElementById(id).textContent = "–";
    });
}

function resetFilters() {
  const today = new Date();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(today.getMonth() - 6);

  document.getElementById("startDate").value = formatDate(sixMonthsAgo);
  document.getElementById("endDate").value = formatDate(today);
  document.getElementById("productCategory").value = "";
  document.getElementById("sortBy").value = "units_sold";
  document.getElementById("genderFilter").value = "";
  

  clearTable();
  document.getElementById("message").className = "message hidden";
}

// =============================================================
// TODO: Implement this function to export the table as CSV
// This function should:
// 1. Read the table rows from the HTML table
// 2. Convert the rows to CSV format
// 3. Trigger a file download
// =============================================================
function exportCSV() {
  const table = document.getElementById("summaryTable");
  const dataRows = [...table.tBodies[0].rows].filter((row) => row.cells.length === 6);

  if (dataRows.length === 0) {
    showMessage(document.getElementById("message"), "Load sales results before exporting.", "error");
    return;
  }

  const rows = [...table.tHead.rows, ...dataRows];
  const csv = rows.map((row) =>
    [...row.cells].map((cell, index) => {
      let value = cell.textContent.trim();

      // Keep product names and categories as text in spreadsheet apps.
      if ((index === 1 || index === 2) && /^[=+\-@]/.test(value)) {
        value = `'${value}`;
      }

      return `"${value.replace(/"/g, '""')}"`;
    }).join(",")
  ).join("\r\n");

  const file = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = url;
  link.download = "hydromax-sales-summary.csv";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
// Optional: Students to implement this function 


function showMessage(el, msg, type) {
  el.textContent = msg;
  el.className = `message ${type}`;
}

function logout() {
  localStorage.clear();
  window.location.href = "/auth/login";
}