// TODO: Implement the necessary code to retrieve and
// display all reviews for a product, along with their comments.
document.addEventListener("DOMContentLoaded", async () => {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "/auth/login";
    return;
  }

  const message = document.getElementById("reviewMessage");
  const list = document.getElementById("reviewList");

  try {
    const response = await fetch("/api/review", {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (response.status === 401 || response.status === 403) {
      window.location.href = "/auth/login";
      return;
    }

    if (!response.headers.get("content-type")?.includes("application/json")) {
      message.textContent = `Could not load reviews (HTTP ${response.status}).`;
      return;
    }

    const result = await response.json();

    if (!response.ok || !result.success || !Array.isArray(result.reviews)) {
      message.textContent = result.message || "Could not load your reviews.";
      return;
    }

    for (const review of result.reviews) {
      const item = document.createElement("li");
      const title = document.createElement("h2");
      const rating = document.createElement("p");
      const text = document.createElement("p");

     title.textContent = review.productName;
      rating.textContent = `Rating: ${review.rating}/5`;
      text.textContent = review.reviewText;

      const editLink = document.createElement("a");
editLink.href = `/review/update/?id=${encodeURIComponent(review.id)}`;
editLink.textContent = "Edit";

const deleteLink = document.createElement("a");
deleteLink.href = `/review/delete/?id=${encodeURIComponent(review.id)}`;
deleteLink.textContent = "Delete";

item.append(title, rating, text, editLink, " | ", deleteLink);
      list.append(item);
    }

    message.textContent = result.reviews.length ? "" : "You haven’t written any reviews yet.";
  } catch (error) {
    message.textContent = "Could not load your reviews. Check that the server is running.";
  }
});
