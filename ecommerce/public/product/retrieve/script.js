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

// =============================================================
// TODO: Implement this function to create a comment
// This function should:
// 1. Read the review ID and comment text from the form
// 2. Send a POST request to /api/comment/create
// 3. Display a success or error message
// =============================================================
async function createComment(reviewId, form, parentCommentId = null) {
  const token = localStorage.getItem("token");
  const commentText = form.elements.namedItem("commentText").value.trim();
  const message = form.querySelector("[role='status']");
  const submitButton = form.querySelector("button[type='submit']");

  if (!commentText) {
    message.textContent = "Enter a comment first.";
    return false;
  }

  submitButton.disabled = true;
  message.textContent = "";

  try {
    const response = await fetch(
      `/api/comment/review/${encodeURIComponent(reviewId)}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ commentText, parentCommentId })
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      message.textContent = result.message || "Could not save the comment.";
      return false;
    }

    form.reset();
    message.textContent = parentCommentId === null ? "Comment posted." : "Reply posted.";
    return true;
  } catch {
    message.textContent = "Could not save the comment. Check that the server is running.";
    return false;
  } finally {
    submitButton.disabled = false;
  }
}
  // TODO: Students to implement this function


// =============================================================
// TODO: Implement this function to delete a comment
// This function should:
// 1. Read the comment ID from the form
// 2. Send a DELETE request to /api/comment/delete
// 3. Display a success or error message
// =============================================================
async function deleteComment(commentId) {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `/api/comment/${encodeURIComponent(commentId)}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Could not delete the comment.");
  }
}
  // TODO: Students to implement this function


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
        <div class="no-results-icon">🔍</div>
        <h3>No products found</h3>
        <p>Try adjusting your search or filter.</p>
      </div>`;
    return;
  }

  grid.innerHTML = products.map((p) => {
    const stockClass = p.stockQuantity === 0 ? "out" : p.stockQuantity < 20 ? "low" : "";
    const stockLabel = p.stockQuantity === 0 ? "Out of Stock" : `${p.stockQuantity} in stock`;

    return `
      <div class="product-card">
        <div class="product-image-wrapper">
          <div class="product-image-placeholder">🍶</div>
          <span class="product-type-badge">${p.productType || "Bottle"}</span>
        </div>
        <div class="product-body">
          <div class="product-name">${p.name}</div>
          <div class="product-description">${p.description || "No description available."}</div>
          <div class="product-country">🌏 Made in ${p.country || "N/A"}</div>
          <div class="product-meta">
            <span class="product-price">S$${parseFloat(p.unitPrice).toFixed(2)}</span>
            <span class="product-stock ${stockClass}">${stockLabel}</span>
          </div>
          <button class="btn-review" onclick="goToReview(${p.id}, '${encodeURIComponent(p.name)}')">
            ✍️ Write a Review
          </button>
          <button type="button" class="btn-review" onclick="showProductReviews(${Number(p.id)})">
            View Reviews
          </button>
        </div>
      </div>`;
  }).join("");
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

function reviewElement(tag, text = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

async function fetchReviewData(url) {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
  });

  if (!response.headers.get("content-type")?.includes("application/json")) {
    throw new Error(`The server returned HTTP ${response.status}.`);
  }

  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(result.message || "Could not load the reviews or comments.");
  }

  return result;
}

async function showProductReviews(productId) {
  let section = document.getElementById("productReviews");

  if (!section) {
    section = reviewElement("section");
    section.id = "productReviews";
    document.getElementById("productGrid").after(section);
  }

  section.classList.add("product-reviews");
  section.hidden = false;

  const heading = reviewElement("h2", "Product Reviews");
  const status = reviewElement("p", "Loading reviews…");
  status.setAttribute("role", "status");
  const list = reviewElement("div");

  section.replaceChildren(heading, status, list);
  section.scrollIntoView({ block: "start" });

  try {
    const { product, reviews } = await fetchReviewData(
      `/api/product/retrieve/${encodeURIComponent(productId)}`
    );

    if (!list.isConnected) return;

    if (!Array.isArray(reviews)) {
      throw new Error("The product API did not return reviews. Check getProductById.");
    }

    heading.textContent = `Reviews for ${product.name}`;
    status.textContent = reviews.length ? "" : "This product has no reviews yet.";

    const username = localStorage.getItem("username");

    for (const review of reviews) {
      const author = review.memberUsername ?? review.member_username;
      const card = reviewElement("article", "", "product-review");
      const thread = reviewElement("div", "", "comment-thread");
      const threadStatus = reviewElement("p");
      threadStatus.setAttribute("role", "status");

      const reloadComments = (notice = "") =>
        showCommentThread(review.id, author, thread, threadStatus, notice);

      card.append(
        reviewElement("h3", `${author || "Member"} · ${review.rating}/5`),
        reviewElement("p", review.reviewText ?? review.review_text),
        reviewElement("h4", "Comments"),
        threadStatus,
        thread
      );

      if (author !== username) {
        card.append(makeCommentForm(review.id, null, reloadComments));
      }

      list.append(card);
      reloadComments();
    }
  } catch (error) {
    status.textContent = error.message;
  }
}

function makeCommentForm(reviewId, parentCommentId, reloadComments) {
  const form = reviewElement("form", "", "comment-form");
  const isReply = parentCommentId !== null;
  const label = reviewElement("label", isReply ? "Your reply" : "Your comment");
  const field = reviewElement("textarea");

  field.name = "commentText";
  field.rows = 2;
  field.required = true;
  label.append(field);

  const button = reviewElement("button", isReply ? "Post Reply" : "Post Comment");
  button.type = "submit";

  const status = reviewElement("p");
  status.setAttribute("role", "status");
  form.append(label, button, status);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (await createComment(reviewId, form, parentCommentId)) {
      await reloadComments(isReply ? "Reply posted." : "Comment posted.");
    }
  });

  return form;
}

async function showCommentThread(reviewId, reviewAuthor, thread, status, notice) {
  status.textContent = "Loading comments…";

  try {
    const { comments } = await fetchReviewData(
      `/api/comment/review/${encodeURIComponent(reviewId)}`
    );

    const username = localStorage.getItem("username");
    const list = reviewElement("ul", "", "comment-list");
    const nodes = new Map();

    const reloadComments = (message = "") =>
      showCommentThread(reviewId, reviewAuthor, thread, status, message);

    for (const comment of comments) {
      const deleted = comment.isDeleted ?? comment.is_deleted;
      const text = comment.commentText ?? comment.comment_text;
      const item = reviewElement("li", "", "comment-item");
      const replies = reviewElement("ul", "", "comment-replies");

      item.append(reviewElement(
        "p",
        deleted ? "[Deleted comment]" : `${comment.username}: ${text}`
      ));

      if (!deleted && (username !== reviewAuthor || comment.username !== username)) {
        const replyButton = reviewElement("button", "Reply");
        replyButton.type = "button";

        const replyForm = makeCommentForm(reviewId, comment.id, reloadComments);
        replyForm.hidden = true;

        replyButton.addEventListener("click", () => {
          replyForm.hidden = !replyForm.hidden;
          if (!replyForm.hidden) replyForm.elements.namedItem("commentText").focus();
        });

        item.append(replyButton, replyForm);
      }

      if (!deleted && comment.username === username) {
        const deleteButton = reviewElement("button", "Delete Comment");
        deleteButton.type = "button";

        deleteButton.addEventListener("click", async () => {
          if (!window.confirm("Delete this comment?")) return;

          deleteButton.disabled = true;

          try {
            await deleteComment(comment.id);
            await reloadComments("Comment deleted.");
          } catch (error) {
            status.textContent = error.message;
          } finally {
            deleteButton.disabled = false;
          }
        });

        item.append(deleteButton);
      }

      nodes.set(String(comment.id), { item, replies });
    }

    for (const comment of comments) {
      const node = nodes.get(String(comment.id));
      const parentId = comment.parentCommentId ?? comment.parent_comment_id;
      const parent = nodes.get(String(parentId));

      (parent ? parent.replies : list).append(node.item);
    }

    for (const { item, replies } of nodes.values()) {
      if (replies.childElementCount) item.append(replies);
    }

    thread.replaceChildren(list);
    status.textContent = notice || (comments.length ? "" : "No comments yet.");
  } catch (error) {
    status.textContent = error.message;
  }
}