// GET ELEMENTS FROM HTML 
var modal = document.getElementById("main");  
var addButton = document.getElementById("add_btn"); 
var taskContainer = document.getElementById("task_container"); 
var searchInput = document.getElementById("input_box"); 
var searchButton = document.getElementById("search_btn"); 

// TASK STORAGE 
var tasks = JSON.parse(localStorage.getItem("tasks")); // Load tasks from browser
if (!tasks) {
  tasks = [];
}

//  SHOW TASKS WHEN PAGE LOADS 
window.addEventListener("DOMContentLoaded", function() {
  for (var i = 0; i < tasks.length; i++) {
    renderTask(tasks[i]);
  }
});

//  OPEN ADD TASK MODAL
addButton.addEventListener("click", function() {
  showAddTaskModal();
});

//  CLOSE MODAL WHEN CLICKING OUTSIDE 
modal.addEventListener("click", function(event) {
  if (event.target === modal) {
    closeModal();
  }
});

//  CREATE TASK 
async function createTaskAPI(title, description) {
  try {
    var response = await fetch("https://api.freeapi.app/api/v1/todos/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title, description: description })
    });
    var data = await response.json();
    return data;
  } catch (error) {
    console.log("Error creating task:", error);
    alert("Could not create task!");
  }
}

// DELETE TASK 
async function deleteTaskAPI(taskId) {
  try {
    await fetch("https://api.freeapi.app/api/v1/todos/" + taskId, { method: "DELETE" });
    console.log("Task deleted: " + taskId);
  } catch (error) {
    console.log("Error deleting task:", error);
  }
}

// RENDER SINGLE TASK 
function renderTask(task) {
  var taskDiv = document.createElement("div");
  taskDiv.className = "task_item";
  taskDiv.setAttribute("data-id", task.id);

  if (task.status === "Completed") {
    taskDiv.classList.add("completed");
  }

  taskDiv.innerHTML = `
    <span class="close_btn">&times;</span>
    <span>Task: ${task.title}</span>
  `;

  // Delete button
  var closeBtn = taskDiv.querySelector(".close_btn");
  closeBtn.addEventListener("click", function(event) {
    event.stopPropagation(); // Prevent opening modal
    taskDiv.remove();
    deleteTaskFromStorage(task.id);
    deleteTaskAPI(task.id);
  });

  // Open task details modal
  taskDiv.addEventListener("click", function() {
    showTaskDetailsModal(task);
  });

  taskContainer.appendChild(taskDiv);
}

// REMOVE TASK FROM LOCAL STORAGE
function deleteTaskFromStorage(taskId) {
  var newTasks = [];
  for (var i = 0; i < tasks.length; i++) {
    if (tasks[i].id !== taskId) {
      newTasks.push(tasks[i]);
    }
  }
  tasks = newTasks;
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

//  SHOW ADD TASK MODAL 
function showAddTaskModal() {
  modal.style.display = "block";

  modal.innerHTML = `
    <div id="task_detail_window">
      <span class="close_detail">&times;</span>
      <h3>Add New Task</h3>
      <div class="task_info">
        <input type="text" id="taskTitle" placeholder="Task Title">
        <textarea id="taskDetail" placeholder="Task Details"></textarea>
      </div>
      <button id="save_btn">Save Task</button>
    </div>
  `;

  // Close button
  var closeDetail = modal.querySelector(".close_detail");
  closeDetail.addEventListener("click", closeModal);

  // Save button
  var saveButton = modal.querySelector("#save_btn");
  saveButton.addEventListener("click", async function() {
    var title = modal.querySelector("#taskTitle").value.trim();
    var description = modal.querySelector("#taskDetail").value.trim();

    if (title === "" || description === "") {
      alert("Please fill in all fields!");
      return;
    }

    var apiResponse = await createTaskAPI(title, description);
    if (!apiResponse || !apiResponse.data) {
      alert("Task not created!");
      return;
    }

    var newTask = {
      id: apiResponse.data._id || Date.now(),
      title: apiResponse.data.title,
      description: apiResponse.data.description,
      status: "In Progress"
    };

    tasks.push(newTask);
    localStorage.setItem("tasks", JSON.stringify(tasks));
    renderTask(newTask);
    closeModal();
  });
}

// SHOW TASK DETAILS MODAL 
function showTaskDetailsModal(task) {
  modal.style.display = "block";

  modal.innerHTML = `
    <div id="task_detail_window">
      <span class="close_detail">&times;</span>
      <h3>Task Details</h3>
      <div class="task_info">
        <p><strong>ID:</strong> ${task.id}</p>
        <p><strong>Title:</strong> ${task.title}</p>
        <p><strong>Description:</strong> ${task.description}</p>
      </div>
      <div class="status_section">
        <label>
          <input type="radio" name="status" value="Completed" ${task.status === "Completed" ? "checked" : ""}> Completed
        </label>
        <label>
          <input type="radio" name="status" value="In Progress" ${task.status === "In Progress" ? "checked" : ""}> In Progress
        </label>
      </div>
    </div>
  `;

  // Close button
  var closeDetail = modal.querySelector(".close_detail");
  closeDetail.addEventListener("click", closeModal);

  // Change status
  var radios = modal.querySelectorAll('input[name="status"]');
  for (var i = 0; i < radios.length; i++) {
    radios[i].addEventListener("change", function(event) {
      task.status = event.target.value;
      localStorage.setItem("tasks", JSON.stringify(tasks));

      // Update the card
      var taskCards = document.querySelectorAll(".task_item");
      for (var j = 0; j < taskCards.length; j++) {
        if (taskCards[j].getAttribute("data-id") == task.id) {
          if (task.status === "Completed") {
            taskCards[j].classList.add("completed");
          } else {
            taskCards[j].classList.remove("completed");
          }
        }
      }
    });
  }
}

// CLOSE MODAL 
function closeModal() {
  modal.style.display = "none";
  modal.innerHTML = "";
}

//SEARCH FUNCTION 
function searchTasks() {
  var query = searchInput.value.toLowerCase();
  var taskCards = document.querySelectorAll(".task_item");

  for (var i = 0; i < taskCards.length; i++) {
    var title = taskCards[i].querySelector("span:nth-child(2)").textContent.toLowerCase();
    if (title.indexOf(query) !== -1) {
      taskCards[i].style.display = "flex";
    } else {
      taskCards[i].style.display = "none";
    }
  }
}

// Search on button click
searchButton.addEventListener("click", searchTasks);

// Search while typing
searchInput.addEventListener("keyup", searchTasks);
