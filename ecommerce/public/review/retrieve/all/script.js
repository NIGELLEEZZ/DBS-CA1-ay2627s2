window.addEventListener("DOMContentLoaded", async () => {
    const container = document.getElementById("reviewsContainer");
    const token = localStorage.getItem("token");

    try {
        const res = await fetch("/api/review", {
            headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();

        if (!data.success) {
            container.textContent = data.message;
            return;
        }

        if (data.reviews.length === 0) {
            container.textContent = "You have not written any reviews yet.";
            return;
        }

        container.innerHTML = data.reviews
            .map(
                (r) => `
        <div style="border:1px solid #ccc; padding:10px; margin-bottom:10px;">
          <h3>${r.productName} (Rating: ${r.rating}/5)</h3>
          <p>${r.reviewText}</p>
          <small>Last updated: ${new Date(r.lastUpdated).toLocaleString()}</small><br /><br />
          <a href="/review/update?reviewId=${r.reviewId}">Edit</a> |
          <a href="/review/delete?reviewId=${r.reviewId}">Delete</a>
        </div>
      `
            )
            .join("");
    } catch (err) {
        container.textContent = "Failed to load reviews.";
    }
});