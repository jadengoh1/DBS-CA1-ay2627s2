document.addEventListener("DOMContentLoaded", async () => {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "/auth/login";
    return;
  }

  const form = document.getElementById("reviewForm");
  const message = document.getElementById("reviewMessage");
  const reviewId = new URLSearchParams(window.location.search).get("id");
  const method = form.dataset.method;
  const headers = { Authorization: `Bearer ${token}` };

  if (!reviewId || !/^[1-9]\d*$/.test(reviewId)) {
    message.textContent = "Choose a review from My Reviews first.";
    return;
  }

  try {
    const response = await fetch("/api/review", { headers });
    const result = await response.json();

    if (!response.ok || !result.success) {
      message.textContent = result.message || "Could not load your reviews.";
      return;
    }

    const review = result.reviews.find((item) => String(item.id) === reviewId);
    if (!review) {
      message.textContent = "This review could not be found in My Reviews.";
      return;
    }

    document.getElementById("productName").textContent = review.productName;

    if (method === "PUT") {
      document.getElementById("rating").value = review.rating;
      document.getElementById("reviewText").value = review.reviewText;
    } else {
      document.getElementById("reviewText").textContent = review.reviewText;
    }

    form.hidden = false;
    message.textContent = "";
  } catch {
    message.textContent = "Could not load the review.";
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector("button[type='submit']");
    button.disabled = true;
    message.textContent = "";

    try {
      const options = { method, headers };

      if (method === "PUT") {
        options.headers = { ...headers, "Content-Type": "application/json" };
        options.body = JSON.stringify({
          rating: document.getElementById("rating").valueAsNumber,
          reviewText: document.getElementById("reviewText").value
        });
      }

      const response = await fetch(`/api/review/${reviewId}`, options);
      const result = await response.json();

      if (!response.ok || !result.success) {
        message.textContent = result.message || "Could not apply the change.";
        return;
      }

      window.location.href = "/review/retrieve/all/";
    } catch {
      message.textContent = "Could not complete the request. Check My Reviews before trying again.";
    } finally {
      button.disabled = false;
    }
  });
});