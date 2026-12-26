// TODO: Implement the necessary code for create review functionality

document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "/auth/login";
    return;
  }

  document.getElementById("navUsername").textContent =
    localStorage.getItem("username") || "User";

  const form = document.getElementById("reviewForm");
  const message = document.getElementById("reviewMessage");
  const submitButton = form.querySelector("button[type='submit']");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    submitButton.disabled = true;
    message.textContent = "";

    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          productId: document.getElementById("productId").valueAsNumber,
          rating: document.getElementById("rating").valueAsNumber,
          reviewText: document.getElementById("reviewText").value
        })
      });

      if (!response.headers.get("content-type")?.includes("application/json")) {
        message.textContent = `The review API returned HTTP ${response.status}.`;
        return;
      }

      const result = await response.json();
      if (!response.ok || !result.success) {
        message.textContent = result.message || "Could not save the review.";
        return;
      }

      message.textContent = "Review saved successfully.";
      form.reset();
    } catch (error) {
      message.textContent = "Could not reach the server. Check that the app is running.";
    } finally {
      submitButton.disabled = false;
    }
  });
});