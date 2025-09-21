function loadData() {
  const saved = localStorage.getItem("studyPlannerData");
  return saved ? JSON.parse(saved) : { tasks: [], schedule: [] };
}

function saveData() {
  localStorage.setItem("studyPlannerData", JSON.stringify(studyData));
}

let studyData = loadData();

function showTab(tabName) {
  document.querySelectorAll(".tab-content").forEach((tab) => {
    tab.classList.remove("active");
  });
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.classList.remove("active");
  });

  document.getElementById(`${tabName}-tab`).classList.add("active");
  event.target.classList.add("active");

  if (tabName === "progress") {
    updateProgressStats();
  }
}

document.getElementById("task-form").addEventListener("submit", function (e) {
  e.preventDefault();

  const task = {
    id: Date.now(),
    title: document.getElementById("task-title").value,
    subject: document.getElementById("task-subject").value,
    dueDate: document.getElementById("task-due-date").value,
    priority: document.getElementById("task-priority").value,
    description: document.getElementById("task-description").value,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  studyData.tasks.push(task);
  saveData();
  this.reset();
  renderTasks();
  updateProgressStats();
});

function renderTasks() {
  const tasksList = document.getElementById("tasks-list");

  if (studyData.tasks.length === 0) {
    tasksList.innerHTML = `
                    <div class="empty-state">
                        <div style="font-size: 4rem; margin-bottom: 20px;">📝</div>
                        <h3>No tasks yet</h3>
                        <p>Create your first study task to get started!</p>
                    </div>
                `;
    return;
  }

  const sortedTasks = studyData.tasks.sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed - b.completed;
    }
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    }
    return new Date(a.dueDate) - new Date(b.dueDate);
  });

  tasksList.innerHTML = `
                <div class="task-grid">
                    ${sortedTasks
                      .map(
                        (task) => `
                        <div class="task-card ${
                          task.completed ? "completed" : ""
                        } ${task.priority}-priority">
                            <div class="task-header">
                                <div>
                                    <div class="task-title">${task.title}</div>
                                    <div class="task-subject">${
                                      task.subject
                                    }</div>
                                </div>
                                <span class="priority-badge priority-${
                                  task.priority
                                }">${task.priority}</span>
                            </div>
                            
                            ${
                              task.description
                                ? `<div class="task-description">${task.description}</div>`
                                : ""
                            }
                            
                            <div class="task-meta">
                                <span>📅 ${new Date(
                                  task.dueDate
                                ).toLocaleString()}</span>
                                <span>${
                                  task.completed ? "✅ Completed" : "⏳ Pending"
                                }</span>
                            </div>
                            
                            <div class="task-actions">
                                ${
                                  !task.completed
                                    ? `<button class="btn btn-sm" onclick="toggleTask(${task.id})">Mark Complete</button>`
                                    : `<button class="btn btn-sm" onclick="toggleTask(${task.id})">Mark Incomplete</button>`
                                }
                                <button class="btn btn-danger btn-sm" onclick="deleteTask(${
                                  task.id
                                })">Delete</button>
                            </div>
                        </div>
                    `
                      )
                      .join("")}
                </div>
            `;
}

function toggleTask(id) {
  const task = studyData.tasks.find((t) => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveData();
    renderTasks();
    updateProgressStats();
  }
}

function deleteTask(id) {
  studyData.tasks = studyData.tasks.filter((t) => t.id !== id);
  saveData();
  renderTasks();
  updateProgressStats();
}

document
  .getElementById("schedule-form")
  .addEventListener("submit", function (e) {
    e.preventDefault();

    const session = {
      id: Date.now(),
      subject: document.getElementById("session-subject").value,
      date: document.getElementById("session-date").value,
      startTime: document.getElementById("session-start").value,
      endTime: document.getElementById("session-end").value,
      notes: document.getElementById("session-notes").value,
      createdAt: new Date().toISOString(),
    };

    studyData.schedule.push(session);
    saveData();
    this.reset();
    renderSchedule();
  });

function renderSchedule() {
  const timeline = document.getElementById("schedule-timeline");

  if (studyData.schedule.length === 0) {
    timeline.innerHTML = `
                    <div class="empty-state">
                        <div style="font-size: 4rem; margin-bottom: 20px;">📅</div>
                        <h3>No study sessions scheduled</h3>
                        <p>Plan your study sessions to maximize productivity!</p>
                    </div>
                `;
    return;
  }

  const sortedSchedule = studyData.schedule.sort((a, b) => {
    const dateA = new Date(`${a.date} ${a.startTime}`);
    const dateB = new Date(`${b.date} ${b.startTime}`);
    return dateA - dateB;
  });

  timeline.innerHTML = sortedSchedule
    .map((session) => {
      const sessionDate = new Date(`${session.date} ${session.startTime}`);
      const isToday = sessionDate.toDateString() === new Date().toDateString();
      const isPast = sessionDate < new Date();

      return `<div class="timeline-item ${isToday ? "today" : ""} ${
        isPast ? "past" : ""
      }">
                        <div class="timeline-date">${sessionDate.toLocaleDateString()} - ${
        session.startTime
      } to ${session.endTime}</div>
                        <h3 style="color: #2c3e50; margin-bottom: 10px;">${
                          session.subject
                        }</h3>
                        ${
                          session.notes
                            ? `<p style="color: #6c757d; margin-bottom: 15px;">${session.notes}</p>`
                            : ""
                        }
                        <button class="btn btn-danger btn-sm" onclick="deleteSession(${
                          session.id
                        })">Remove Session</button>
                    </div>
                `;
    })
    .join("");
}

function deleteSession(id) {
  studyData.schedule = studyData.schedule.filter((s) => s.id !== id);
  saveData();
  renderSchedule();
}

function updateProgressStats() {
  const totalTasks = studyData.tasks.length;
  const completedTasks = studyData.tasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  document.getElementById("total-tasks").textContent = totalTasks;
  document.getElementById("completed-tasks").textContent = completedTasks;
  document.getElementById("pending-tasks").textContent = pendingTasks;
  document.getElementById("completion-rate").textContent = completionRate + "%";
  document.getElementById("overall-progress").style.width = completionRate + "%";
}

document.addEventListener("DOMContentLoaded", function () {
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  document.getElementById("task-due-date").value = tomorrow
    .toISOString()
    .slice(0, 16);
  document.getElementById("session-date").value = now
    .toISOString()
    .slice(0, 10);

  renderTasks();
  renderSchedule();
  updateProgressStats();
});
