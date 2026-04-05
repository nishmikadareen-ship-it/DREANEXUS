const API_KEY = "4febe0cd";
const searchInput = document.getElementById('searchInput');
const movieGrid = document.getElementById('movieGrid');
const modal = document.getElementById('movieModal');
const modalBody = document.getElementById('modalBody');
const closeBtn = document.getElementById('closeBtn');

// 1. System Clock
function updateClock() {
    const now = new Date();
    document.getElementById('systemClock').innerText = `STATION_TIME: ${now.getHours()}:${now.getMinutes()}:${now.getSeconds()}`;
}
setInterval(updateClock, 1000);

// 2. Debounced Search
let timeout;
searchInput.addEventListener('input', (e) => {
    clearTimeout(timeout);
    const query = e.target.value.trim();
    if(query.length > 2) {
        timeout = setTimeout(() => extractData(query), 800);
    }
});

async function extractData(query) {
    try {
        movieGrid.innerHTML = `<div class="loader">SCANNING_DATA_SPHERE...</div>`;
        const res = await fetch(`https://www.omdbapi.com/?s=${encodeURIComponent(query)}&apikey=${API_KEY}`);
        const data = await res.json();
        
        if (data.Response === "True") {
            renderDreaNexus(data.Search);
        } else {
            movieGrid.innerHTML = `<h2 style="color:var(--neon-magenta)">INVALID_QUERY: NO DATA FOUND</h2>`;
        }
    } catch (err) {
        console.error("Link Severed:", err);
    }
}

// 3. Render with 3D Parallax
function renderDreaNexus(movies) {
    movieGrid.innerHTML = '';
    movies.forEach((movie, index) => {
        const card = document.createElement('div');
        card.className = 'holo-card';
        card.innerHTML = `
            <div class="card-inner">
                <img src="${movie.Poster !== "N/A" ? movie.Poster : 'https://via.placeholder.com/400x600'}" alt="${movie.Title}">
                <div class="holo-info">
                    <h2 style="font-family:'Orbitron'; font-size:1.1rem; color:var(--neon-cyan)">${movie.Title}</h2>
                    <p style="color:#888; font-size:0.8rem">INDEX_ID: ${movie.imdbID}</p>
                </div>
            </div>
        `;

        // 3D Tilt Effect
        card.addEventListener('mousemove', (e) => {
            const { offsetWidth: width, offsetHeight: height } = card;
            const { offsetX: x, offsetY: y } = e;
            const xRotation = ((y - height / 2) / height) * -25;
            const yRotation = ((x - width / 2) / width) * 25;
            card.style.transform = `perspective(1000px) rotateX(${xRotation}deg) rotateY(${yRotation}deg) scale3d(1.05, 1.05, 1.05)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale3d(1,1,1)`;
        });

        card.onclick = () => openPortal(movie.imdbID);
        movieGrid.appendChild(card);
    });
}

// 4. Portal Open (Modal)
async function openPortal(id) {
    modal.style.display = 'flex';
    modalBody.innerHTML = `<h2 class="loader">SYNCHRONIZING...</h2>`;
    
    const res = await fetch(`https://www.omdbapi.com/?i=${id}&plot=full&apikey=${API_KEY}`);
    const movie = await res.json();
    const safeTitle = movie.Title.replace(/[^a-zA-Z0-9 ]/g, "").replace(/\s+/g, '_');

    modalBody.innerHTML = `
        <div style="display:flex; gap:3rem; flex-wrap:wrap;">
            <img src="${movie.Poster}" style="width:300px; border:1px solid var(--neon-cyan); box-shadow:0 0 30px var(--neon-cyan)">
            <div style="flex:1">
                <h1 style="font-family:'Orbitron'; color:var(--neon-cyan); font-size:2.5rem">${movie.Title}</h1>
                <p style="margin:1.5rem 0; line-height:1.8; color:#ccc">${movie.Plot}</p>
                <p><strong>GENRE:</strong> ${movie.Genre}</p>
                <p><strong>RATING:</strong> ${movie.imdbRating}/10</p>
                <a href="https://t.me/TSMLRobot?start=${safeTitle}" target="_blank" class="quantum-btn" style="text-decoration:none; display:inline-block; margin-top:2rem; padding:1rem 2rem; border:1px solid var(--neon-magenta); color:var(--neon-magenta); font-family:'Orbitron'">DOWNLOAD_DATA</a>
            </div>
        </div>
    `;
}

// Close & Escape Logic
closeBtn.onclick = () => modal.style.display = 'none';
window.addEventListener('keydown', (e) => { if(e.key === "Escape") modal.style.display = 'none'; });

// Initial Load
extractData("Cyberpunk");