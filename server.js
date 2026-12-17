
// ======================================================
// MY MUSIC | COMPLETE JAVASCRIPT
// Search Suggestions • Search History • Watch History
// YouTube Player • Playlist • Animated Background
// ======================================================


// ======================================================
// 1. YOUTUBE API CONFIGURATION
// ======================================================

// Add your NEW restricted YouTube Data API key here.
// Restrict it to your website domain in Google Cloud.

const API_KEY = "AIzaSyCfzspSQbkNdQG7OvGEEJ5im64Vt170OCg";

const API_URL = "https://www.googleapis.com/youtube/v3/search";

const MAX_RESULTS = 15;
const REGION = "IN";


// ======================================================
// 2. APPLICATION STATE
// ======================================================

let player = null;
let playerReady = false;
let currentVideo = null;

let searchResults = [];
let nextPageToken = "";

let selectedOrder = "relevance";

let playlist = loadStorage("musicPlaylist");
let watchHistory = loadStorage("musicWatchHistory");
let searchHistory = loadStorage("musicSearchHistory");

let currentPlaylistIndex = -1;

let isSearching = false;
let suggestionTimer = null;


// ======================================================
// 3. DOM REFERENCES
// ======================================================

const $ = id => document.getElementById(id);

const searchInput = $("searchInput");
const resultsContainer = $("results");
const statusBox = $("status");
const suggestionsBox = $("suggestions");
const moreBtn = $("moreBtn");


// ======================================================
// 4. LOCAL STORAGE MANAGEMENT
// ======================================================

function loadStorage(key) {

    try {

        const data = localStorage.getItem(key);

        const parsed = data ? JSON.parse(data) : [];

        return Array.isArray(parsed) ? parsed : [];

    } catch (error) {

        console.error("Storage error:", error);

        return [];

    }

}


function saveStorage(key, data) {

    try {

        localStorage.setItem(key, JSON.stringify(data));

        return true;

    } catch (error) {

        console.error("Unable to save:", error);

        showStatus("Unable to save browser data.", true);

        return false;

    }

}


function savePlaylist() {

    return saveStorage("musicPlaylist", playlist);

}


// ======================================================
// 5. MOBILE NAVIGATION
// ======================================================

function toggleMenu() {

    const nav = $("mainNav");
    const button = $("menuToggle");

    const opened = nav.classList.toggle("open");

    button.textContent = opened ? "✕" : "☰";

    button.setAttribute("aria-expanded", String(opened));

}


document.querySelectorAll("#mainNav a").forEach(link => {

    link.addEventListener("click", () => {

        $("mainNav").classList.remove("open");

        $("menuToggle").textContent = "☰";

        $("menuToggle").setAttribute("aria-expanded", "false");

    });

});


// ======================================================
// 6. SEARCH HISTORY
// ======================================================

function saveSearchHistory(query) {

    query = query.trim();

    if (!query) return;

    searchHistory = searchHistory.filter(
        item => item.toLowerCase() !== query.toLowerCase()
    );

    searchHistory.unshift(query);

    // Maximum 15 recent searches.

    searchHistory = searchHistory.slice(0, 15);

    saveStorage("musicSearchHistory", searchHistory);

}


function removeSearchHistory(query) {

    searchHistory = searchHistory.filter(
        item => item !== query
    );

    saveStorage("musicSearchHistory", searchHistory);

    showSuggestions(searchInput.value);

}


function clearSearchHistory() {

    if (!searchHistory.length) return;

    if (!confirm("Clear all recent searches?")) return;

    searchHistory = [];

    saveStorage("musicSearchHistory", searchHistory);

    showSuggestions(searchInput.value);

}


// ======================================================
// 7. POPULAR SEARCH SUGGESTIONS
// ======================================================

const popularSuggestions = [

    "Arijit Singh",
    "Shreya Ghoshal",
    "Hindi romantic songs",
    "Bollywood hits",
    "Latest Bollywood songs",
    "Lofi songs",
    "English pop songs",
    "Punjabi songs",
    "Atif Aslam",
    "Taylor Swift",
    "A.R. Rahman",
    "KK songs",
    "Sonu Nigam",
    "Armaan Malik",
    "Darshan Raval",
    "Mohit Chauhan",
    "Anuv Jain",
    "Ed Sheeran",
    "Justin Bieber",
    "The Weeknd",
    "Trending music",
    "Sad songs",
    "Love songs",
    "Relaxing music",
    "Instrumental music"

];


// ======================================================
// 8. GET SEARCH SUGGESTIONS
// ======================================================

function getSuggestions(query) {

    const normalized = query.toLowerCase().trim();

    let suggestions = [];

    // Recent searches have priority.

    searchHistory.forEach(item => {

        if (
            item.toLowerCase().includes(normalized) &&
            !suggestions.some(
                s => s.toLowerCase() === item.toLowerCase()
            )
        ) {

            suggestions.push(item);

        }

    });

    // Popular suggestions.

    popularSuggestions.forEach(item => {

        if (
            item.toLowerCase().includes(normalized) &&
            !suggestions.some(
                s => s.toLowerCase() === item.toLowerCase()
            )
        ) {

            suggestions.push(item);

        }

    });

    return suggestions.slice(0, 8);

}


// ======================================================
// 9. DISPLAY LIVE SEARCH SUGGESTIONS
// ======================================================

function showSuggestions(query = "") {

    const cleanQuery = query.trim();

    if (!cleanQuery) {

        const recent = searchHistory.slice(0, 6);

        if (!recent.length) {

            suggestionsBox.classList.remove("show");

            searchInput.setAttribute("aria-expanded", "false");

            return;

        }

        renderSuggestionList(
            recent,
            "RECENT SEARCHES",
            true
        );

        return;

    }

    const suggestions = getSuggestions(cleanQuery);

    if (!suggestions.length) {

        suggestionsBox.innerHTML = "";

        const empty = document.createElement("div");

        empty.className = "suggestion-empty";

        empty.textContent =
            "No suggestions found. Press SEARCH to discover music.";

        suggestionsBox.appendChild(empty);

        suggestionsBox.classList.add("show");

        searchInput.setAttribute("aria-expanded", "true");

        return;

    }

    renderSuggestionList(
        suggestions,
        "SUGGESTED MUSIC",
        false
    );

}


// ======================================================
// 10. RENDER SUGGESTION LIST
// ======================================================

function renderSuggestionList(items, heading, isRecent) {

    suggestionsBox.innerHTML = "";

    const header = document.createElement("div");

    header.className = "suggestion-heading";

    const title = document.createElement("span");

    title.textContent = heading;

    header.appendChild(title);

    if (isRecent) {

        const clear = document.createElement("button");

        clear.textContent = "CLEAR";

        clear.addEventListener("click", event => {

            event.stopPropagation();

            clearSearchHistory();

        });

        header.appendChild(clear);

    }

    suggestionsBox.appendChild(header);

    items.forEach(item => {

        const row = document.createElement("div");

        row.className = "suggestion-item";

        row.tabIndex = 0;

        const icon = document.createElement("span");

        icon.className = "suggestion-icon";

        icon.textContent = isRecent ? "◷" : "♫";

        const text = document.createElement("span");

        text.textContent = item;

        const arrow = document.createElement("span");

        arrow.className = "suggestion-arrow";

        arrow.textContent = "↗";

        row.append(icon, text, arrow);

        row.addEventListener("click", () => {

            selectSuggestion(item);

        });

        row.addEventListener("keydown", event => {

            if (event.key === "Enter") {

                selectSuggestion(item);

            }

        });

        suggestionsBox.appendChild(row);

    });

    suggestionsBox.classList.add("show");

    searchInput.setAttribute("aria-expanded", "true");

}


// ======================================================
// 11. SELECT SEARCH SUGGESTION
// ======================================================

function selectSuggestion(query) {

    searchInput.value = query;

    hideSuggestions();

    searchMusic();

}


function hideSuggestions() {

    suggestionsBox.classList.remove("show");

    searchInput.setAttribute("aria-expanded", "false");

}


// ======================================================
// 12. SEARCH INPUT EVENTS
// ======================================================

searchInput.addEventListener("input", () => {

    clearTimeout(suggestionTimer);

    suggestionTimer = setTimeout(() => {

        showSuggestions(searchInput.value);

    }, 120);

});


searchInput.addEventListener("focus", () => {

    showSuggestions(searchInput.value);

});


searchInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {

        event.preventDefault();

        hideSuggestions();

        searchMusic();

    }

    if (event.key === "Escape") {

        hideSuggestions();

    }

});


document.addEventListener("click", event => {

    if (!event.target.closest(".suggestion-wrapper")) {

        hideSuggestions();

    }

});


// ======================================================
// 13. YOUTUBE MUSIC SEARCH
// ======================================================

async function searchMusic(pageToken = "") {

    const query = searchInput.value.trim();

    if (!API_KEY || API_KEY === "YOUR_YOUTUBE_API_KEY") {

        showStatus(
            "Please configure your YouTube API key.",
            true
        );

        return;

    }

    if (!query) {

        showStatus("Enter a song or artist name first.", true);

        return;

    }

    if (isSearching) return;

    isSearching = true;

    hideSuggestions();

    $("searchBtn").disabled = true;

    $("searchBtn").textContent = "SEARCHING...";

    if (!pageToken) {

        searchResults = [];

        resultsContainer.innerHTML = "";

        nextPageToken = "";

        moreBtn.style.display = "none";

        saveSearchHistory(query);

    }

    showStatus("Discovering beautiful music for you...");

    try {

        const params = new URLSearchParams({

            part: "snippet",

            q: query,

            type: "video",

            maxResults: String(MAX_RESULTS),

            regionCode: REGION,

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
                data.error?.message || "YouTube search failed."
            );

        }

        const videos = (data.items || [])

            .filter(item =>
                item.id?.kind === "youtube#video" &&
                item.id?.videoId
            )

            .map(item => ({

                id: item.id.videoId,

                title: item.snippet.title,

                channel: item.snippet.channelTitle,

                description: item.snippet.description,

                thumbnail:
                    item.snippet.thumbnails?.high?.url ||
                    item.snippet.thumbnails?.medium?.url ||
                    item.snippet.thumbnails?.default?.url ||
                    "",

                published: item.snippet.publishedAt

            }));

        searchResults = pageToken
            ? [...searchResults, ...videos]
            : videos;

        nextPageToken = data.nextPageToken || "";

        displayResults(videos, Boolean(pageToken));

        $("resultTitle").textContent = "Results for: " + query;

        $("resultCount").textContent =
            searchResults.length + " videos";

        moreBtn.style.display =
            nextPageToken ? "block" : "none";

        if (!searchResults.length) {

            showStatus("No results found. Try another search.");

        } else {

            statusBox.textContent = "";

        }

    } catch (error) {

        console.error("Search error:", error);

        showStatus(
            "Error: " + error.message +
            " Check your API key, restrictions and quota.",
            true
        );

    } finally {

        isSearching = false;

        $("searchBtn").disabled = false;

        $("searchBtn").textContent = "SEARCH ↗";

    }

}


// ======================================================
// 14. DISPLAY SEARCH RESULTS
// ======================================================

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

            currentPlaylistIndex = -1;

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

        playButton.addEventListener("click", () => {

            currentPlaylistIndex = -1;

            playSong(video);

        });

        const addButton = document.createElement("button");

        addButton.className = "small-btn";

        addButton.textContent = "+ PLAYLIST";

        addButton.addEventListener("click", () => {

            addToPlaylist(video);

        });

        buttons.append(playButton, addButton);

        details.append(title, channel, buttons);

        card.append(image, details);

        resultsContainer.appendChild(card);

    });

}


// ======================================================
// 15. LOAD MORE MUSIC
// ======================================================

function loadMore() {

    if (nextPageToken && !isSearching) {

        searchMusic(nextPageToken);

    }

}


// ======================================================
// 16. SEARCH FILTERS
// ======================================================

document.querySelectorAll(".filter").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".filter").forEach(item => {

            item.classList.remove("active");

        });

        button.classList.add("active");

        selectedOrder = button.dataset.order;

        if (searchInput.value.trim()) {

            searchMusic();

        }

    });

});


// ======================================================
// 17. YOUTUBE IFRAME PLAYER
// ======================================================

function onYouTubeIframeAPIReady() {

    player = new YT.Player("youtubePlayer", {

        width: "100%",

        height: "100%",

        videoId: "",

        playerVars: {

            playsinline: 1,

            controls: 1,

            rel: 0,

            enablejsapi: 1

        },

        events: {

            onReady: function () {

                playerReady = true;

                console.log("MY MUSIC Player Ready");

            },

            onStateChange: function (event) {

                if (event.data === YT.PlayerState.PLAYING) {

                    isPlaying = true;

                    $("playBtn").textContent = "Ⅱ";

                    $("visualizer").classList.add("playing");

                }

                else if (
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

            onError: function (event) {

                isPlaying = false;

                $("playBtn").textContent = "▶";

                $("visualizer").classList.remove("playing");

                showStatus(
                    "This video cannot be played here. Try another video.",
                    true
                );

                console.error("YouTube player error:", event.data);

            }

        }

    });

}


// ======================================================
// 18. PLAY SONG
// ======================================================

function playSong(video) {

    if (!video || !video.id) return;

    if (!playerReady) {

        showStatus(
            "YouTube player is still loading. Please wait.",
            true
        );

        return;

    }

    currentVideo = video;

    $("currentTitle").textContent = video.title;

    $("currentChannel").textContent = video.channel;

    $("currentThumbnail").src = video.thumbnail || "";

    addToHistory(video);

    player.loadVideoById(video.id);

    $("player").scrollIntoView({

        behavior: "smooth"

    });

}


// ======================================================
// 19. PLAY / PAUSE
// ======================================================

function togglePlay() {

    if (!playerReady) return;

    const state = player.getPlayerState();

    if (state === YT.PlayerState.PLAYING) {

        player.pauseVideo();

    } else if (currentVideo) {

        player.playVideo();

    } else if (searchResults.length) {

        currentPlaylistIndex = -1;

        playSong(searchResults[0]);

    } else if (playlist.length) {

        playPlaylistSong(0);

    }

}


// ======================================================
// 20. WATCH HISTORY
// ======================================================

function addToHistory(video) {

    if (!video || !video.id) return;

    watchHistory = watchHistory.filter(
        song => song.id !== video.id
    );

    const historyVideo = {

        ...video,

        watchedAt: new Date().toISOString()

    };

    watchHistory.unshift(historyVideo);

    // Keep the latest 50 videos.

    watchHistory = watchHistory.slice(0, 50);

    saveStorage("musicWatchHistory", watchHistory);

    renderHistory();

}


// ======================================================
// 21. FORMAT WATCH TIME
// ======================================================

function formatWatchedTime(dateString) {

    if (!dateString) return "Recently played";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {

        return "Recently played";

    }

    return date.toLocaleString([], {

        day: "numeric",

        month: "short",

        hour: "2-digit",

        minute: "2-digit"

    });

}


// ======================================================
// 22. RENDER WATCH HISTORY
// ======================================================

function renderHistory() {

    const container = $("historyItems");

    $("historyCount").textContent =
        watchHistory.length + " videos watched";

    container.innerHTML = "";

    if (!watchHistory.length) {

        const empty = document.createElement("div");

        empty.className = "empty";

        empty.textContent =
            "♫ No recently played videos yet. Start listening to build your history.";

        container.appendChild(empty);

        return;

    }

    watchHistory.forEach((song, index) => {

        const item = document.createElement("div");

        item.className = "playlist-item";

        const image = document.createElement("img");

        image.src = song.thumbnail || "";

        image.alt = song.title;

        image.loading = "lazy";

        const text = document.createElement("div");

        text.className = "playlist-text";

        const title = document.createElement("h4");

        title.textContent = song.title;

        const channel = document.createElement("p");

        channel.textContent = song.channel || "YouTube";

        const time = document.createElement("p");

        time.className = "history-time";

        time.textContent =
            "◷ " + formatWatchedTime(song.watchedAt);

        text.append(title, channel, time);

        const play = document.createElement("button");

        play.textContent = "▶";

        play.setAttribute("aria-label", "Replay " + song.title);

        play.addEventListener("click", () => {

            currentPlaylistIndex = -1;

            playSong(song);

        });

        const remove = document.createElement("button");

        remove.textContent = "✕";

        remove.setAttribute(
            "aria-label",
            "Remove " + song.title + " from history"
        );

        remove.addEventListener("click", () => {

            removeFromHistory(index);

        });

        item.append(image, text, play, remove);

        container.appendChild(item);

    });

}


// ======================================================
// 23. REMOVE HISTORY ITEM
// ======================================================

function removeFromHistory(index) {

    watchHistory.splice(index, 1);

    saveStorage("musicWatchHistory", watchHistory);

    renderHistory();

}


// ======================================================
// 24. CLEAR ALL WATCH HISTORY
// ======================================================

function clearHistory() {

    if (!watchHistory.length) return;

    if (!confirm("Clear your entire watch history?")) return;

    watchHistory = [];

    saveStorage("musicWatchHistory", watchHistory);

    renderHistory();

}


// ======================================================
// 25. PLAYLIST MANAGEMENT
// ======================================================

function addToPlaylist(video) {

    if (!video || !video.id) return;

    const exists = playlist.some(
        song => song.id === video.id
    );

    if (exists) {

        alert("This song is already in your playlist.");

        return;

    }

    playlist.push(video);

    savePlaylist();

    renderPlaylist();

    alert("Added to your music playlist!");

}


// ======================================================
// 26. RENDER PLAYLIST
// ======================================================

function renderPlaylist() {

    const container = $("playlistItems");

    $("playlistCount").textContent =
        playlist.length + " songs saved";

    container.innerHTML = "";

    if (!playlist.length) {

        const empty = document.createElement("div");

        empty.className = "empty";

        empty.textContent =
            "✦ Your playlist is empty. Search and add your favourite songs.";

        container.appendChild(empty);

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

        image.loading = "lazy";

        const text = document.createElement("div");

        text.className = "playlist-text";

        const title = document.createElement("h4");

        title.textContent = song.title;

        const channel = document.createElement("p");

        channel.textContent = song.channel || "YouTube";

        text.append(title, channel);

        const play = document.createElement("button");

        play.textContent = "▶";

        play.setAttribute("aria-label", "Play " + song.title);

        play.addEventListener("click", () => {

            playPlaylistSong(index);

        });

        const remove = document.createElement("button");

        remove.textContent = "✕";

        remove.setAttribute("aria-label", "Remove " + song.title);

        remove.addEventListener("click", () => {

            removeFromPlaylist(index);

        });

        item.append(image, text, play, remove);

        container.appendChild(item);

    });

}


// ======================================================
// 27. PLAY PLAYLIST SONG
// ======================================================

function playPlaylistSong(index) {

    const song = playlist[index];

    if (!song) return;

    currentPlaylistIndex = index;

    renderPlaylist();

    playSong(song);

}


// ======================================================
// 28. REMOVE PLAYLIST SONG
// ======================================================

function removeFromPlaylist(index) {

    playlist.splice(index, 1);

    if (currentPlaylistIndex === index) {

        currentPlaylistIndex = -1;

    } else if (currentPlaylistIndex > index) {

        currentPlaylistIndex--;

    }

    savePlaylist();

    renderPlaylist();

}


// ======================================================
// 29. CLEAR PLAYLIST
// ======================================================

function clearPlaylist() {

    if (!playlist.length) return;

    if (!confirm("Clear your entire playlist?")) return;

    playlist = [];

    currentPlaylistIndex = -1;

    savePlaylist();

    renderPlaylist();

}


// ======================================================
// 30. NEXT SONG
// ======================================================

function nextSong() {

    if (!playlist.length) {

        if (!searchResults.length) return;

        const currentIndex = searchResults.findIndex(
            song => song.id === currentVideo?.id
        );

        const nextIndex =
            (currentIndex + 1) % searchResults.length;

        currentPlaylistIndex = -1;

        playSong(searchResults[nextIndex]);

        return;

    }

    if (currentPlaylistIndex === -1) {

        const index = playlist.findIndex(
            song => song.id === currentVideo?.id
        );

        currentPlaylistIndex = index >= 0 ? index : 0;

    } else {

        currentPlaylistIndex =
            (currentPlaylistIndex + 1) % playlist.length;

    }

    renderPlaylist();

    playSong(playlist[currentPlaylistIndex]);

}


// ======================================================
// 31. PREVIOUS SONG
// ======================================================

function previousSong() {

    if (!playlist.length) {

        if (!searchResults.length) return;

        const currentIndex = searchResults.findIndex(
            song => song.id === currentVideo?.id
        );

        const previousIndex =
            currentIndex <= 0
                ? searchResults.length - 1
                : currentIndex - 1;

        currentPlaylistIndex = -1;

        playSong(searchResults[previousIndex]);

        return;

    }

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

    renderPlaylist();

    playSong(playlist[currentPlaylistIndex]);

}


// ======================================================
// 32. STATUS MESSAGE
// ======================================================

function showStatus(message, error = false) {

    statusBox.textContent = message;

    statusBox.className = error
        ? "message error"
        : "message";

}


// ======================================================
// 33. FLOATING MUSICAL NOTES
// ======================================================

const musicBackground = $("musicBackground");

const musicalSymbols = [

    "♪",
    "♫",
    "♬",
    "♩",
    "𝄞",
    "✧",
    "♡"

];


function createMusicNotes() {

    for (let i = 0; i < 20; i++) {

        const note = document.createElement("div");

        note.className = "music-note";

        note.textContent =
            musicalSymbols[
                Math.floor(Math.random() * musicalSymbols.length)
            ];

        note.style.left = Math.random() * 100 + "%";

        note.style.animationDuration =
            (12 + Math.random() * 20) + "s";

        note.style.animationDelay =
            (-Math.random() * 25) + "s";

        note.style.fontSize =
            (18 + Math.random() * 25) + "px";

        musicBackground.appendChild(note);

    }

}

createMusicNotes();


// ======================================================
// 34. ANIMATED PARTICLES
// ======================================================

const canvas = $("stars");

const ctx = canvas.getContext("2d");

let particles = [];

let animationFrame = null;


function resizeCanvas() {

    const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    canvas.width = window.innerWidth * dpr;

    canvas.height = window.innerHeight * dpr;

    canvas.style.width = window.innerWidth + "px";

    canvas.style.height = window.innerHeight + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    particles = [];

    const count = window.innerWidth < 650 ? 35 : 75;

    for (let i = 0; i < count; i++) {

        particles.push({

            x: Math.random() * window.innerWidth,

            y: Math.random() * window.innerHeight,

            size: Math.random() * 2 + 0.5,

            speed: Math.random() * 0.3 + 0.05,

            alpha: Math.random()

        });

    }

}


function drawStars() {

    ctx.clearRect(
        0,
        0,
        window.innerWidth,
        window.innerHeight
    );

    particles.forEach(p => {

        p.y -= p.speed;

        if (p.y < 0) {

            p.y = window.innerHeight;

            p.x = Math.random() * window.innerWidth;

        }

        p.alpha += 0.015;

        const opacity =
            0.2 + Math.abs(Math.sin(p.alpha)) * 0.45;

        ctx.beginPath();

        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

        ctx.fillStyle = `rgba(165,119,205,${opacity})`;

        ctx.fill();

    });

    animationFrame = requestAnimationFrame(drawStars);

}


window.addEventListener("resize", resizeCanvas);

resizeCanvas();

drawStars();


// ======================================================
// 35. MUSIC VISUALIZER
// ======================================================

function createVisualizer() {

    const visualizer = $("visualizer");

    visualizer.innerHTML = "";

    for (let i = 0; i < 30; i++) {

        const bar = document.createElement("div");

        bar.className = "bar";

        visualizer.appendChild(bar);

    }

}

createVisualizer();


// ======================================================
// 36. INITIALIZE APPLICATION
// ======================================================

function initializeMusicApp() {

    renderPlaylist();

    renderHistory();

    console.log("--------------------------------");

    console.log("MY MUSIC INITIALIZED");

    console.log("Search Suggestions: ENABLED");

    console.log("Search History: ENABLED");

    console.log("Recently Played: ENABLED");

    console.log("Playlist: ENABLED");

    console.log("YouTube Player: WAITING");

    console.log("--------------------------------");

}

initializeMusicApp();


// ======================================================
// END OF MY MUSIC JAVASCRIPT
// ======================================================
