
const $ = (selector) => document.querySelector(selector);

const backdrop = $("#modalBackdrop");
const title = $("#windowTitle");
const content = $("#windowContent");

const defaultState = {
  notes: "things to do ♡\n- find my angel necklace\n- ask nat about training\n- movie night\n- annoy bucky",
  theme: "pink",
  font: "system",
  wallpaper: "pink",
  customWallpaper: "",
  chats: [
    { who: "peter", text: "hey cassie!! movie night later?" },
    { who: "you", text: "obviously. choosing the film is my job." },
    { who: "peter", text: "i was hoping you'd say that :)" }
  ],
  posts: [
    {
      id: 1,
      caption: "movie night!! peter picked the snacks. questionable decision. ♡",
      likes: 12,
      liked: false
    },
    {
      id: 2,
      caption: "a quiet afternoon at the compound ✿",
      likes: 28,
      liked: false
    }
  ]
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem("starkPhoneState") || "{}");
    return { ...defaultState, ...saved };
  } catch {
    return { ...defaultState };
  }
}

let state = loadState();

function save() {
  try {
    localStorage.setItem("starkPhoneState", JSON.stringify(state));
  } catch {
    alert("Your phone storage is full. Try removing your custom wallpaper.");
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

const appNames = {
  messages: "Messages",
  photos: "Photos",
  instagram: "Instagram",
  notes: "Notes",
  calendar: "Calendar",
  jarvis: "J.A.R.V.I.S.",
  stark: "Stark Industries",
  settings: "Settings",
  phone: "Phone",
  music: "Music",
  browser: "Browser"
};

function applySettings() {
  document.documentElement.dataset.theme = state.theme || "pink";

  const fonts = {
    system: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    serif: 'Georgia, serif',
    rounded: '"Trebuchet MS", sans-serif'
  };

  document.documentElement.style.setProperty(
    "--font-main",
    fonts[state.font] || fonts.system
  );

  if (state.customWallpaper) {
    document.documentElement.style.setProperty(
      "--wallpaper-image",
      `url("${state.customWallpaper}")`
    );
  } else {
    document.documentElement.style.removeProperty("--wallpaper-image");
  }
}

function openApp(name) {
  backdrop.classList.remove("hidden");
  title.textContent = appNames[name] || name;

  const views = {

    messages: `
      <div class="panel-card">
        <h3>Peter Parker ♡</h3>
        <p class="muted">your most recent conversation</p>
      </div>

      <div id="chatList">
        ${state.chats.map(message => `
          <div class="chat ${message.who === "you" ? "mine" : ""}">
            ${escapeHTML(message.text)}
          </div>
        `).join("")}
      </div>

      <input class="field" id="messageInput"
        placeholder="Message Peter…">

      <button class="action" id="sendMessage">Send</button>
      <p class="small-note">your fictional conversation ♡</p>
    `,

    photos: `
      <div class="panel-card">
        <h3>Your photo library</h3>
        <p class="muted">Choose pictures from your device to preview them here.</p>
        <input class="field" type="file" id="photoInput"
          accept="image/*" multiple>
      </div>
      <div id="photoPreview"></div>
    `,

    instagram: `
      <div class="panel-card">
        <h3>cassie.stark ♡</h3>
        <p class="muted">a little photo diary from the compound</p>
      </div>

      <div class="panel-card">
        <h3>new post ✿</h3>
        <textarea class="field" id="postCaption"
          rows="3" placeholder="write a caption..."></textarea>
        <button class="action" id="createPost">Share post</button>
      </div>

      <div id="postList">
        ${renderPosts()}
      </div>
    `,

    notes: `
      <h3>Notes ♡</h3>
      <textarea class="field" id="notesArea"
        rows="10">${escapeHTML(state.notes)}</textarea>
      <button class="action" id="saveNote">Save note</button>
      <p class="small-note">saved on this device.</p>
    `,

    calendar: `
      <div class="panel-card">
        <h3>Coming up ♡</h3>
        <p>✿ Movie night</p>
        <p>♡ Training with Natasha</p>
        <p>✦ Dinner with the Avengers</p>
      </div>
    `,

    jarvis: `
      <div class="panel-card">
        <h3>Good evening, Miss Stark.</h3>
        <p>All compound systems are operational.</p>
        <p class="muted">J.A.R.V.I.S. interface preview</p>
      </div>
    `,

    stark: `
      <div class="panel-card">
        <h3>STARK INDUSTRIES</h3>
        <p>Innovation for a better tomorrow.</p>
        <p class="muted">Personal dashboard prototype.</p>
      </div>
    `,

    settings: `
      <h3>Personalise your phone ♡</h3>

      <div class="setting-group">
        <h3>Colour theme</h3>
        <p class="muted">Choose the overall look of your phone.</p>

        <div class="wallpaper-options">
          <button class="wallpaper-option" data-theme="pink">
            <span class="preview-icon" style="background:#e9c5c6"></span>
            Dusty pink
          </button>

          <button class="wallpaper-option" data-theme="cream">
            <span class="preview-icon" style="background:#fff0dc"></span>
            Cream
          </button>

          <button class="wallpaper-option" data-theme="dark">
            <span class="preview-icon" style="background:#383239"></span>
            Midnight
          </button>
        </div>
      </div>

      <div class="setting-group">
        <h3>Custom wallpaper</h3>
        <p class="muted">Upload a picture from your iPad.</p>

        <input class="field" type="file" id="wallpaperInput"
          accept="image/*">

        <button class="action secondary" id="removeWallpaper">
          Remove custom wallpaper
        </button>
      </div>

      <div class="setting-group">
        <h3>Font style</h3>
        <select class="field" id="fontSelect">
          <option value="system">Default iPhone style</option>
          <option value="serif">Elegant serif</option>
          <option value="rounded">Rounded</option>
        </select>
      </div>

      <div class="panel-card">
        <h3>Backup your phone</h3>
        <p class="muted">Save your messages, posts and settings.</p>
        <button class="action" id="exportData">Export backup</button>

        <label class="small-note">
          Restore backup
          <input class="field" type="file" id="importData"
            accept=".json,application/json">
        </label>
      </div>
    `,

    phone: `
      <div class="panel-card">
        <h3>Favourites ♡</h3>
        <p>Peter Parker</p>
        <p>Natasha Romanoff</p>
        <p>Bucky Barnes</p>
        <p>Sam Wilson</p>
        <p class="muted">Fictional contacts only.</p>
      </div>
    `,

    music: `
      <div class="panel-card">
        <h3>Now playing ♫</h3>
        <p>Space Song — Beach House</p>
        <p class="muted">Music player interface preview.</p>
      </div>
    `,

    browser: `
      <div class="panel-card">
        <h3>Stark Search</h3>
        <input class="field" placeholder="Search the web...">
        <p class="muted">A fictional browser app.</p>
      </div>
    `
  };

  content.innerHTML = views[name] || "<p>Coming soon ♡</p>";

  wire(name);
}

function renderPosts() {
  return [...state.posts].reverse().map(post => `
    <div class="panel-card insta-post">
      <h3>cassie.stark ♡</h3>
      <div class="insta-caption">${escapeHTML(post.caption)}</div>

      <div class="insta-actions">
        <button class="action secondary" data-like="${post.id}">
          ${post.liked ? "♥ Liked" : "♡ Like"}
        </button>

        <span>${post.likes} likes</span>
      </div>
    </div>
  `).join("");
}

function wire(name) {

  if (name === "messages") {
    $("#sendMessage").onclick = () => {
      const input = $("#messageInput");
      const message = input.value.trim();

      if (!message) return;

      state.chats.push({
        who: "you",
        text: message
      });

      save();
      openApp("messages");
    };

    $("#messageInput").addEventListener("keydown", event => {
      if (event.key === "Enter") $("#sendMessage").click();
    });
  }

  if (name === "notes") {
    $("#saveNote").onclick = () => {
      state.notes = $("#notesArea").value;
      save();
      $("#saveNote").textContent = "Saved ✓";
    };
  }

  if (name === "instagram") {
    $("#createPost").onclick = () => {
      const caption = $("#postCaption").value.trim();

      if (!caption) {
        alert("Write a caption first ♡");
        return;
      }

      state.posts.push({
        id: Date.now(),
        caption,
        likes: 0,
        liked: false
      });

      save();
      openApp("instagram");
    };

    document.querySelectorAll("[data-like]").forEach(button => {
      button.onclick = () => {
        const post = state.posts.find(
          item => item.id === Number(button.dataset.like)
        );

        if (!post) return;

        post.liked = !post.liked;
        post.likes += post.liked ? 1 : -1;

        save();
        openApp("instagram");
      };
    });
  }

  if (name === "settings") {

    document.querySelectorAll("[data-theme]").forEach(button => {
      button.onclick = () => {
        state.theme = button.dataset.theme;
        save();
        applySettings();
        openApp("settings");
      };
    });

    $("#fontSelect").value = state.font || "system";

    $("#fontSelect").onchange = event => {
      state.font = event.target.value;
      save();
      applySettings();
    };

    $("#wallpaperInput").onchange = async event => {
      const file = event.target.files[0];

      if (!file) return;

      if (!file.type.startsWith("image/")) {
        alert("Please choose an image.");
        return;
      }

      try {
        const image = await compressImage(file);
        state.customWallpaper = image;
        save();
        applySettings();
        openApp("settings");
      } catch {
        alert("Sorry, that image couldn't be loaded.");
      }
    };

    $("#removeWallpaper").onclick = () => {
      state.customWallpaper = "";
      save();
      applySettings();
      openApp("settings");
    };

    $("#exportData").onclick = () => {
      const blob = new Blob(
        [JSON.stringify(state, null, 2)],
        { type: "application/json" }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "stark-phone-backup.json";
      link.click();

      URL.revokeObjectURL(url);
    };

    $("#importData").onchange = async event => {
      const file = event.target.files[0];

      if (!file) return;

      try {
        const imported = JSON.parse(await file.text());

        if (!imported || typeof imported !== "object" || Array.isArray(imported)) {
          throw new Error("Invalid backup");
        }

        state = { ...defaultState, ...imported };
        save();
        applySettings();

        alert("Your Stark Phone backup has been restored. ♡");
        openApp("settings");
      } catch {
        alert("That backup file couldn't be read.");
      }
    };
  }

  if (name === "photos") {
    $("#photoInput").onchange = event => {
      const preview = $("#photoPreview");
      preview.innerHTML = "";

      [...event.target.files].slice(0, 12).forEach(file => {
        const image = document.createElement("img");
        image.src = URL.createObjectURL(file);
        image.style.cssText =
          "width:76px;height:76px;object-fit:cover;border-radius:12px;margin:4px";

        preview.append(image);
      });
    };
  }
}

// Compress uploaded wallpaper images before saving them.
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const canvas = document.createElement("canvas");
        const maxSize = 1200;

        const scale = Math.min(
          1,
          maxSize / Math.max(image.width, image.height)
        );

        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };

      image.onerror = reject;
      image.src = reader.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Open apps from the home screen.
document.querySelectorAll("[data-app]").forEach(button => {
  button.addEventListener("click", () => {
    openApp(button.dataset.app);
  });
});

// Settings shortcut.
$("#settingsBtn").onclick = () => openApp("settings");

// Close app window.
$("#closeBtn").onclick = () => backdrop.classList.add("hidden");
$("#backBtn").onclick = () => backdrop.classList.add("hidden");

backdrop.addEventListener("click", event => {
  if (event.target === backdrop) {
    backdrop.classList.add("hidden");
  }
});

// Update the clock and date.
function updateClock() {
  const now = new Date();

  $("#dateText").textContent = now.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric"
  });

  $("#clock").textContent = now.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit"
  });
}

updateClock();
setInterval(updateClock, 30000);

// Apply saved settings.
applySettings();

// Register the offline service worker.
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("./service-worker.js").catch(() => {});
}
