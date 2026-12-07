// TODO: Implement the necessary code for create review functionality



// Auto-fill reviewId from URL query string (e.g., /review/update?reviewId=1)
const params = new URLSearchParams(window.location.search);
const urlReviewId = params.get("reviewId");
if (urlReviewId) {
    document.getElementById("reviewId").value = urlReviewId;
}

document.getElementById("updateReviewForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const messageEl = document.getElementById("message");
    const token = localStorage.getItem("token");

    const reviewId = document.getElementById("reviewId").value;
    const rating = parseInt(document.getElementById("rating").value, 10);
    const reviewText = document.getElementById("reviewText").value;

    try {
        const res = await fetch(`/api/review/${reviewId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ rating, reviewText }),
        });

        const data = await res.json();
        messageEl.textContent = data.message;
        messageEl.style.color = data.success ? "green" : "red";
    } catch (err) {
        messageEl.textContent = "Error updating review.";
        messageEl.style.color = "red";
    }
});