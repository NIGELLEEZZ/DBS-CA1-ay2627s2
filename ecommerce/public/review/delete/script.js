// Auto-fill reviewId from URL query string (e.g., /review/delete?reviewId=1)
const params = new URLSearchParams(window.location.search);
const urlReviewId = params.get("reviewId");
if (urlReviewId) {
  document.getElementById("reviewId").value = urlReviewId;
}

document.getElementById("deleteReviewForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const messageEl = document.getElementById("message");
  const token = localStorage.getItem("token");
  const reviewId = document.getElementById("reviewId").value;

  try {
    const res = await fetch(`/api/review/${reviewId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    messageEl.textContent = data.message;
    messageEl.style.color = data.success ? "green" : "red";
  } catch (err) {
    messageEl.textContent = "Error deleting review.";
    messageEl.style.color = "red";
  }
});