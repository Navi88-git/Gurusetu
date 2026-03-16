document.addEventListener("DOMContentLoaded", function () {

    const calendar = document.getElementById("calendar");
    const monthYear = document.getElementById("monthYear");
    const prevBtn = document.getElementById("prevMonth");
    const nextBtn = document.getElementById("nextMonth");

    const slotsContainer = document.getElementById("timeSlots");
    const confirmBtn = document.getElementById("confirmBooking");
    const mentorSelect = document.getElementById("mentorSelect");

    let currentDate = new Date();
    let selectedDate = null;
    let selectedTime = null;

    const mentorAvailability = {
        "Rahul Mehta": ["10:00 AM", "2:00 PM", "6:00 PM"],
        "Sarah Johnson": ["12:00 PM", "4:00 PM"],
        "Amit Sharma": ["10:00 AM", "12:00 PM", "4:00 PM"]
    };

    function renderCalendar(date) {
        calendar.innerHTML = "";

        const year = date.getFullYear();
        const month = date.getMonth();

        monthYear.textContent = date.toLocaleString("default", {
            month: "long",
            year: "numeric"
        });

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        for (let i = 0; i < firstDay; i++) {
            calendar.innerHTML += "<div></div>";
        }

        for (let day = 1; day <= daysInMonth; day++) {

            const dayDiv = document.createElement("div");
            dayDiv.classList.add("calendar-day");
            dayDiv.textContent = day;

            const fullDate = new Date(year, month, day);
            const today = new Date();

            fullDate.setHours(0,0,0,0);
            today.setHours(0,0,0,0);

            if (fullDate < today) {
                dayDiv.classList.add("disabled");
            } else {
                dayDiv.addEventListener("click", function () {
                    document.querySelectorAll(".calendar-day")
                        .forEach(d => d.classList.remove("selected"));

                    dayDiv.classList.add("selected");
                    selectedDate = fullDate.toISOString().split("T")[0];
                    generateSlots();
                });
            }

            calendar.appendChild(dayDiv);
        }
    }

    function generateSlots() {

        slotsContainer.innerHTML = "";
        selectedTime = null;

        const mentorValue = mentorSelect.value;
        if (!mentorValue || !selectedDate) return;

        const mentorName = mentorValue.split("|")[0];
        const availableSlots = mentorAvailability[mentorName];

        let sessions = JSON.parse(localStorage.getItem("guruSessions")) || [];

        availableSlots.forEach(time => {

            const slotDiv = document.createElement("div");
            slotDiv.classList.add("slot");
            slotDiv.textContent = time;

            const booked = sessions.find(session =>
                session.date === selectedDate &&
                session.time === time
            );

            if (booked) {
                slotDiv.classList.add("booked");
            } else {
                slotDiv.addEventListener("click", function () {
                    document.querySelectorAll(".slot")
                        .forEach(s => s.classList.remove("selected"));

                    slotDiv.classList.add("selected");
                    selectedTime = time;
                });
            }

            slotsContainer.appendChild(slotDiv);
        });
    }

    confirmBtn.addEventListener("click", function () {

        if (!mentorSelect.value || !selectedDate || !selectedTime) {
            alert("Please select mentor, date and time.");
            return;
        }

        const mentorData = mentorSelect.value.split("|");

        const meetingLink =
            "https://meet.guruseta.com/" +
            Math.random().toString(36).substring(2, 10);

        const newSession = {
            mentor: mentorData[0],
            role: mentorData[1],
            date: selectedDate,
            time: selectedTime,
            meetingLink: meetingLink
        };

        let sessions = JSON.parse(localStorage.getItem("guruSessions")) || [];
        sessions.push(newSession);

        localStorage.setItem("guruSessions", JSON.stringify(sessions));

        alert("Session Scheduled!\nMeeting Link: " + meetingLink);

        window.location.href = "dashboard.html";
    });

    prevBtn.addEventListener("click", function () {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar(currentDate);
    });

    nextBtn.addEventListener("click", function () {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar(currentDate);
    });

    mentorSelect.addEventListener("change", generateSlots);

    renderCalendar(currentDate);

});
