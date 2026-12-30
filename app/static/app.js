
const $ = id => document.getElementById(id);

let history = [];
let attachedText = "";

const messages = $("messages");
const promptBox = $("prompt");
const welcome = $("welcome");

function addMessage(role, text) {
  const row = document.createElement("div");
  row.className = "message " + role;

  const label = document.createElement("span");
  label.className = "message-label";
  label.textContent = role === "user" ? "YOU" : "ONE HUB AI";

  const content = document.createElement("div");
  content.textContent = text;

  row.append(label, content);
  messages.appendChild(row);
  row.scrollIntoView({behavior:"smooth",block:"end"});
}

async function send(text) {
  text = (text || promptBox.value).trim();
  if (!text) return;

  if (attachedText) {
    text += "\n\nAttached file:\n" + attachedText;
    attachedText = "";
    $("attachLabel").textContent =
      "AI can make mistakes. Check important information.";
  }

  welcome.classList.add("hidden");
  addMessage("user", text);
  const oldHistory = history.slice(-10);
  history.push({role:"user",content:text});

  promptBox.value = "";
  $("sendBtn").disabled = true;

  const loading = document.createElement("div");
  loading.className = "typing";
  loading.textContent = "ONE HUB AI is thinking...";
  messages.appendChild(loading);

  try {
    const response = await fetch("/api/chat", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        message:text,
        history:oldHistory
      })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Request failed");

    loading.remove();
    addMessage("assistant",data.reply);
    history.push({role:"assistant",content:data.reply});
    $("connection").textContent =
      data.mode === "live" ? "AI connected" : "Demo mode";

  } catch(error) {
    loading.remove();
    addMessage("assistant","Connection issue: " + error.message);
  }

  $("sendBtn").disabled = false;
  promptBox.focus();
}

$("sendBtn").addEventListener("click",() => send());

promptBox.addEventListener("keydown",event => {
  if(event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    send();
  }
});

promptBox.addEventListener("input",() => {
  promptBox.style.height = "auto";
  promptBox.style.height =
    Math.min(promptBox.scrollHeight,180) + "px";
});

document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click",() => send(button.dataset.prompt));
});

$("newChat").addEventListener("click",() => {
  history = [];
  messages.innerHTML = "";
  welcome.classList.remove("hidden");
  promptBox.focus();
});

document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click",() => {
    const tool = button.dataset.tool;

    ["chatView","imageView","voiceView","filesView"].forEach(id => {
      $(id).classList.add("hidden");
    });

    $(tool + "View").classList.remove("hidden");
    $("composerWrap").classList.toggle("hidden",tool !== "chat");

    $("pageTitle").textContent = " / " +
      ({chat:"AI Chat",image:"Image Studio",
        voice:"Voice Assistant",files:"Document Helper"}[tool]);

    document.querySelectorAll(".nav-item").forEach(item => {
      item.classList.toggle("active",item === button);
    });

    $("sidebar").classList.remove("open");
  });
});

$("menuBtn").addEventListener("click",() => {
  $("sidebar").classList.toggle("open");
});

$("micBtn").addEventListener("click",() => {
  const Speech = window.SpeechRecognition ||
                 window.webkitSpeechRecognition;

  if(!Speech) {
    addMessage("assistant","Speech recognition is not supported in this browser.");
    return;
  }

  const recognition = new Speech();
  recognition.lang = "hi-IN";
  recognition.onresult = event => {
    promptBox.value +=
      (promptBox.value ? " " : "") +
      event.results[0][0].transcript;
  };
  recognition.onerror = () => {
    addMessage("assistant","Microphone permission failed.");
  };
  recognition.start();
});

$("voiceTest").addEventListener("click",() => {
  $("voiceStatus").textContent =
    ("speechSynthesis" in window)
    ? "Text-to-speech is supported."
    : "Text-to-speech is not supported.";
});

$("fileInput").addEventListener("change",async event => {
  const file = event.target.files[0];
  if(!file) return;

  if(file.size > 500000) {
    $("fileStatus").textContent = "File must be smaller than 500 KB.";
    return;
  }

  attachedText = await file.text();
  $("fileStatus").textContent =
    file.name + " loaded. It will be added to your next message.";
  $("attachLabel").textContent = "File ready: " + file.name;
});

fetch("/api/health")
.then(response => response.json())
.then(data => {
  $("connection").textContent =
    data.ai_configured ? "AI connected" : "Demo mode";
})
.catch(() => {
  $("connection").textContent = "Offline";
});
