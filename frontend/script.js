const API = "http://localhost:3000/api";

document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const profileForm = document.getElementById("profileForm");
  const messageForm = document.getElementById("messageForm");
  const eventForm = document.getElementById("eventForm");
  const announcementForm = document.getElementById("announcementForm");

  if (loginForm) {
    loginForm.onsubmit = async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(loginForm));
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      const json = await res.json();
      if (json.token) {
        localStorage.setItem("token", json.token);
        localStorage.setItem("user", JSON.stringify(json.user));
        window.location.href = "profile.html";
      } else {
        alert("Login failed");
      }
    };
  }

  if (registerForm) {
    registerForm.onsubmit = async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(registerForm));
      await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      window.location.href = "index.html";
    };
  }

  if (profileForm) {
    fetch(`${API}/profile/${user.alumni_id}`)
      .then(res => res.json())
      .then(data => {
        profileForm.name.value = data.name;
        profileForm.email.value = data.email;
        profileForm.batch_year.value = data.batch_year;
      });

    profileForm.onsubmit = async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(profileForm));
      await fetch(`${API}/profile/${user.alumni_id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      alert("Profile updated");
    };
  }

  if (messageForm) {
    messageForm.onsubmit = async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(messageForm));
      data.sender_id = user.alumni_id;
      await fetch(`${API}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      alert("Message sent");
    };

    fetch(`${API}/messages/${user.alumni_id}`)
      .then(res => res.json())
      .then(msgs => {
        const list = document.getElementById("messagesList");
        list.innerHTML = msgs.map(m => `<p><b>${m.sender_id}</b>: ${m.content}</p>`).join('');
      });
  }

  if (eventForm) {
    eventForm.onsubmit = async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(eventForm));
      await fetch(`${API}/events`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      alert("Event created");
    };

    fetch(`${API}/events`)
      .then(res => res.json())
      .then(events => {
        const list = document.getElementById("eventList");
        list.innerHTML = events.map(ev => `<p><b>${ev.title}</b> - ${ev.date}<br>${ev.description}</p>`).join('');
      });
  }

  if (announcementForm) {
    announcementForm.onsubmit = async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(announcementForm));
      await fetch(`${API}/announcements`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      alert("Announcement posted");
    };

    fetch(`${API}/announcements`)
      .then(res => res.json())
      .then(list => {
        const out = document.getElementById("announcementList");
        out.innerHTML = list.map(a => `<p><b>${a.title}</b> - ${a.date_posted}<br>${a.content}</p>`).join('');
      });
  }
});
