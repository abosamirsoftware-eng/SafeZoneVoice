import { Room } from "https://cdn.jsdelivr.net/npm/livekit-client/dist/livekit-client.esm.mjs";

let room;
let isAdmin = false;

window.join = async function () {

  const name = document.getElementById("name").value;

  const res = await fetch("/.netlify/functions/token?identity=" + name);
  const data = await res.json();

  room = new Room();

  await room.connect(data.url, data.token);

  await room.localParticipant.setMicrophoneEnabled(true);

  const meta = JSON.parse(room.localParticipant.metadata || "{}");
  isAdmin = meta.role === "admin";

  document.getElementById("status").innerText =
    "Connected as " + name + (isAdmin ? " 👑 ADMIN" : "");

  setupUI();
};

/* 🎛️ Admin Controls */
function setupUI() {

  const micBtn = document.getElementById("micBtn");
  micBtn.disabled = false;

  micBtn.onclick = async () => {
    const enabled = !room.localParticipant.isMicrophoneEnabled;
    await room.localParticipant.setMicrophoneEnabled(enabled);
  };

  if (isAdmin) {
    createAdminPanel();
  }
}

/* 👑 Admin Panel */
function createAdminPanel() {

  const panel = document.createElement("div");
  panel.style.marginTop = "20px";

  const title = document.createElement("h3");
  title.innerText = "👑 Admin Panel";

  const muteAllBtn = document.createElement("button");
  muteAllBtn.innerText = "Mute All";

  const unmuteAllBtn = document.createElement("button");
  unmuteAllBtn.innerText = "Unmute All";

  panel.appendChild(title);
  panel.appendChild(muteAllBtn);
  panel.appendChild(unmuteAllBtn);

  document.body.appendChild(panel);

  /* 🔇 Mute All */
  muteAllBtn.onclick = async () => {
    room.remoteParticipants.forEach(p => {
      p.audioTracks.forEach(pub => {
        pub.setMuted(true);
      });
    });
  };

  /* 🔊 Unmute All */
  unmuteAllBtn.onclick = async () => {
    room.remoteParticipants.forEach(p => {
      p.audioTracks.forEach(pub => {
        pub.setMuted(false);
      });
    });
  };
}