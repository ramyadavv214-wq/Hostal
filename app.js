

let rooms = JSON.parse(localStorage.getItem("rooms")) || [];
let bookings = JSON.parse(localStorage.getItem("bookings")) || [];

/* ROOM GENERATE */

if (rooms.length === 0) {

    for (let i = 1; i <= 100; i++) {

        let type = "";

        if (i <= 40) type = "Single Room";
        else if (i <= 80) type = "Double Room";
        else type = "Luxury Room";

        rooms.push({
            number: i.toString().padStart(2, "0"),
            type: type,
            booked: false
        });
    }

    localStorage.setItem("rooms", JSON.stringify(rooms));
}

/* ELEMENTS */

const form = document.getElementById("bookingForm");
const bookingList = document.getElementById("bookingList");
const roomList = document.getElementById("roomList");

/* DISPLAY ROOMS */

function displayRooms() {

    roomList.innerHTML = "";

    rooms.forEach(room => {

        roomList.innerHTML += `
        <div class="col-md-3 col-6">
            <div class="room-card">
                <h6>Room ${room.number}</h6>
                <small>${room.type}</small>
                <p class="${room.booked ? "booked" : "available"}">
                    ${room.booked ? "Booked" : "Available"}
                </p>
            </div>
        </div>
        `;
    });
}

/* BOOK ROOM */

form.addEventListener("submit", function (e) {

    e.preventDefault();

    const name = document.getElementById("name").value;
    const phone = document.getElementById("phone").value;
    const type = document.getElementById("roomType").value;
    const amount = document.getElementById("amount").value;
    const payment = document.getElementById("paymentMethod").value;
    const checkin = document.getElementById("checkin").value;
    const checkout = document.getElementById("checkout").value;

    const room = rooms.find(
        r => r.type === type && !r.booked
    );

    if (!room) {
        alert("No Room Available!");
        return;
    }

    room.booked = true;

    const booking = {
        name,
        phone,
        roomNumber: room.number,
        type,
        amount,
        payment,
        checkin,
        checkout
    };

    bookings.push(booking);

    localStorage.setItem("rooms", JSON.stringify(rooms));
    localStorage.setItem("bookings", JSON.stringify(bookings));

    generatePDF(booking);

    displayBookings();
    displayRooms();
    updateDashboard();

    form.reset();
});

/* DISPLAY BOOKINGS */

function displayBookings() {

    bookingList.innerHTML = "";

    bookings.forEach((b, i) => {

        bookingList.innerHTML += `
        <tr>
            <td>${b.name}</td>
            <td>${b.phone}</td>
            <td>${b.type}</td>
            <td>${b.roomNumber}</td>
            <td>${b.checkin}</td>
            <td>${b.checkout}</td>
            <td>₹${b.amount}</td>
            <td>${b.payment}</td>

            <td>
                <button
                    class="btn btn-success btn-sm"
                    onclick="generatePDF(bookings[${i}])">
                    PDF
                </button>
            </td>

            <td>
                <button
                    class="btn btn-danger btn-sm"
                    onclick="cancelBooking(${i})">
                    Checkout
                </button>
            </td>
        </tr>
        `;
    });

    updateRevenue();
}

/* CHECKOUT */

function cancelBooking(index) {

    const roomNo = bookings[index].roomNumber;

    const room = rooms.find(
        r => r.number === roomNo
    );

    if (room) {
        room.booked = false;
    }

    bookings.splice(index, 1);

    localStorage.setItem("rooms", JSON.stringify(rooms));
    localStorage.setItem("bookings", JSON.stringify(bookings));

    displayBookings();
    displayRooms();
    updateDashboard();
}

/* PDF INVOICE */

function generatePDF(booking) {

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.text("ROYAL STAY HOTEL", 60, 20);

    doc.setFontSize(12);

    doc.text(`Customer : ${booking.name}`, 20, 50);
    doc.text(`Phone : ${booking.phone}`, 20, 60);
    doc.text(`Room No : ${booking.roomNumber}`, 20, 70);
    doc.text(`Room Type : ${booking.type}`, 20, 80);

    doc.text(`Check-In : ${booking.checkin}`, 20, 90);
    doc.text(`Check-Out : ${booking.checkout}`, 20, 100);

    doc.text(`Amount : ₹${booking.amount}`, 20, 110);
    doc.text(`Payment : ${booking.payment}`, 20, 120);

    doc.text("Status : PAID", 20, 130);

    doc.text(
        "Thank You For Staying With Us!",
        50,
        160
    );

    doc.save(`${booking.name}_Invoice.pdf`);
}

/* DASHBOARD */

function updateDashboard() {

    const total = rooms.length;
    const booked = rooms.filter(r => r.booked).length;
    const available = total - booked;

    document.getElementById("totalRooms").innerText = total;
    document.getElementById("bookedRooms").innerText = booked;
    document.getElementById("availableRooms").innerText = available;
}

/* REVENUE */

function updateRevenue() {

    let total = 0;

    bookings.forEach(b => {
        total += Number(b.amount);
    });

    const revenue =
        document.getElementById("totalRevenue");

    if (revenue) {
        revenue.innerText = `₹${total}`;
    }
}

/* SEARCH */

const searchBox =
    document.getElementById("searchCustomer");

if (searchBox) {

    searchBox.addEventListener("keyup", function () {

        const value =
            this.value.toLowerCase();

        const rows =
            bookingList.querySelectorAll("tr");

        rows.forEach(row => {

            row.style.display =
                row.innerText
                    .toLowerCase()
                    .includes(value)
                    ? ""
                    : "none";
        });
    });
}

/* INIT */

displayRooms();
displayBookings();
updateDashboard();
updateRevenue();