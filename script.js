
// ===================================
// LOAD SAVED DATA
// ===================================

let subjects = JSON.parse(localStorage.getItem("subjects")) || [];
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let timetable = JSON.parse(localStorage.getItem("timetable")) || [];
let assignments = JSON.parse(localStorage.getItem("assignments")) || [];
let studyDays = JSON.parse(localStorage.getItem("studyDays")) || [];
let reminders = JSON.parse(localStorage.getItem("reminders")) || [];


// SAVE DATA HELPER
function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}


// DATE HELPER
function getTodayDate() {
    let today = new Date();

    let year = today.getFullYear();
    let month = String(today.getMonth() + 1).padStart(2, "0");
    let day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// ===================================
// SUBJECTS
// ===================================

function addSubject() {
    let input = document.getElementById("subjectInput");
    let name = input.value.trim();

    if (!name) {
        alert("Please enter a subject!");
        return;
    }

    subjects.push(name);
    input.value = "";

    displaySubjects();
}


function displaySubjects() {
    let list = document.getElementById("subjectList");
    list.innerHTML = "";

    subjects.forEach((subject, index) => {
        let li = document.createElement("li");
        li.textContent = subject;

        let btn = document.createElement("button");
        btn.textContent = "Delete";

        btn.onclick = function() {
            subjects.splice(index, 1);
            displaySubjects();
        };

        li.appendChild(btn);
        list.appendChild(li);
    });

    saveData("subjects", subjects);
    updateDashboard();
}


// ===================================
// TASKS
// ===================================

function addTask() {
    let input = document.getElementById("taskInput");
    let priority = document.getElementById("taskPriority").value;

    let name = input.value.trim();

    if (!name) {
        alert("Please enter a task!");
        return;
    }

    tasks.push({
        name: name,
        priority: priority,
        completed: false,
        completedAt: null
    });

    input.value = "";
    document.getElementById("taskPriority").value = "Medium";

    displayTasks();
}


function displayTasks() {
    let list = document.getElementById("taskList");

    let searchValue =
        document.getElementById("searchTask").value.toLowerCase().trim();

    let filterValue =
        document.getElementById("filterTask").value;

    list.innerHTML = "";

    let filteredTasks = tasks.filter(task => {
        let matchesSearch =
            task.name.toLowerCase().includes(searchValue);

        let priority = task.priority || "Medium";

        let matchesFilter =
            filterValue === "all" || priority === filterValue;

        return matchesSearch && matchesFilter;
    });

    filteredTasks.forEach(task => {
        let index = tasks.indexOf(task);

        let li = document.createElement("li");

        let checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", function() {
            tasks[index].completed = checkbox.checked;

            tasks[index].completedAt = checkbox.checked
                ? getTodayDate()
                : null;

            displayTasks();
        });

        li.appendChild(checkbox);

        li.appendChild(
            document.createTextNode(task.name + " - ")
        );

        let priority = document.createElement("strong");
        let taskPriority = task.priority || "Medium";

        priority.textContent = taskPriority + " Priority";

        if (taskPriority === "High") {
            priority.style.color = "#e53935";
        } else if (taskPriority === "Medium") {
            priority.style.color = "#ff9800";
        } else {
            priority.style.color = "#4caf50";
        }

        li.appendChild(priority);

        let btn = document.createElement("button");
        btn.textContent = "Delete";

        btn.onclick = function() {
            tasks.splice(index, 1);
            displayTasks();
        };

        li.appendChild(btn);
        list.appendChild(li);
    });

    saveData("tasks", tasks);

    updateDashboard();
    updateStudyStreak();
    updateWeeklyStatistics();
}


// ===================================
// DASHBOARD + PROGRESS
// ===================================

function updateDashboard() {
    document.getElementById("subjectCount").textContent =
        subjects.length;

    document.getElementById("taskCount").textContent =
        tasks.length;

    let completed = tasks.filter(task => task.completed).length;

    document.getElementById("completedCount").textContent =
        completed;

    let progress = tasks.length === 0
        ? 0
        : Math.round((completed / tasks.length) * 100);

    document.getElementById("progressFill").style.width =
        progress + "%";

    document.getElementById("progressText").textContent =
        progress + "% Completed";
}


// ===================================
// STUDY STREAK
// ===================================

function updateStudyStreak() {
    let today = getTodayDate();

    let completedToday = tasks.some(task =>
        task.completed && task.completedAt === today
    );

    if (completedToday && !studyDays.includes(today)) {
        studyDays.push(today);
    }

    if (!completedToday && studyDays.includes(today)) {
        studyDays = studyDays.filter(date => date !== today);
    }

    saveData("studyDays", studyDays);

    let streak = 0;
    let checkDate = new Date();

    while (true) {
        let year = checkDate.getFullYear();
        let month = String(checkDate.getMonth() + 1).padStart(2, "0");
        let day = String(checkDate.getDate()).padStart(2, "0");

        let dateString = `${year}-${month}-${day}`;

        if (studyDays.includes(dateString)) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
        } else {
            break;
        }
    }

    document.getElementById("streakCount").textContent =
        streak + (streak === 1 ? " Day" : " Days");
}


// ===================================
// TIMETABLE
// ===================================

function addTimetable() {
    let subject = document.getElementById("studySubject").value.trim();
    let date = document.getElementById("studyDate").value;
    let time = document.getElementById("studyTime").value;

    if (!subject || !date || !time) {
        alert("Please fill all timetable details!");
        return;
    }

    timetable.push({ subject, date, time });

    saveData("timetable", timetable);

    document.getElementById("studySubject").value = "";
    document.getElementById("studyDate").value = "";
    document.getElementById("studyTime").value = "";

    displayTimetable();
}


function displayTimetable() {
    let list = document.getElementById("timetableList");
    list.innerHTML = "";

    timetable.forEach((item, index) => {
        let li = document.createElement("li");

        li.textContent =
            item.subject + " - " + item.date + " - " + item.time;

        let btn = document.createElement("button");
        btn.textContent = "Delete";

        btn.onclick = function() {
            timetable.splice(index, 1);
            saveData("timetable", timetable);
            displayTimetable();
        };

        li.appendChild(btn);
        list.appendChild(li);
    });

    displayCalendar();
}


// ===================================
// ASSIGNMENTS
// ===================================

function addAssignment() {
    let name = document.getElementById("assignmentName").value.trim();
    let subject = document.getElementById("assignmentSubject").value.trim();
    let date = document.getElementById("assignmentDate").value;

    if (!name || !subject || !date) {
        alert("Please fill all assignment details!");
        return;
    }

    assignments.push({
        name: name,
        subject: subject,
        date: date,
        completed: false
    });

    saveData("assignments", assignments);

    document.getElementById("assignmentName").value = "";
    document.getElementById("assignmentSubject").value = "";
    document.getElementById("assignmentDate").value = "";

    displayAssignments();
}


function displayAssignments() {
    let list = document.getElementById("assignmentList");

    let searchValue =
        document.getElementById("searchAssignment").value.toLowerCase().trim();

    let filterValue =
        document.getElementById("filterAssignment").value;

    list.innerHTML = "";

    let filtered = assignments.filter(item => {
        let matchesSearch =
            item.name.toLowerCase().includes(searchValue) ||
            item.subject.toLowerCase().includes(searchValue);

        let matchesFilter =
            filterValue === "all" ||
            (filterValue === "pending" && !item.completed) ||
            (filterValue === "completed" && item.completed);

        return matchesSearch && matchesFilter;
    });

    filtered.forEach(item => {
        let index = assignments.indexOf(item);

        let li = document.createElement("li");

        let checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = item.completed;

        checkbox.addEventListener("change", function() {
            assignments[index].completed = checkbox.checked;
            displayAssignments();
        });

        li.appendChild(checkbox);

        li.appendChild(document.createTextNode(
            item.name + " | " + item.subject + " | " + item.date
        ));

        let btn = document.createElement("button");
        btn.textContent = "Delete";

        btn.onclick = function() {
            assignments.splice(index, 1);
            displayAssignments();
        };

        li.appendChild(btn);
        list.appendChild(li);
    });

    saveData("assignments", assignments);

    document.getElementById("totalAssignments").textContent =
        assignments.length;

    document.getElementById("completedAssignments").textContent =
        assignments.filter(item => item.completed).length;

    document.getElementById("pendingAssignments").textContent =
        assignments.filter(item => !item.completed).length;

    checkAssignmentAlerts();
    displayCalendar();
}


function checkAssignmentAlerts() {
    let alertBox = document.getElementById("assignmentAlert");

    let today = new Date();
    today.setHours(0, 0, 0, 0);

    let overdue = assignments.filter(item => {
        let due = new Date(item.date + "T00:00:00");

        return !item.completed && due < today;
    });

    let upcoming = assignments.filter(item => {
        let due = new Date(item.date + "T00:00:00");

        let limit = new Date(today);
        limit.setDate(limit.getDate() + 3);

        return !item.completed && due >= today && due <= limit;
    });

    if (overdue.length > 0) {
        alertBox.textContent =
            "⚠️ You have " + overdue.length + " overdue assignment(s)!";
    } else if (upcoming.length > 0) {
        alertBox.textContent =
            "🔔 " + upcoming.length + " assignment(s) due within 3 days!";
    } else {
        alertBox.textContent =
            "✅ No upcoming assignment deadlines!";
    }
}


// ===================================
// DARK MODE
// ===================================

function toggleTheme() {
    document.body.classList.toggle("dark-mode");

    let isDark = document.body.classList.contains("dark-mode");

    localStorage.setItem("darkMode", isDark);

    document.getElementById("themeButton").textContent =
        isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
}


function loadTheme() {
    let isDark = localStorage.getItem("darkMode") === "true";

    document.body.classList.toggle("dark-mode", isDark);

    document.getElementById("themeButton").textContent =
        isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
}


// ===================================
// POMODORO TIMER
// ===================================

let timerInterval = null;
let timerSeconds = 25 * 60;
let timerMode = "study";

function updateTimerDisplay() {
    let minutes = Math.floor(timerSeconds / 60);
    let seconds = timerSeconds % 60;

    document.getElementById("timerDisplay").textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}


function setTimerMode(mode) {
    pauseTimer();

    timerMode = mode;

    timerSeconds = mode === "study"
        ? 25 * 60
        : 5 * 60;

    document.getElementById("timerMode").textContent =
        mode === "study" ? "Study Time" : "Break Time";

    document.getElementById("timerMessage").textContent =
        mode === "study" ? "Ready to focus?" : "Time to relax!";

    updateTimerDisplay();
}


function startTimer() {
    if (timerInterval !== null) return;

    document.getElementById("timerMessage").textContent =
        "Timer is running. Stay focused!";

    timerInterval = setInterval(function() {
        timerSeconds--;

        updateTimerDisplay();

        if (timerSeconds <= 0) {
            pauseTimer();

            document.getElementById("timerMessage").textContent =
                timerMode === "study"
                ? "🎉 Study session completed! Take a break."
                : "☀️ Break completed! Ready to study?";

            alert(
                timerMode === "study"
                ? "Study session completed! Time for a break."
                : "Break completed! Ready to study?"
            );
        }
    }, 1000);
}


function pauseTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}


function resetTimer() {
    pauseTimer();

    timerSeconds = timerMode === "study"
        ? 25 * 60
        : 5 * 60;

    document.getElementById("timerMessage").textContent =
        "Timer reset.";

    updateTimerDisplay();
}


// ===================================
// CALENDAR VIEW
// ===================================

let calendarDate = new Date();
let selectedDate = getTodayDate();


function formatDate(date) {
    let year = date.getFullYear();
    let month = String(date.getMonth() + 1).padStart(2, "0");
    let day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function changeMonth(amount) {
    calendarDate.setMonth(calendarDate.getMonth() + amount);
    displayCalendar();
}


function displayCalendar() {
    let grid = document.getElementById("calendarDays");
    if (!grid) return;

    grid.innerHTML = "";

    let year = calendarDate.getFullYear();
    let month = calendarDate.getMonth();

    let monthName = calendarDate.toLocaleString("en-US", {
        month: "long",
        year: "numeric"
    });

    document.getElementById("calendarMonth").textContent = monthName;

    let dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    dayNames.forEach(day => {
        let label = document.createElement("div");
        label.className = "calendar-label";
        label.textContent = day;
        grid.appendChild(label);
    });

    let firstDay = new Date(year, month, 1).getDay();
    let totalDays = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        grid.appendChild(document.createElement("div"));
    }

    for (let day = 1; day <= totalDays; day++) {
        let date = new Date(year, month, day);
        let dateString = formatDate(date);

        let cell = document.createElement("div");
        cell.className = "calendar-day";
        cell.textContent = day;

        if (dateString === getTodayDate()) {
            cell.classList.add("today");
        }

        if (dateString === selectedDate) {
            cell.classList.add("selected");
        }

        if (getEventsForDate(dateString).length > 0) {
            cell.classList.add("has-events");
        }

        cell.onclick = function() {
            selectedDate = dateString;
            displayCalendar();
        };

        grid.appendChild(cell);
    }

    displayCalendarEvents();
}


function getEventsForDate(date) {
    let events = [];

    timetable.forEach(item => {
        if (item.date === date) {
            events.push("📚 " + item.subject + " at " + item.time);
        }
    });

    assignments.forEach(item => {
        if (item.date === date) {
            events.push("📋 " + item.name + " (" + item.subject + ")");
        }
    });

    return events;
}


function displayCalendarEvents() {
    document.getElementById("selectedDateText").textContent =
        selectedDate;

    let list = document.getElementById("calendarEvents");
    list.innerHTML = "";

    let events = getEventsForDate(selectedDate);

    if (events.length === 0) {
        let li = document.createElement("li");
        li.textContent = "No events for this date.";
        list.appendChild(li);
        return;
    }

    events.forEach(event => {
        let li = document.createElement("li");
        li.textContent = event;
        list.appendChild(li);
    });
}


// ===================================
// WEEKLY STUDY STATISTICS
// ===================================

function updateWeeklyStatistics() {
    let today = new Date();

    let weekDates = [];

    for (let i = 6; i >= 0; i--) {
        let date = new Date(today);
        date.setDate(today.getDate() - i);

        weekDates.push(date);
    }

    let weeklyTasks = tasks.filter(task => {
        if (!task.completedAt) return false;

        return weekDates.some(date =>
            formatDate(date) === task.completedAt
        );
    });

    let weeklyDays = studyDays.filter(day =>
        weekDates.some(date => formatDate(date) === day)
    );

    document.getElementById("weeklyCompleted").textContent =
        weeklyTasks.length;

    document.getElementById("weeklyDays").textContent =
        weeklyDays.length;

    let chart = document.getElementById("weeklyChart");
    chart.innerHTML = "";

    let dailyCounts = weekDates.map(date => {
        let dateString = formatDate(date);

        return {
            label: date.toLocaleDateString("en-US", {
                weekday: "short"
            }),
            count: tasks.filter(task =>
                task.completedAt === dateString
            ).length
        };
    });

    let maximum = Math.max(1, ...dailyCounts.map(day => day.count));

    dailyCounts.forEach(day => {
        let column = document.createElement("div");
        column.className = "chart-day";

        let count = document.createElement("small");
        count.textContent = day.count;

        let area = document.createElement("div");
        area.className = "chart-bar-area";

        let bar = document.createElement("div");
        bar.className = "chart-bar";

        bar.style.height =
            (day.count / maximum * 100) + "%";

        area.appendChild(bar);

        let label = document.createElement("small");
        label.textContent = day.label;

        column.appendChild(count);
        column.appendChild(area);
        column.appendChild(label);

        chart.appendChild(column);
    });
}


// ===================================
// STUDY REMINDERS
// ===================================

function addReminder() {
    let message = document.getElementById("reminderText").value.trim();
    let dateTime = document.getElementById("reminderDate").value;

    if (!message || !dateTime) {
        alert("Please enter reminder message and date!");
        return;
    }

    let reminderDate = new Date(dateTime);

    if (isNaN(reminderDate.getTime()) || reminderDate <= new Date()) {
        alert("Please select a future date and time!");
        return;
    }

    reminders.push({
        id: Date.now(),
        message: message,
        dateTime: dateTime,
        fired: false
    });

    saveData("reminders", reminders);

    document.getElementById("reminderText").value = "";
    document.getElementById("reminderDate").value = "";

    displayReminders();
}


function displayReminders() {
    let list = document.getElementById("reminderList");
    list.innerHTML = "";

    reminders.forEach((reminder, index) => {
        let li = document.createElement("li");

        let date = new Date(reminder.dateTime);

        li.textContent =
            reminder.message + " - " + date.toLocaleString();

        let btn = document.createElement("button");
        btn.textContent = "Delete";

        btn.onclick = function() {
            reminders.splice(index, 1);

            saveData("reminders", reminders);
            displayReminders();
        };

        li.appendChild(btn);
        list.appendChild(li);
    });
}


async function enableNotifications() {
    if (!("Notification" in window)) {
        document.getElementById("notificationStatus").textContent =
            "This browser does not support notifications.";
        return;
    }

    let permission = await Notification.requestPermission();

    document.getElementById("notificationStatus").textContent =
        permission === "granted"
        ? "✅ Browser notifications enabled!"
        : "Notifications are not enabled. You can still view reminders here.";
}


function checkReminders() {
    let now = new Date();

    reminders.forEach(reminder => {
        let reminderTime = new Date(reminder.dateTime);

        if (!reminder.fired && reminderTime <= now) {
            reminder.fired = true;

            if ("Notification" in window &&
                Notification.permission === "granted") {

                new Notification("Study Reminder 📚", {
                    body: reminder.message
                });
            } else {
                alert("Study Reminder: " + reminder.message);
            }
        }
    });

    saveData("reminders", reminders);
    displayReminders();
}


// ===================================
// LOAD ALL FEATURES
// ===================================

function loadApp() {
    loadTheme();

    displaySubjects();
    displayTasks();
    displayTimetable();
    displayAssignments();
    displayReminders();

    updateDashboard();
    updateStudyStreak();
    updateWeeklyStatistics();

    updateTimerDisplay();
    displayCalendar();

    checkReminders();

    // Check reminders periodically while the page is open.
    setInterval(checkReminders, 15000);
}

loadApp();
