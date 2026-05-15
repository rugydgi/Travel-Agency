document.addEventListener("DOMContentLoaded", () => {
    const API_URL = "http://localhost:3000";

    const loginScreen = document.getElementById("loginScreen");
    const loginForm = document.getElementById("loginForm");
    const loginUsername = document.getElementById("loginUsername");
    const loginPassword = document.getElementById("loginPassword");
    const loginError = document.getElementById("loginError");
    const logoutBtn = document.getElementById("logoutBtn");
    if (localStorage.getItem("isLoggedIn") === "true") {
    loginScreen.classList.add("hidden");
}

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: loginUsername.value,
            password: loginPassword.value
        })
    });

    const result = await response.json();

    if (result.success) {
        localStorage.setItem("isLoggedIn", "true");
        loginScreen.classList.add("hidden");
        loginError.innerText = "";
    } else {
        loginError.innerText = "Wrong username or password";
    }
});

    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("isLoggedIn");
        loginScreen.classList.remove("hidden");
        loginUsername.value = "";
        loginPassword.value = "";
    });

    const navButtons = document.querySelectorAll(".nav-link");
    const pages = document.querySelectorAll(".page");

    function openPage(pageId) {
        pages.forEach(page => page.classList.remove("active"));
        navButtons.forEach(btn => btn.classList.remove("active"));

        document.getElementById(pageId)?.classList.add("active");
        document.querySelector(`.nav-link[data-page="${pageId}"]`)?.classList.add("active");
    }

    navButtons.forEach(button => {
        button.addEventListener("click", () => openPage(button.dataset.page));
    });

    document.addEventListener("click", (event) => {
        const button = event.target.closest(".go-page");
        if (button) openPage(button.dataset.page);
    });

    let tours = [];
    let clients = [];
    let bookings = [];

    const toursTable = document.getElementById("toursTable");
    const tourSearch = document.getElementById("tourSearch");
    const countryFilter = document.getElementById("countryFilter");
    const budgetRange = document.getElementById("budgetRange");
    const budgetValue = document.getElementById("budgetValue");

    const clientsTable = document.getElementById("clientsTable");
    const clientSelect = document.getElementById("clientSelect");
    const tourSelect = document.getElementById("tourSelect");
    const bookingsTable = document.getElementById("bookingsTable");

    async function loadAllData() {
        await loadToursFromDB();
        await loadClientsFromDB();
        await loadBookingsFromDB();

        renderTours();
        renderClients();
        renderTourSelect();
        renderClientSelect();
        renderCountryFilter();
        updateBudgetLimits();
        renderBookingsTable();
        updateDashboard();
    }

    async function loadToursFromDB() {
        const response = await fetch(`${API_URL}/tours`);
        tours = await response.json();
    }

    async function loadClientsFromDB() {
        const response = await fetch(`${API_URL}/clients`);
        clients = await response.json();
    }

    async function loadBookingsFromDB() {
        const response = await fetch(`${API_URL}/bookings`);
        bookings = await response.json();
    }

    function renderTours(data = tours) {
        toursTable.innerHTML = "";

        data.forEach(tour => {
            toursTable.innerHTML += `
                <tr>
                    <td>${tour.id}</td>
                    <td>${tour.destination}</td>
                    <td>${tour.country}</td>
                    <td>${tour.days} days</td>
                    <td>$${tour.price}</td>
                    <td>${tour.seats} places</td>
                    <td>${tour.status}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="icon-btn edit-btn" onclick="editTour(${tour.id})">
                                <i class="fa-solid fa-pen-to-square"></i>
                            </button>
                            <button class="icon-btn delete-btn" onclick="deleteTour(${tour.id})">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
    }

    function renderCountryFilter() {
        const currentValue = countryFilter.value || "all";
        const countries = [...new Set(tours.map(tour => tour.country))];

        countryFilter.innerHTML = `<option value="all">All Countries</option>`;

        countries.forEach(country => {
            countryFilter.innerHTML += `<option value="${country}">${country}</option>`;
        });

        countryFilter.value = countries.includes(currentValue) ? currentValue : "all";
    }

    function updateBudgetLimits() {
        const maxPrice = tours.length ? Math.max(...tours.map(t => Number(t.price))) : 3000;

        budgetRange.min = 0;
        budgetRange.max = maxPrice;
        budgetRange.step = 50;
        budgetRange.value = maxPrice;
        budgetValue.innerText = "$" + maxPrice;
    }

    function filterTours() {
        const search = tourSearch.value.toLowerCase();
        const country = countryFilter.value;
        const budget = Number(budgetRange.value);

        budgetValue.innerText = "$" + budget;

        const filteredTours = tours.filter(tour =>
            tour.destination.toLowerCase().includes(search) &&
            (country === "all" || tour.country === country) &&
            Number(tour.price) <= budget
        );

        renderTours(filteredTours);
    }

    tourSearch.addEventListener("input", filterTours);
    countryFilter.addEventListener("change", filterTours);
    budgetRange.addEventListener("input", filterTours);

    const tourModal = document.getElementById("tourModal");
    const addTourBtn = document.getElementById("addTourBtn");
    const closeTourModal = document.getElementById("closeTourModal");
    const saveTourBtn = document.getElementById("saveTourBtn");
    const tourModalTitle = document.getElementById("tourModalTitle");

    function clearTourForm() {
        document.getElementById("editTourId").value = "";
        document.getElementById("newDestination").value = "";
        document.getElementById("newCountry").value = "";
        document.getElementById("newDays").value = "";
        document.getElementById("newPrice").value = "";
        document.getElementById("newSeats").value = "";
        document.getElementById("newStatus").value = "Available";
    }

    addTourBtn.addEventListener("click", () => {
        clearTourForm();
        tourModalTitle.innerText = "Add Tour";
        tourModal.classList.add("active");
    });

    closeTourModal.addEventListener("click", () => {
        tourModal.classList.remove("active");
    });

    saveTourBtn.addEventListener("click", async () => {
        const editId = document.getElementById("editTourId").value;

        const tourData = {
            destination: document.getElementById("newDestination").value.trim(),
            country: document.getElementById("newCountry").value.trim(),
            days: Number(document.getElementById("newDays").value),
            price: Number(document.getElementById("newPrice").value),
            seats: Number(document.getElementById("newSeats").value),
            status: document.getElementById("newStatus").value
        };

        if (!tourData.destination || !tourData.country || !tourData.days || !tourData.price || !tourData.seats || !tourData.status) {
            alert("Fill all fields");
            return;
        }

        if (editId) {
            await fetch(`${API_URL}/tours/${editId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(tourData)
            });
        } else {
            await fetch(`${API_URL}/tours`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(tourData)
            });
        }

        tourModal.classList.remove("active");
        clearTourForm();
        await loadAllData();
    });

    window.editTour = function(id) {
        const tour = tours.find(t => Number(t.id) === Number(id));
        if (!tour) return;

        document.getElementById("editTourId").value = tour.id;
        document.getElementById("newDestination").value = tour.destination;
        document.getElementById("newCountry").value = tour.country;
        document.getElementById("newDays").value = tour.days;
        document.getElementById("newPrice").value = tour.price;
        document.getElementById("newSeats").value = tour.seats;
        document.getElementById("newStatus").value = tour.status;

        tourModalTitle.innerText = "Edit Tour";
        tourModal.classList.add("active");
    };

    window.deleteTour = async function(id) {
        if (!confirm("Delete this tour?")) return;

        await fetch(`${API_URL}/tours/${id}`, {
            method: "DELETE"
        });

        await loadAllData();
    };

    function renderTourSelect() {
        tourSelect.innerHTML = `<option value="">Select tour</option>`;

        tours.forEach(tour => {
            tourSelect.innerHTML += `
                <option value="${tour.price}">
                    ${tour.destination}
                </option>
            `;
        });
    }

    function getClientBookings(clientName) {
        return bookings.filter(booking => booking.client === clientName);
    }

    function renderClients() {
        clientsTable.innerHTML = "";

        clients.forEach(client => {
            const tripsCount = getClientBookings(client.name).length;

            clientsTable.innerHTML += `
                <tr>
                    <td>${client.id}</td>
                    <td>${client.name}</td>
                    <td>${client.email}</td>
                    <td>${client.phone}</td>
                    <td>
                        <span class="bookings-link" onclick="showClientTrips('${client.name}')">
                            ${tripsCount} trips
                        </span>
                    </td>
                    <td>
                        <div class="action-buttons">
                            <button class="icon-btn edit-btn" onclick="editClient(${client.id})">
                                <i class="fa-solid fa-pen-to-square"></i>
                            </button>
                            <button class="icon-btn delete-btn" onclick="deleteClient(${client.id})">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
    }

    function renderClientSelect() {
        clientSelect.innerHTML = `<option value="">Select client</option>`;

        clients.forEach(client => {
            clientSelect.innerHTML += `<option>${client.name}</option>`;
        });
    }

    const clientModal = document.getElementById("clientModal");
    const clientModalTitle = document.getElementById("clientModalTitle");
    const saveClientBtn = document.getElementById("saveClientBtn");
    const closeClientModal = document.getElementById("closeClientModal");

    const clientTripsModal = document.getElementById("clientTripsModal");
    const clientTripsTitle = document.getElementById("clientTripsTitle");
    const clientTripsList = document.getElementById("clientTripsList");
    const closeClientTripsModal = document.getElementById("closeClientTripsModal");

    function clearClientForm() {
        document.getElementById("editClientId").value = "";
        document.getElementById("newClientName").value = "";
        document.getElementById("newClientEmail").value = "";
        document.getElementById("newClientPhone").value = "";
    }

    document.getElementById("addClientBtn").addEventListener("click", () => {
        clearClientForm();
        clientModalTitle.innerText = "Add Client";
        clientModal.classList.add("active");
    });

    closeClientModal.addEventListener("click", () => {
        clientModal.classList.remove("active");
    });

    saveClientBtn.addEventListener("click", async () => {
        const editId = document.getElementById("editClientId").value;

        const clientData = {
            name: document.getElementById("newClientName").value.trim(),
            email: document.getElementById("newClientEmail").value.trim(),
            phone: document.getElementById("newClientPhone").value.trim()
        };

        if (!clientData.name || !clientData.email || !clientData.phone) {
            alert("Fill all fields");
            return;
        }

        if (editId) {
            await fetch(`${API_URL}/clients/${editId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(clientData)
            });
        } else {
            await fetch(`${API_URL}/clients`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(clientData)
            });
        }

        clientModal.classList.remove("active");
        clearClientForm();
        await loadAllData();
    });

    window.editClient = function(id) {
        const client = clients.find(c => Number(c.id) === Number(id));
        if (!client) return;

        document.getElementById("editClientId").value = client.id;
        document.getElementById("newClientName").value = client.name;
        document.getElementById("newClientEmail").value = client.email;
        document.getElementById("newClientPhone").value = client.phone;

        clientModalTitle.innerText = "Edit Client";
        clientModal.classList.add("active");
    };

    window.deleteClient = async function(id) {
        if (!confirm("Delete this client?")) return;

        await fetch(`${API_URL}/clients/${id}`, {
            method: "DELETE"
        });

        await loadAllData();
    };

    window.showClientTrips = function(clientName) {
        const clientBookings = getClientBookings(clientName);

        clientTripsTitle.innerText = `${clientName} trips`;
        clientTripsList.innerHTML = "";

        if (clientBookings.length === 0) {
            clientTripsList.innerHTML = `<p class="empty-text">No trips for this client</p>`;
        } else {
            clientBookings.forEach(booking => {
                clientTripsList.innerHTML += `
                    <div class="trip-item">
                        <strong>${booking.tour}</strong>
                        <p>People: ${booking.people}</p>
                        <p>Total: $${booking.total}</p>
                        <p>Date: ${formatDate(booking.start_date)}</p>
                    </div>
                `;
            });
        }

        clientTripsModal.classList.add("active");
    };

    closeClientTripsModal.addEventListener("click", () => {
        clientTripsModal.classList.remove("active");
    });

    document.getElementById("clientSearch").addEventListener("input", () => {
        const value = document.getElementById("clientSearch").value.toLowerCase();

        clientsTable.querySelectorAll("tr").forEach(row => {
            row.style.display = row.innerText.toLowerCase().includes(value) ? "" : "none";
        });
    });

    const peopleCount = document.getElementById("peopleCount");
    const totalCost = document.getElementById("totalCost");
    const startDate = document.getElementById("startDate");
    const endDate = document.getElementById("endDate");
    const specialRequests = document.getElementById("specialRequests");
    const bookingForm = document.getElementById("bookingForm");
    const cancelBookingBtn = document.getElementById("cancelBookingBtn");

    function calculateTotal() {
        const price = Number(tourSelect.value);
        const people = Number(peopleCount.value);
        totalCost.innerText = "$" + (price * people || 0);
    }

    tourSelect.addEventListener("change", calculateTotal);
    peopleCount.addEventListener("input", calculateTotal);

    cancelBookingBtn.addEventListener("click", () => {
        totalCost.innerText = "$0";
    });

    bookingForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const selectedClient = clientSelect.value;
        const selectedTour = tourSelect.options[tourSelect.selectedIndex].text;
        const selectedTourPrice = Number(tourSelect.value);
        const people = Number(peopleCount.value);

        if (!selectedClient || !selectedTour || !startDate.value || !endDate.value || people <= 0) {
            alert("Please fill all required fields");
            return;
        }

        if (new Date(endDate.value) < new Date(startDate.value)) {
            alert("End date cannot be earlier than start date");
            return;
        }

        const total = selectedTourPrice * people;

        await fetch(`${API_URL}/bookings`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                client: selectedClient,
                tour: selectedTour,
                startDate: startDate.value,
                endDate: endDate.value,
                people,
                requests: specialRequests.value,
                total
            })
        });

        alert("Booking saved!");

        bookingForm.reset();
        peopleCount.value = 1;
        totalCost.innerText = "$0";

        await loadAllData();
    });

    function formatDate(dateValue) {
        if (!dateValue) return "No date";
        return String(dateValue).split("T")[0];
    }

    function renderBookingsTable() {
        if (!bookingsTable) return;

        bookingsTable.innerHTML = "";

        if (bookings.length === 0) {
            bookingsTable.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-text">No bookings yet</td>
                </tr>
            `;
            return;
        }

        bookings.forEach(booking => {
            bookingsTable.innerHTML += `
                <tr>
                    <td>${booking.id}</td>
                    <td>${booking.client}</td>
                    <td>${booking.tour}</td>
                    <td>${formatDate(booking.start_date)}</td>
                    <td>${formatDate(booking.end_date)}</td>
                    <td>${booking.people}</td>
                    <td>$${booking.total}</td>
                    <td>
                        <button class="icon-btn delete-btn" onclick="deleteBooking(${booking.id})">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
    }

    window.deleteBooking = async function(id) {
        if (!confirm("Delete this booking?")) return;

        await fetch(`${API_URL}/bookings/${id}`, {
            method: "DELETE"
        });

        await loadAllData();
    };

    function getRevenueNumber() {
        return bookings.reduce((sum, booking) => {
            return sum + Number(booking.total || 0);
        }, 0);
    }

    function getAverageTourPrice() {
        if (tours.length === 0) return 0;

        const total = tours.reduce((sum, tour) => {
            return sum + Number(tour.price);
        }, 0);

        return Math.round(total / tours.length);
    }

    function renderRecentBookings() {
        const recentBookingsList = document.getElementById("recentBookingsList");

        if (!recentBookingsList) return;

        recentBookingsList.innerHTML = "";

        if (bookings.length === 0) {
            recentBookingsList.innerHTML = `<p class="empty-text">No bookings yet</p>`;
            return;
        }

        bookings.slice(-3).reverse().forEach(booking => {
            recentBookingsList.innerHTML += `
                <div class="booking-item">
                    <div>
                        <h3>${booking.client}</h3>
                        <p>${booking.tour}</p>
                    </div>
                    <div>
                        <div class="price">$${booking.total}</div>
                        <div class="date">${formatDate(booking.start_date)}</div>
                    </div>
                </div>
            `;
        });
    }

    function renderRevenueChart() {
        const revenueChart = document.getElementById("revenueChart");

        if (!revenueChart) return;

        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
        const monthlyRevenue = { Jan: 0, Feb: 0, Mar: 0, Apr: 0, May: 0, Jun: 0 };

        bookings.forEach(booking => {
            if (!booking.start_date) return;

            const date = new Date(booking.start_date);
            const month = months[date.getMonth()];

            if (monthlyRevenue[month] !== undefined) {
                monthlyRevenue[month] += Number(booking.total || 0);
            }
        });

        const maxRevenue = Math.max(...Object.values(monthlyRevenue), 1);
        revenueChart.innerHTML = "";

        months.forEach(month => {
            const value = monthlyRevenue[month];
            const height = Math.max((value / maxRevenue) * 250, 20);

            revenueChart.innerHTML += `
                <div class="chart-bar-wrapper">
                    <div class="chart-bar" style="height:${height}px">$${value}</div>
                    <div class="chart-label">${month}</div>
                </div>
            `;
        });
    }

    function renderPopularDestinations() {
        const popularDestinations = document.getElementById("popularDestinations");

        if (!popularDestinations) return;

        popularDestinations.innerHTML = "";

        if (bookings.length === 0) {
            popularDestinations.innerHTML = `<p class="empty-text">No destination data yet</p>`;
            return;
        }

        const colors = ["#2fa4e7", "#00c853", "#a742ff", "#ff7a00", "#ff3b30", "#64748b"];
        const destinationCount = {};

        bookings.forEach(booking => {
            destinationCount[booking.tour] = (destinationCount[booking.tour] || 0) + 1;
        });

        const destinations = Object.entries(destinationCount).sort((a, b) => b[1] - a[1]);

        let currentPercent = 0;
        const gradientParts = [];
        const legendItems = [];

        destinations.forEach(([destination, count], index) => {
            const percent = Math.round((count / bookings.length) * 100);
            const color = colors[index % colors.length];

            const start = currentPercent;
            const end = currentPercent + percent;

            gradientParts.push(`${color} ${start}% ${end}%`);
            currentPercent = end;

            legendItems.push(`
                <div class="pie-legend-item">
                    <span class="pie-color" style="background:${color}"></span>
                    <span>${destination} - ${percent}%</span>
                </div>
            `);
        });

        popularDestinations.innerHTML = `
            <div class="pie-chart" style="background: conic-gradient(${gradientParts.join(", ")})"></div>
            <div class="pie-legend">
                ${legendItems.join("")}
            </div>
        `;
    }

    function updateReports() {
        const reportRevenue = document.getElementById("reportRevenue");
        const reportBookings = document.getElementById("reportBookings");
        const reportAvgPrice = document.getElementById("reportAvgPrice");

        if (!reportRevenue || !reportBookings || !reportAvgPrice) return;

        reportRevenue.innerText = "$" + getRevenueNumber().toLocaleString();
        reportBookings.innerText = bookings.length;
        reportAvgPrice.innerText = "$" + getAverageTourPrice().toLocaleString();

        renderRevenueChart();
        renderPopularDestinations();
    }

    function updateDashboard() {
        const cards = document.querySelectorAll("#dashboard .card-value");

        cards[0].innerText = tours.length;
        cards[1].innerText = clients.length;
        cards[2].innerText = bookings.length;
        cards[3].innerText = "$" + getRevenueNumber().toLocaleString();

        renderRecentBookings();
        updateReports();
    }

    loadAllData();
});