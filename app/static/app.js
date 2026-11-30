const byId = (id) => document.getElementById(id);
const state = {
  files: [],
  sessionId: (window.crypto && window.crypto.randomUUID) ? window.crypto.randomUUID() : "session-" + Date.now(),
  recognition: null,
  listening: false,
  busy: false
};

function notify(message) {
  const toast = byId("toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(notify.timer);
  notify.timer = window.setTimeout(() => toast.classList.remove("visible"), 3200);
}

function setBusy(value) {
  state.busy = value;
  byId("send-button").disabled = value;
  byId("upload-button").disabled = value || state.files.length === 0;
}

function renderFiles(names) {
  const list = byId("file-list");
  list.textContent = "";
  if (!names.length) {
    list.textContent = "No documents uploaded yet.";
  } else {
    names.forEach((name) => {
      const row = document.createElement("div");
      row.className = "file-row";
      row.textContent = name;
      list.appendChild(row);
    });
  }
  byId("clear-button").disabled = names.length === 0;
  byId("kb-status").classList.toggle("ready", names.length > 0);
}

function addMessage(role, text, sources) {
  byId("intro").hidden = true;
  const row = document.createElement("div");
  row.className = "message " + role;
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  row.appendChild(bubble);

  if (sources && sources.length) {
    const sourceRow = document.createElement("div");
    sourceRow.className = "sources";
    sourceRow.textContent = "Sources: " + sources.join(", ");
    row.appendChild(sourceRow);
  }
  byId("messages").appendChild(row);
  byId("messages").scrollTop = byId("messages").scrollHeight;
  return row;
}

function speak(text) {
  if (!byId("tts-toggle").checked || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.onstart = () => { byId("stop-button").disabled = false; };
  utterance.onend = utterance.onerror = () => { byId("stop-button").disabled = true; };
  window.speechSynthesis.speak(utterance);
}

async function refreshHealth() {
  try {
    const response = await fetch("/api/health");
    const data = await response.json();
    byId("api-status").textContent = data.api_key_configured ? "API configured" : "API key needed";
    if (data.api_key_configured) byId("api-status").classList.add("ready");
    if (data.knowledge_base_ready) {
      byId("upload-status").textContent = "Knowledge base ready · " + data.file_count + " file(s) · " + data.chunk_count + " chunks";
      byId("kb-status").classList.add("ready");
      byId("clear-button").disabled = false;
    }
  } catch {
    byId("api-status").textContent = "Backend unavailable";
  }
}

byId("file-input").addEventListener("change", (event) => {
  const selected = Array.from(event.target.files || []);
  const known = new Set(state.files.map((file) => file.name));
  selected.forEach((file) => {
    if (known.has(file.name)) return;
    if (!/\.(pdf|txt)$/i.test(file.name)) return;
    if (file.size > 10 * 1024 * 1024) {
      notify(file.name + " exceeds the 10 MB limit.");
      return;
    }
    state.files.push(file);
  });
  if (state.files.length > 5) state.files = state.files.slice(0, 5);
  renderFiles(state.files.map((file) => file.name));
  byId("upload-button").disabled = state.files.length === 0 || state.busy;
  event.target.value = "";
});

byId("upload-button").addEventListener("click", async () => {
  if (!state.files.length || state.busy) return;
  const form = new FormData();
  state.files.forEach((file) => form.append("files", file));
  setBusy(true);
  byId("upload-status").textContent = "Uploading and indexing documents…";
  try {
    const response = await fetch("/api/upload", { method: "POST", body: form });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Upload failed.");
    state.files = [];
    renderFiles(data.files);
    byId("upload-status").textContent = "Knowledge base ready · " + data.file_count + " file(s) · " + data.chunk_count + " chunks";
    notify("Knowledge base is ready.");
  } catch (error) {
    byId("upload-status").textContent = error.message;
    notify(error.message);
  } finally {
    setBusy(false);
    byId("upload-button").disabled = state.files.length === 0;
  }
});

byId("clear-button").addEventListener("click", async () => {
  if (!window.confirm("Clear the current knowledge base and chat session?")) return;
  try {
    const response = await fetch("/api/knowledge-base", { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Clear failed.");
    state.files = [];
    renderFiles([]);
    byId("upload-status").textContent = data.message;
    byId("messages").textContent = "";
    byId("intro").hidden = false;
    state.sessionId = (window.crypto && window.crypto.randomUUID) ? window.crypto.randomUUID() : "session-" + Date.now();
    notify("Knowledge base cleared.");
  } catch (error) {
    notify(error.message);
  }
});

async function sendMessage(value) {
  const message = value.trim();
  if (!message || state.busy) return;
  byId("message-input").value = "";
  addMessage("user", message);
  const waiting = addMessage("assistant", "Searching your documents…");
  setBusy(true);
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, session_id: state.sessionId })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Chat request failed.");
    waiting.remove();
    addMessage("assistant", data.answer, data.sources || []);
    speak(data.answer);
  } catch (error) {
    waiting.remove();
    addMessage("assistant", "I could not complete that request. " + error.message);
    notify(error.message);
  } finally {
    setBusy(false);
  }
}

byId("chat-form").addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(byId("message-input").value);
});
byId("message-input").addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    byId("chat-form").requestSubmit();
  }
});
document.querySelectorAll(".suggestion").forEach((button) => {
  button.addEventListener("click", () => sendMessage(button.dataset.question || ""));
});
byId("stop-button").addEventListener("click", () => {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  byId("stop-button").disabled = true;
});

function configureSpeechRecognition() {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    byId("mic-button").disabled = true;
    byId("mic-button").title = "Speech recognition is not supported. Try Chrome or Edge.";
    return;
  }
  const recognition = new Recognition();
  state.recognition = recognition;
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => {
    state.listening = true;
    byId("listening").hidden = false;
    byId("mic-button").classList.add("active");
  };
  recognition.onresult = (event) => {
    const transcript = event.results && event.results[0] && event.results[0][0]
      ? event.results[0][0].transcript : "";
    byId("message-input").value = transcript;
    byId("message-input").focus();
    notify("Transcript added. Review it, then press Send.");
  };
  recognition.onerror = (event) => {
    const detail = event.error === "not-allowed"
      ? "Microphone permission was denied."
      : "Speech recognition error: " + event.error;
    notify(detail);
  };
  recognition.onend = () => {
    state.listening = false;
    byId("listening").hidden = true;
    byId("mic-button").classList.remove("active");
  };
}
byId("mic-button").addEventListener("click", () => {
  if (!state.recognition) {
    notify("Speech input is unavailable in this browser.");
    return;
  }
  try {
    if (state.listening) state.recognition.stop();
    else state.recognition.start();
  } catch {
    notify("Microphone could not start. Check browser permission.");
  }
});

configureSpeechRecognition();
refreshHealth();
