/********************************
 * FEEDBACK FORM HANDLER
 * Uses Supabase Edge Function
 ********************************/

const FEEDBACK_ENDPOINT =
  "https://hrgtnhazbywagrhinlnv.supabase.co/functions/v1/submit-feedback";

document.addEventListener("DOMContentLoaded", () => {
  const feedbackBtn = document.getElementById("feedback-btn");
  if (!feedbackBtn) return; // prevents errors on other pages

  feedbackBtn.addEventListener("click", submitFeedback);
});

async function submitFeedback() {
  console.log("submit form triggered");

  const messageEl = document.getElementById("feedback-message");
  const emailEl = document.getElementById("feedback-email");
  const statusEl = document.getElementById("feedback-status");

  const message = messageEl.value.trim();
  const email = emailEl.value.trim();

  if (!message) {
    statusEl.innerText = "Please write your feedback.";
    return;
  }

  statusEl.innerText = "Sending feedback...";

  try {
    const response = await fetch(FEEDBACK_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message,
        email: email || null,
      }),
    });

    if (!response.ok) {
      throw new Error("Request failed");
    }

    statusEl.innerText = "Thank you for your feedback 🙌";
    messageEl.value = "";
    emailEl.value = "";
  } catch (error) {
    console.error("Feedback error:", error);
    statusEl.innerText =
      "Something went wrong. Please try again later.";
  }
}
