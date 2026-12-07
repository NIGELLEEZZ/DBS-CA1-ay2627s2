let allProducts = [];

document.addEventListener("DOMContentLoaded", () => {
  const username = localStorage.getItem("username") || "User";
  document.getElementById("navUsername").textContent = username;

  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "/auth/login";
    return;
  }
  loadProducts();
});

async function loadProducts() {
  const token = localStorage.getItem("token");
  try {
    const res = await fetch("/api/product/retrieve/all", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (data.success) {
      allProducts = data.products;
      renderProducts(allProducts);
    } else {
      showError(data.message);
    }
  } catch (err) {
    showError("Failed to load products. Please try again.");
  }
}

function renderProducts(products) {
  const grid = document.getElementById("productGrid");
  const countEl = document.getElementById("productCount");

  countEl.textContent = `Showing ${products.length} product${products.length !== 1 ? "s" : ""}`;

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="no-results">
        <h3>No products found</h3>
        <p>Try adjusting your search or filter.</p>
      </div>`;
    return;
  }

  grid.innerHTML = products
    .map((p) => {
      const stockClass = p.stockQuantity === 0 ? "out" : p.stockQuantity < 20 ? "low" : "";
      const stockLabel = p.stockQuantity === 0 ? "Out of Stock" : `${p.stockQuantity} in stock`;
      return `
      <div class="product-card">
        <div class="product-image-wrapper">
          <div class="product-image-placeholder">🧴</div>
          <span class="product-type-badge">${p.productType || "Bottle"}</span>
        </div>
        <div class="product-body">
          <div class="product-name">${p.name}</div>
          <div class="product-description">${p.description || "No description available."}</div>
          <div class="product-country">Made in ${p.country || "N/A"}</div>
          <div class="product-meta">
            <span class="product-price">S$${parseFloat(p.unitPrice).toFixed(2)}</span>
            <span class="product-stock ${stockClass}">${stockLabel}</span>
          </div>
          <button class="btn-review" onclick="goToReview(${p.id}, '${encodeURIComponent(p.name)}')">
            Write a Review
          </button>
          <button class="btn-review" style="margin-top:6px; background:#444;" onclick="toggleReviews(${p.id})">
            View Reviews & Comments
          </button>
          <div id="reviews-box-${p.id}" style="display:none; margin-top:10px; border-top:1px solid #ddd; padding-top:8px;"></div>
        </div>
      </div>`;
    })
    .join("");
}

async function toggleReviews(productId) {
  const box = document.getElementById(`reviews-box-${productId}`);
  if (box.style.display === "block") {
    box.style.display = "none";
    return;
  }
  box.style.display = "block";
  box.innerHTML = "Loading reviews...";

  try {
    const res = await fetch(`/api/review/product/${productId}`);
    const data = await res.json();

    if (!data.success || data.reviews.length === 0) {
      box.innerHTML = "<p>No reviews yet for this product.</p>";
      return;
    }

    const htmlParts = await Promise.all(
      data.reviews.map(async (r) => {
        const cRes = await fetch(`/api/comment/${r.reviewId}`);
        const cData = await cRes.json();
        const comments = cData.success ? cData.comments : [];

        const commentsHtml = comments.length
          ? comments
            .map(
              (c) => `
              <div style="margin-left:${c.parentCommentId ? "20px" : "0px"}; padding:4px 0; border-left:2px solid #ccc; padding-left:8px; font-size:0.9em;">
                <strong>${c.username}</strong>: ${c.commentText}
                <button onclick="createComment(${r.reviewId}, ${c.commentId}, ${productId})" style="font-size:0.8em; margin-left:6px;">Reply</button>
                <button onclick="deleteComment(${c.commentId}, ${productId})" style="font-size:0.8em; color:red;">Delete</button>
              </div>`
            )
            .join("")
          : "<p style='font-size:0.85em; color:#666;'>No comments yet.</p>";

        return `
          <div style="background:#f9f9f9; padding:8px; margin-bottom:8px; border-radius:4px;">
            <div><strong>${r.username}</strong> — ${r.rating}/5</div>
            <p style="margin:4px 0;">${r.reviewText}</p>
            <div style="margin-top:6px;">
              ${commentsHtml}
              <div style="margin-top:6px;">
                <input type="text" id="comment-input-${r.reviewId}" placeholder="Add a comment..." style="width:70%;" />
                <button onclick="createComment(${r.reviewId}, null, ${productId})">Post</button>
              </div>
            </div>
          </div>`;
      })
    );

    box.innerHTML = htmlParts.join("");
  } catch (err) {
    box.innerHTML = "<p style='color:red;'>Failed to load reviews.</p>";
  }
}

async function createComment(reviewId, parentCommentId, productId) {
  const token = localStorage.getItem("token");
  let commentText = "";

  if (parentCommentId) {
    commentText = prompt("Enter your reply:");
  } else {
    const input = document.getElementById(`comment-input-${reviewId}`);
    commentText = input ? input.value.trim() : "";
  }

  if (!commentText) return;

  try {
    const res = await fetch("/api/comment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ reviewId, commentText, parentCommentId }),
    });
    const data = await res.json();
    alert(data.message);
    if (data.success) {
      document.getElementById(`reviews-box-${productId}`).style.display = "none";
      toggleReviews(productId);
    }
  } catch (err) {
    alert("Error posting comment.");
  }
}

async function deleteComment(commentId, productId) {
  const token = localStorage.getItem("token");
  try {
    const res = await fetch(`/api/comment/${commentId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    alert(data.message);
    if (data.success) {
      document.getElementById(`reviews-box-${productId}`).style.display = "none";
      toggleReviews(productId);
    }
  } catch (err) {
    alert("Error deleting comment.");
  }
}

function filterProducts() {
  const search = document.getElementById("searchInput").value.toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const sort = document.getElementById("sortFilter").value;

  let filtered = allProducts.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search) ||
      (p.description && p.description.toLowerCase().includes(search));
    const matchCategory = !category || p.productType === category;
    return matchSearch && matchCategory;
  });

  if (sort === "price-asc") filtered.sort((a, b) => a.unitPrice - b.unitPrice);
  else if (sort === "price-desc") filtered.sort((a, b) => b.unitPrice - a.unitPrice);
  else if (sort === "name-asc") filtered.sort((a, b) => a.name.localeCompare(b.name));

  renderProducts(filtered);
}

function goToReview(productId, productName) {
  localStorage.setItem("selectedProductId", productId);
  localStorage.setItem("selectedProductName", decodeURIComponent(productName));
  window.location.href = "/review/create";
}

function logout() {
  localStorage.clear();
  window.location.href = "/auth/login";
}

function showError(msg) {
  const el = document.getElementById("message");
  el.textContent = msg;
  el.className = "message error";
}