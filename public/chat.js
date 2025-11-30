async function sendMessage() {
  const input = document.getElementById("userInput");
  const message = input.value.trim();

  if (!message) return;

  addMessage(message, "user");
  input.value = "";

  const response = await fetch("/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message })
  });

  const data = await response.json();

  addMessage(data.reply, "bot");
}

function addMessage(text, sender) {
  const container = document.getElementById("messages");

  const div = document.createElement("div");
  div.className = `message ${sender}`;
  div.textContent = text;

  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}
