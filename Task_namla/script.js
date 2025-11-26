document.addEventListener('DOMContentLoaded', () => {
    let currentPage = 1;
    const moviesPerPage = 8; // Set how many movies to show per page
    let filteredMovies = [];

    const searchBar = document.getElementById('searchBar');
    const genreFilter = document.getElementById('genre-filter');
    const sortFilter = document.getElementById('sort-filter');
    const resetBtn = document.getElementById('reset-btn');
    const loader = document.getElementById('loader-overlay');
    const allMovieCards = Array.from(document.querySelectorAll('.movie-grid .movie-card'));
    const paginationContainer = document.querySelector('.pagination-container');
    const gridViewBtn = document.getElementById('grid-view-btn');
    const listViewBtn = document.getElementById('list-view-btn');
    const movieGrid = document.querySelector('.movie-grid');

    function resetAllFilters() {
        // Reset search bar
        if (searchBar) searchBar.value = '';
        // Reset genre dropdown
        if (genreFilter) genreFilter.value = 'all';
        // Reset sort dropdown
        if (sortFilter) sortFilter.value = 'default';
        // Re-run the filter and pagination
        filterMovies();
    }

    // --- Combined Filter Functionality ---
    function filterMovies() {
        if (loader) loader.style.display = 'flex'; // Show spinner

        const searchInput = searchBar ? searchBar.value.toUpperCase() : '';
        const activeGenre = genreFilter ? genreFilter.value : 'all';
        const sortValue = sortFilter ? sortFilter.value : 'default';

        // 1. Filter the movies
        let moviesToProcess = allMovieCards.filter(card => {
            const titleElement = card.querySelector('.movie-info h3');
            const title = titleElement ? (titleElement.textContent || titleElement.innerText).toUpperCase() : '';
            const genres = card.getAttribute('data-genres') || '';

            const titleMatch = title.includes(searchInput);
            const genreMatch = activeGenre === 'all' || genres.includes(activeGenre);

            return titleMatch && genreMatch;
        });

        // 2. Sort the filtered movies
        if (sortValue !== 'default') {
            moviesToProcess.sort((a, b) => {
                const yearA = parseInt(a.getAttribute('data-year'));
                const yearB = parseInt(b.getAttribute('data-year'));
                const ratingA = parseFloat(a.getAttribute('data-rating'));
                const ratingB = parseFloat(b.getAttribute('data-rating'));

                switch (sortValue) {
                    case 'year-desc':
                        return yearB - yearA;
                    case 'year-asc':
                        return yearA - yearB;
                    case 'rating-desc':
                        return ratingB - ratingA;
                    case 'rating-asc':
                        return ratingA - ratingB;
                    default:
                        return 0;
                }
            });
        }
        filteredMovies = moviesToProcess;
        currentPage = 1; // Reset to first page after filtering
        setupPagination();
        displayPage(currentPage);
    }

    function displayPage(page) {
        currentPage = page;
        // Hide all cards first
        allMovieCards.forEach(card => {
            card.style.display = 'none';
            card.classList.remove('visible');
        });

        const startIndex = (page - 1) * moviesPerPage;
        const endIndex = startIndex + moviesPerPage;
        const moviesToShow = filteredMovies.slice(startIndex, endIndex);

        if (moviesToShow.length === 0 && loader) {
             setTimeout(() => {
                loader.style.display = 'none';
            }, 500); // Hide loader if no movies
        }

        moviesToShow.forEach((card, index) => {
            card.style.display = ''; // Make it take up space
            card.style.animationDelay = `${index * 100}ms`;
            // Use a small timeout to ensure the 'display' change is registered before adding the class for animation
            setTimeout(() => {
                card.classList.add('visible');
            }, 20);
        });

        // Hide spinner after the last animation should have started
        if (loader && moviesToShow.length > 0) {
            const totalAnimationTime = (moviesToShow.length * 100) + 500; // Stagger delay + CSS transition time
            setTimeout(() => {
                loader.style.display = 'none';
            }, totalAnimationTime);
        }

        updatePaginationButtons();
    }

    function setupPagination() {
        if (!paginationContainer) return;
        paginationContainer.innerHTML = ''; // Clear old buttons
        const pageCount = Math.ceil(filteredMovies.length / moviesPerPage);

        if (pageCount <= 1) return; // Don't show pagination for a single page

        // Previous Button
        paginationContainer.appendChild(createPaginationButton('Previous', () => {
            if (currentPage > 1) displayPage(currentPage - 1);
        }));

        // Page Number Buttons
        for (let i = 1; i <= pageCount; i++) {
            paginationContainer.appendChild(createPaginationButton(i, () => displayPage(i)));
        }

        // Next Button
        paginationContainer.appendChild(createPaginationButton('Next', () => {
            if (currentPage < pageCount) displayPage(currentPage + 1);
        }));
    }

    function createPaginationButton(text, onClick) {
        const btn = document.createElement('button');
        btn.classList.add('pagination-btn');
        btn.innerText = text;
        btn.addEventListener('click', onClick);
        return btn;
    }

    function updatePaginationButtons() {
        const pageCount = Math.ceil(filteredMovies.length / moviesPerPage);
        document.querySelectorAll('.pagination-btn').forEach(btn => {
            const pageNum = parseInt(btn.textContent);
            btn.classList.remove('active');
            if (pageNum === currentPage) {
                btn.classList.add('active');
            }
            if (btn.innerText === 'Previous') {
                btn.disabled = currentPage === 1;
            }
            if (btn.innerText === 'Next') {
                btn.disabled = currentPage === pageCount;
            }
        });
    }

    function setupTrailerModals() {
        const modal = document.getElementById('trailerModal');
        const modalVideo = document.getElementById('trailerVideo');
        const closeBtn = document.querySelector('.modal .close-btn');

        if (!modal || !modalVideo || !closeBtn) return;

        const openModal = (trailerUrl) => {
            modalVideo.src = `${trailerUrl}?autoplay=1&rel=0`;
            modal.style.display = 'block';
        };

        const closeModal = () => {
            modal.style.display = 'none';
            modalVideo.src = ''; // Stop the video
        };

        document.querySelectorAll('.trailer-btn').forEach(button => {
            button.addEventListener('click', (event) => {
                event.preventDefault();
                const trailerUrl = button.getAttribute('data-trailer');
                if (trailerUrl) openModal(trailerUrl);
            });
        });

        closeBtn.addEventListener('click', closeModal);
        window.addEventListener('click', (event) => {
            if (event.target === modal) closeModal();
        });
        window.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && modal.style.display === 'block') {
                closeModal();
            }
        });
    }

    function setupViewSwitcher() {
        if (!gridViewBtn || !listViewBtn || !movieGrid) return;

        gridViewBtn.addEventListener('click', () => {
            movieGrid.classList.remove('list-view');
            gridViewBtn.classList.add('active');
            listViewBtn.classList.remove('active');
        });
        listViewBtn.addEventListener('click', () => {
            movieGrid.classList.add('list-view');
            listViewBtn.classList.add('active');
            gridViewBtn.classList.remove('active');
        });
    }

    function populateGenreFilter() {
        if (!genreFilter) return;

        const genres = new Set();
        allMovieCards.forEach(card => {
            const cardGenres = card.getAttribute('data-genres');
            if (cardGenres) {
                cardGenres.split(' ').forEach(genre => {
                    if (genre) genres.add(genre.trim());
                });
            }
        });

        genreFilter.innerHTML = '<option value="all">All Genres</option>';
        Array.from(genres).sort().forEach(genre => {
            const option = document.createElement('option');
            option.value = genre;
            option.textContent = genre.charAt(0).toUpperCase() + genre.slice(1);
            genreFilter.appendChild(option);
        });
    }

    // --- Initial Setup ---
    function init() {
        setupViewSwitcher();
        populateGenreFilter();
        setupTrailerModals();

        // Add event listeners for filtering
        if (searchBar) searchBar.addEventListener('keyup', filterMovies);
        if (genreFilter) genreFilter.addEventListener('change', filterMovies);
        if (sortFilter) sortFilter.addEventListener('change', filterMovies);
        if (resetBtn) resetBtn.addEventListener('click', resetAllFilters);

        // Initial load
        filterMovies();
    }

    init();
});