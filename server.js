
// ==========================================
// OWN MUSIC - JAVASCRIPT
// ==========================================

// 1. YOUTUBE API CONFIGURATION

const API_KEY = "AIzaSyCfzspSQbkNdQG7OvGEEJ5im64Vt170OCg"; // Replace with your YouTube API key

const API_URL = "https://www.googleapis.com/youtube/v3/search";

const MAX_RESULTS = 15;

// ==========================================
// 2. APPLICATION STATE
// ==========================================

let player = null;
let playerReady = false;
let currentVideo = null;

let searchResults = [];
let nextPageToken = "";

let selectedOrder = "relevance";
let isSearching = false;

let playlist = loadPlaylist();
let currentPlaylistIndex = -1;
let isPlaying = false;


// ==========================================
// 3. DOM REFERENCES
// ==========================================

const $ = id => document.getElementById(id);

const searchInput = $("searchInput");
const resultsContainer = $("results");
const statusBox = $("status");
const moreBtn = $("moreBtn");


// ==========================================
// 4. PLAYLIST STORAGE
// ==========================================

function loadPlaylist() {
  try {
    const saved = localStorage.getItem("sonoraPlaylist");
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed)
      ? parsed.filter(song =>
          song &&
          typeof song.id === "string" &&
          typeof song.title === "string"
        )
      : [];

  } catch (error) {
    return [];
  }
}

function savePlaylist() {
  localStorage.setItem(
    "sonoraPlaylist",
    JSON.stringify(playlist)
  );

  renderPlaylist();
}


// ==========================================
// 5. YOUTUBE SEARCH
// ==========================================

async function searchMusic(pageToken = "") {

  const query = searchInput.value.trim();

  if (!API_KEY || API_KEY === "YOUR_YOUTUBE_API_KEY") {
    showStatus("Please configure your YouTube API key.", true);
    return;
  }

  if (!query) {
    showStatus("Enter a song or artist name.", true);
    return;
  }

  if (isSearching) return;

  isSearching = true;

  $("searchBtn").disabled = true;
  $("searchBtn").textContent = "SEARCHING...";

  if (!pageToken) {
    searchResults = [];
    resultsContainer.innerHTML = "";
    nextPageToken = "";
    moreBtn.style.display = "none";
  }

  showStatus("Searching YouTube music...");

  try {

    const params = new URLSearchParams({
      part: "snippet",
      q: query,
      type: "video",
      maxResults: String(MAX_RESULTS),
      regionCode: "IN",
      relevanceLanguage: "en",
      safeSearch: "strict",
      videoEmbeddable: "true",
      order: selectedOrder,
      key: API_KEY
    });

    if (pageToken) {
      params.set("pageToken", pageToken);
    }

    const response = await fetch(
      API_URL + "?" + params.toString()
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error?.message || "YouTube API error"
      );
    }

    const videos = (data.items || [])
      .filter(item =>
        item.id?.kind === "youtube#video" &&
        item.id.videoId
      )
      .map(item => ({
        id: item.id.videoId,
        title: item.snippet.title,
        channel: item.snippet.channelTitle,
        description: item.snippet.description,
        thumbnail:
          item.snippet.thumbnails?.high?.url ||
          item.snippet.thumbnails?.medium?.url ||
          "",
        published: item.snippet.publishedAt
      }));

    searchResults = pageToken
      ? [...searchResults, ...videos]
      : videos;

    nextPageToken = data.nextPageToken || "";

    displayResults(videos, Boolean(pageToken));

    $("resultTitle").textContent = "Results: " + query;

    $("resultCount").textContent =
      searchResults.length + " videos";

    moreBtn.style.display =
      nextPageToken ? "block" : "none";

    showStatus(
      videos.length ? "" : "No videos found."
    );

  } catch (error) {

    showStatus("Error: " + error.message, true);
    console.error(error);

  } finally {

    isSearching = false;
    $("searchBtn").disabled = false;
    $("searchBtn").textContent = "SEARCH ↗";

  }
}
const downloadButton = document.createElement("button");

downloadButton.className = "download-btn";
downloadButton.textContent = "↓ DOWNLOAD";

downloadButton.disabled = !video.downloadUrl;

downloadButton.title = video.downloadUrl
    ? "Download authorized audio"
    : "Download unavailable for this YouTube video";

downloadButton.addEventListener("click", () => {
    downloadAuthorizedTrack(video);
});

buttons.append(
    playButton,
    addButton,
    downloadButton
);
// ==========================================
// AUTHORIZED MUSIC DOWNLOAD
// ==========================================

function downloadAuthorizedTrack(video) {

    if (!video || !video.downloadUrl) {
        alert(
            "This track is not available for download."
        );
        return;
    }

    // Only allow downloads from your own website.
    const downloadURL = new URL(
        video.downloadUrl,
        window.location.origin
    );

    if (downloadURL.origin !== window.location.origin) {
        alert("Download source is not authorized.");
        return;
    }

    const link = document.createElement("a");

    link.href = downloadURL.href;

    link.download = "";

    document.body.appendChild(link);

    link.click();

    link.remove();
}


// ==========================================
// 6. DISPLAY SEARCH RESULTS
// ==========================================

function displayResults(videos, append = false) {

  if (!append) {
    resultsContainer.innerHTML = "";
  }

  videos.forEach(video => {

    const card = document.createElement("article");
    card.className = "video-card";

    const image = document.createElement("img");
    image.className = "thumbnail";
    image.src = video.thumbnail;
    image.alt = video.title;
    image.loading = "lazy";

    image.addEventListener("click", () => {
      playSong(video);
    });

    const details = document.createElement("div");
    details.className = "video-details";

    const title = document.createElement("h3");
    title.textContent = video.title;

    const channel = document.createElement("p");
    channel.textContent = video.channel;

    const buttons = document.createElement("div");
    buttons.className = "card-buttons";

    const playButton = document.createElement("button");
    playButton.className = "small-btn";
    playButton.textContent = "▶ PLAY";

    playButton.onclick = () => playSong(video);

    const addButton = document.createElement("button");
    addButton.className = "small-btn";
    addButton.textContent = "+ PLAYLIST";

    addButton.onclick = () => addToPlaylist(video);

    buttons.append(playButton, addButton);
    details.append(title, channel, buttons);
    card.append(image, details);

    resultsContainer.appendChild(card);

  });
}


// ==========================================
// 7. LOAD MORE
// ==========================================

function loadMore() {
  if (nextPageToken) {
    searchMusic(nextPageToken);
  }
}


// ==========================================
// 8. SEARCH FILTERS
// ==========================================

document.querySelectorAll(".filter").forEach(button => {

  button.addEventListener("click", () => {

    document.querySelectorAll(".filter")
      .forEach(item => item.classList.remove("active"));

    button.classList.add("active");

    selectedOrder = button.dataset.order;

    searchMusic();

  });

});

searchInput.addEventListener("keydown", event => {
  if (event.key === "Enter") searchMusic();
});


// ==========================================
// 9. YOUTUBE PLAYER INITIALIZATION
// ==========================================

function onYouTubeIframeAPIReady() {

  player = new YT.Player("youtubePlayer", {

    width: "100%",
    height: "100%",

    playerVars: {
      playsinline: 1,
      controls: 1,
      rel: 0
    },

    events: {

      onReady: () => {

        playerReady = true;
        player.setVolume(70);

        console.log("SONORA Player Ready");

      },

      onStateChange: event => {

        if (event.data === YT.PlayerState.PLAYING) {

          isPlaying = true;
          $("playBtn").textContent = "Ⅱ";
          $("visualizer").classList.add("playing");

        }

        if (
          event.data === YT.PlayerState.PAUSED ||
          event.data === YT.PlayerState.ENDED
        ) {

          isPlaying = false;
          $("playBtn").textContent = "▶";
          $("visualizer").classList.remove("playing");

        }

        if (event.data === YT.PlayerState.ENDED) {
          nextSong();
        }

      },

      onError: event => {

        isPlaying = false;

        $("playBtn").textContent = "▶";

        $("visualizer").classList.remove("playing");

        showStatus(
          "This video cannot be embedded. Try another song.",
          true
        );

        console.error("YouTube error:", event.data);

      }

    }

  });

}


// ==========================================
// 10. PLAY SONG
// ==========================================

function playSong(video) {

  if (!playerReady) {
    showStatus("Player is loading. Please wait.", true);
    return;
  }

  if (!video || !video.id) return;

  currentVideo = video;

  $("currentTitle").textContent = video.title;
  $("currentChannel").textContent = video.channel;
  $("currentThumbnail").src = video.thumbnail;

  player.loadVideoById(video.id);

  $("player").scrollIntoView({
    behavior: "smooth"
  });

}


// ==========================================
// 11. PLAY / PAUSE
// ==========================================

function togglePlay() {

  if (!playerReady) return;

  const state = player.getPlayerState();

  if (state === YT.PlayerState.PLAYING) {

    player.pauseVideo();

  } else if (currentVideo) {

    player.playVideo();

  } else if (searchResults.length) {

    playSong(searchResults[0]);

  }

}


// ==========================================
// 12. ADD SONG TO PLAYLIST
// ==========================================

function addToPlaylist(video) {

  const exists = playlist.some(
    song => song.id === video.id
  );

  if (exists) {
    alert("Song already exists in playlist.");
    return;
  }

  playlist.push(video);

  savePlaylist();

  alert("Song added successfully!");

}


// ==========================================
// 13. DISPLAY PLAYLIST
// ==========================================

function renderPlaylist() {

  const container = $("playlistItems");

  $("playlistCount").textContent =
    playlist.length + " songs saved";

  container.innerHTML = "";

  if (!playlist.length) {

    container.innerHTML = `
      <div class="empty">
        Your playlist is empty. Add your favourite songs!
      </div>
    `;

    return;
  }

  playlist.forEach((song, index) => {

    const item = document.createElement("div");
    item.className = "playlist-item";

    if (index === currentPlaylistIndex) {
      item.classList.add("active");
    }

    const image = document.createElement("img");
    image.src = song.thumbnail || "";
    image.alt = song.title;

    const text = document.createElement("div");
    text.className = "playlist-text";

    const title = document.createElement("h4");
    title.textContent = song.title;

    const channel = document.createElement("p");
    channel.textContent = song.channel || "YouTube";

    text.append(title, channel);

    const play = document.createElement("button");
    play.textContent = "▶";

    play.onclick = () => playPlaylistSong(index);

    const remove = document.createElement("button");
    remove.textContent = "✕";

    remove.onclick = () => removeFromPlaylist(index);

    item.append(image, text, play, remove);

    container.appendChild(item);

  });

}


// ==========================================
// 14. PLAY PLAYLIST SONG
// ==========================================

function playPlaylistSong(index) {

  const song = playlist[index];

  if (!song) return;

  currentPlaylistIndex = index;

  renderPlaylist();

  playSong(song);

}


// ==========================================
// 15. REMOVE SONG
// ==========================================

function removeFromPlaylist(index) {

  playlist.splice(index, 1);

  if (currentPlaylistIndex === index) {
    currentPlaylistIndex = -1;
  } else if (currentPlaylistIndex > index) {
    currentPlaylistIndex--;
  }

  savePlaylist();

}


// ==========================================
// 16. CLEAR PLAYLIST
// ==========================================

function clearPlaylist() {

  if (!playlist.length) return;

  if (!confirm("Clear all saved songs?")) return;

  playlist = [];
  currentPlaylistIndex = -1;

  savePlaylist();

}


// ==========================================
// 17. NEXT SONG
// ==========================================

function nextSong() {

  if (playlist.length) {

    if (currentPlaylistIndex === -1) {

      const index = playlist.findIndex(
        song => song.id === currentVideo?.id
      );

      currentPlaylistIndex = index >= 0 ? index : 0;

    } else {

      currentPlaylistIndex =
        (currentPlaylistIndex + 1) % playlist.length;

    }

    playPlaylistSong(currentPlaylistIndex);

    return;
  }

  if (searchResults.length) {

    const index = searchResults.findIndex(
      song => song.id === currentVideo?.id
    );

    playSong(
      searchResults[(index + 1) % searchResults.length]
    );

  }

}


// ==========================================
// 18. PREVIOUS SONG
// ==========================================

function previousSong() {

  if (playlist.length) {

    if (currentPlaylistIndex === -1) {

      const index = playlist.findIndex(
        song => song.id === currentVideo?.id
      );

      currentPlaylistIndex = index >= 0 ? index : 0;

    } else {

      currentPlaylistIndex =
        (currentPlaylistIndex - 1 + playlist.length) %
        playlist.length;

    }

    playPlaylistSong(currentPlaylistIndex);

    return;
  }

  if (searchResults.length) {

    const index = searchResults.findIndex(
      song => song.id === currentVideo?.id
    );

    const previousIndex =
      index <= 0 ? searchResults.length - 1 : index - 1;

    playSong(searchResults[previousIndex]);

  }

}


// ==========================================
// 19. VOLUME
// ==========================================

$("volume").addEventListener("input", event => {

  const value = Number(event.target.value);

  $("volumeValue").textContent = value + "%";

  if (playerReady) {
    player.setVolume(value);
  }

});


// ==========================================
// 20. STATUS
// ==========================================

function showStatus(message, error = false) {

  statusBox.textContent = message;

  statusBox.className =
    error ? "message error" : "message";

}


// ==========================================
// 21. INITIALIZATION
// ==========================================

renderPlaylist();

console.log("SONORA PRO initialized successfully.");
