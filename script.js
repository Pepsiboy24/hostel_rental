// Helper to render star rating
function getStarRating(rating) {
    return `<svg viewBox="0 0 24 24" width="14" height="14" class="star"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg> ${rating}`;
}

// Helper to create hostel card HTML
function createHostelCard(hostel) {
    return `
        <div class="hostel-card" onclick="window.location.href='details.html?id=${hostel.id}'">
            <img src="${hostel.image_url}" alt="${hostel.name}" class="card-image">
            <div class="card-info">
                <div class="card-meta">
                    <span class="location">${hostel.location}</span>
                    <span class="rating">${getStarRating(hostel.rating)}</span>
                </div>
                <h3>${hostel.name}</h3>
                <div class="price">$${hostel.price} <span>/ month</span></div>
            </div>
        </div>
    `;
}

// Main initialization
document.addEventListener('DOMContentLoaded', async () => {
    const path = window.location.pathname;

    // Home Page Logic
    if (path.endsWith('index.html') || path.endsWith('/')) {
        const featuredContainer = document.getElementById('featured-hostels');
        if (featuredContainer) {
            const hostels = await db.getHostels();
            // Show top 3 rated hostels
            const featured = hostels.sort((a, b) => b.rating - a.rating).slice(0, 3);
            featuredContainer.innerHTML = featured.map(createHostelCard).join('');
        }

        const heroSearchBtn = document.getElementById('hero-search-btn');
        const heroSearchInput = document.getElementById('hero-search-input');

        if (heroSearchBtn) {
            heroSearchBtn.addEventListener('click', () => {
                const query = heroSearchInput.value;
                window.location.href = `search.html?q=${encodeURIComponent(query)}`;
            });
        }
    }

    // Search Page Logic
    if (path.endsWith('search.html')) {
        const resultsContainer = document.getElementById('search-results');
        const searchTitle = document.getElementById('search-title');
        const urlParams = new URLSearchParams(window.location.search);
        const query = urlParams.get('q') || '';

        if (query) {
            searchTitle.textContent = `Stays in "${query}"`;
        }

        // Fetch all hostels
        const allHostels = await db.getHostels();
        let currentHostels = allHostels;

        // Initial Filter if query exists (simple client-side search)
        if (query) {
            const lowerQuery = query.toLowerCase();
            currentHostels = allHostels.filter(h =>
                h.name.toLowerCase().includes(lowerQuery) ||
                h.location.toLowerCase().includes(lowerQuery)
            );
        }

        renderResults(currentHostels);

        // Filter Logic
        const filterChips = document.querySelectorAll('.filter-chip');
        filterChips.forEach(chip => {
            chip.addEventListener('click', () => {
                // Toggle active state
                filterChips.forEach(c => c.classList.remove('active'));
                chip.classList.add('active');

                const filterType = chip.dataset.filter;
                let filtered = currentHostels;

                if (filterType === 'price-low') {
                    filtered = currentHostels.filter(h => h.price < 400);
                } else if (filterType === 'wifi') {
                    filtered = currentHostels.filter(h => h.amenities && h.amenities.includes('Wi-Fi'));
                } else if (filterType === 'gym') {
                    filtered = currentHostels.filter(h => h.amenities && h.amenities.includes('Gym'));
                } else if (filterType === 'ac') {
                    filtered = currentHostels.filter(h => h.amenities && h.amenities.includes('AC'));
                } else if (filterType === 'all') {
                    filtered = currentHostels;
                }

                renderResults(filtered);
            });
        });

        function renderResults(items) {
            if (items.length === 0) {
                resultsContainer.innerHTML = '<p>No hostels found matching your criteria.</p>';
            } else {
                resultsContainer.innerHTML = items.map(createHostelCard).join('');
            }
        }

        // Nav Search
        const navSearchBtn = document.getElementById('nav-search-btn');
        const navSearchInput = document.getElementById('nav-search-input');
        if (navSearchBtn) {
            navSearchBtn.addEventListener('click', () => {
                window.location.href = `search.html?q=${encodeURIComponent(navSearchInput.value)}`;
            });
        }
    }

    // Details Page Logic
    if (path.endsWith('details.html')) {
        const urlParams = new URLSearchParams(window.location.search);
        const id = parseInt(urlParams.get('id'));
        const detailsMain = document.getElementById('details-main');

        const hostel = await db.getHostelById(id);

        if (hostel) {
            document.title = `${hostel.name} - Student Hostel Finder`;

            detailsMain.innerHTML = `
                <div class="details-header">
                    <h1>${hostel.name}</h1>
                    <div class="card-meta" style="justify-content: flex-start; gap: 16px;">
                        <span class="rating">${getStarRating(hostel.rating)} · ${Math.floor(Math.random() * 100) + 10} reviews</span>
                        <span class="location">${hostel.location}</span>
                    </div>
                </div>

                <div class="details-gallery">
                    <img src="${hostel.image_url}" class="gallery-main" alt="${hostel.name}">
                    <div class="gallery-side">
                        <img src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80" alt="Interior">
                        <img src="https://images.unsplash.com/photo-1522771753035-4850d32f5d42?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80" alt="Room">
                    </div>
                </div>

                <div class="details-content">
                    <div class="info-column">
                        <div class="host-info" style="border-bottom: 1px solid var(--border); padding-bottom: 24px; margin-bottom: 24px;">
                            <h2>Hosted by CampusLiving</h2>
                            <p style="color: var(--text-light);">Superhost · 5 years hosting</p>
                        </div>

                        <div class="description" style="border-bottom: 1px solid var(--border); padding-bottom: 24px; margin-bottom: 24px;">
                            <p>${hostel.description}</p>
                        </div>

                        <div class="amenities">
                            <h2>What this place offers</h2>
                            <div class="amenities-list">
                                ${hostel.amenities ? hostel.amenities.map(item => `
                                    <div class="amenity-item">
                                        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg>
                                        ${item}
                                    </div>
                                `).join('') : 'No amenities listed'}
                            </div>
                        </div>
                    </div>

                    <div class="booking-column">
                        <div class="booking-card">
                            <div class="booking-price">
                                $${hostel.price} <span style="font-size: 1rem; font-weight: 400; color: var(--text-light);">/ month</span>
                            </div>
                            
                            <form class="booking-form" id="booking-form">
                                <div class="form-group">
                                    <label>CHECK-IN</label>
                                    <input type="date" name="check_in" class="form-input" required>
                                </div>
                                <div class="form-group">
                                    <label>DURATION</label>
                                    <select name="duration" class="form-input">
                                        <option>1 Semester</option>
                                        <option>2 Semesters</option>
                                        <option>Full Year</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>EMAIL (for confirmation)</label>
                                    <input type="email" name="email" class="form-input" required placeholder="student@example.com">
                                </div>
                                <button type="submit" class="btn" style="width: 100%; margin-top: 8px;">Reserve</button>
                                <p style="text-align: center; font-size: 0.9rem; color: var(--text-light);">You won't be charged yet</p>
                            </form>
                        </div>
                    </div>
                </div>
            `;

            // Handle Booking Submission
            document.getElementById('booking-form').addEventListener('submit', async (e) => {
                e.preventDefault();
                const formData = new FormData(e.target);

                try {
                    await db.createBooking({
                        hostel_id: hostel.id,
                        check_in: formData.get('check_in'),
                        duration: formData.get('duration'),
                        user_email: formData.get('email'),
                        status: 'pending'
                    });
                    alert('Booking request sent! We will contact you shortly.');
                    e.target.reset();
                } catch (error) {
                    console.error(error);
                    alert('Error submitting booking. Please try again.');
                }
            });

        } else {
            detailsMain.innerHTML = '<h1>Hostel not found</h1><p>Please return to the <a href="index.html">home page</a>.</p>';
        }
    }
});
