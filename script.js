let tasks = [];
let chart;

// Preview
function previewTask() {
  let name = document.getElementById("taskName").value;
  document.getElementById("preview").innerText = "Preview: " + name;
}

// Deadline text
function getDaysLeft(date) {
  let today = new Date();
  let taskDate = new Date(date);

  let diff = taskDate - today;
  let days = Math.ceil(diff / (1000 * 60 * 60 * 24));

  if (days > 0) return "Due in " + days + " days";
  if (days === 0) return "Due Today";
  return "Overdue";
}

// Add task
function addTask() {
  let type = document.getElementById("type").value;
  let date = document.getElementById("date").value;
  let name = document.getElementById("taskName").value;

  if (!date || !name) {
    alert("Fill all fields");
    return;
  }

  tasks.push({
    type,
    date,
    name,
    completed: false,
    completedAt: null
  });

  renderAll();
}

// Complete task
function completeTask(index) {
  tasks[index].completed = true;
  tasks[index].completedAt = new Date();
  renderAll();
}

// Render all
function renderAll() {
  renderUpcoming();
  renderCompleted();
  renderList();
  updateChart();
}

// Upcoming
function renderUpcoming() {
  let table = document.getElementById("upcomingTable");
  table.innerHTML = "";

  tasks.forEach((task, index) => {
    if (!task.completed) {
      let row = document.createElement("tr");

      row.innerHTML = `
        <td>
          <input type="checkbox"
          title="Tick the box if the task is completed"
          onchange="completeTask(${index})">
        </td>
        <td>${task.type}</td>
        <td>${task.date}</td>
        <td>${task.name}</td>
        <td>${getDaysLeft(task.date)}</td>
      `;

      table.appendChild(row);
    }
  });
}

// Completed
function renderCompleted() {
  let table = document.getElementById("completedTable");
  table.innerHTML = "";

  tasks.forEach(task => {
    if (task.completed) {
      let row = `
        <tr>
          <td>${task.type}</td>
          <td>${task.date}</td>
          <td>${task.name}</td>
          <td>${task.completedAt.toLocaleString()}</td>
        </tr>
      `;
      table.innerHTML += row;
    }
  });
}

// Side list
function renderList() {
  let list = document.getElementById("taskList");
  list.innerHTML = "";

  tasks.forEach(task => {
    if (!task.completed) {
      let li = document.createElement("li");
      li.innerText = `${task.name} (${getDaysLeft(task.date)})`;
      list.appendChild(li);
    }
  });
}

// 🔥 FIXED CHART FUNCTION
function updateChart() {
  let now = new Date();
  now.setHours(23,59,59,999);

  let weekAgo = new Date();
  weekAgo.setDate(now.getDate() - 7);
  weekAgo.setHours(0,0,0,0);

  let completed = 0;
  let missed = 0;

  tasks.forEach(task => {
    let taskDate = new Date(task.date);

    // Completed in last 7 days
    if (task.completed && task.completedAt >= weekAgo) {
      completed++;
    }

    // Missed tasks
    else if (!task.completed && taskDate < now && taskDate >= weekAgo) {
      missed++;
    }
  });

  console.log("Completed:", completed);
  console.log("Missed:", missed);

  let ctx = document.getElementById("weeklyChart").getContext("2d");

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: ["Completed", "Missed"],
      datasets: [{
        data: [completed, missed],
        backgroundColor: ["#4CAF50", "#FF5252"]
      }]
    }
  });
}