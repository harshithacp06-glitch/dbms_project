const API = 'http://localhost:3000';
let editTaskId = null;
let currentTasks = [];

const taskModal = document.getElementById('taskModal');
const taskForm = document.getElementById('taskForm');
const titleField = document.getElementById('title');
const descriptionField = document.getElementById('description');
const dueDateField = document.getElementById('dueDate');
const statusField = document.getElementById('status');
const taskIdField = document.getElementById('taskId');
const cancelEditButton = document.getElementById('cancelEdit');
const modalTitle = document.getElementById('modalTitle');
const openFormButton = document.getElementById('openFormButton');
const closeModalButton = document.getElementById('closeModalButton');
const tasksContainer = document.getElementById('tasksContainer');
const messageBanner = document.getElementById('messageBanner');
const searchInput = document.getElementById('searchInput');
const summaryTotal = document.getElementById('summaryTotal');
const summaryPending = document.getElementById('summaryPending');
const summaryCompleted = document.getElementById('summaryCompleted');
const summaryProgress = document.getElementById('summaryProgress');
const summaryUpcoming = document.getElementById('summaryUpcoming');

// Summary item elements (clickable)
const summaryTotalItem = document.getElementById('summaryTotalItem');
const summaryPendingItem = document.getElementById('summaryPendingItem');
const summaryProgressItem = document.getElementById('summaryProgressItem');
const summaryCompletedItem = document.getElementById('summaryCompletedItem');
const summaryUpcomingItem = document.getElementById('summaryUpcomingItem');

// Summary modal elements
const summaryModal = document.getElementById('summaryModal');
const summaryListContainer = document.getElementById('summaryListContainer');
const closeSummaryModalButton = document.getElementById('closeSummaryModal');

function showMessage(text, type = 'success') {
  if (!messageBanner) return;
  messageBanner.textContent = text;
  messageBanner.className = `toast ${type}`;
  setTimeout(() => {
    messageBanner.className = 'toast hidden';
  }, 2200);
}

function openModal(title) {
  if (!taskModal) return;
  modalTitle.textContent = title;
  taskModal.classList.remove('hidden');
  titleField.focus();
}

function closeModal() {
  if (!taskModal) return;
  taskModal.classList.add('hidden');
  resetForm();
}

function formatDate(value) {
  if (!value) return 'No due date';
  const date = new Date(value);
  return isNaN(date.getTime()) ? 'Invalid date' : date.toLocaleDateString();
}

function getStatusClass(status) {
  if (status === 'Completed') return 'status-completed';
  if (status === 'In Progress') return 'status-progress';
  return 'status-pending';
}

function resetForm() {
  editTaskId = null;
  taskIdField.value = '';
  titleField.value = '';
  descriptionField.value = '';
  dueDateField.value = '';
  statusField.value = 'Pending';
  modalTitle.textContent = 'Add a new task';
  cancelEditButton.style.display = 'none';
}

function renderSidebar(tasks) {
  const now = new Date();
  const nextWeek = new Date(now);
  nextWeek.setDate(now.getDate() + 7);

  const total = tasks.length;
  const pending = tasks.filter(task => task.status === 'Pending').length;
  const completed = tasks.filter(task => task.status === 'Completed').length;
  const progress = tasks.filter(task => task.status === 'In Progress').length;
  const upcoming = tasks.filter(task => {
    if (!task.dueDate) return false;
    const due = new Date(task.dueDate);
    return due >= now && due <= nextWeek;
  }).length;

  if (summaryTotal) summaryTotal.textContent = total;
  if (summaryPending) summaryPending.textContent = pending;
  if (summaryCompleted) summaryCompleted.textContent = completed;
  if (summaryProgress) summaryProgress.textContent = progress;
  if (summaryUpcoming) summaryUpcoming.textContent = upcoming;
}

function openSummaryModal(type, title) {
  if (!summaryModal) return;
  if (summaryModal.querySelector('#summaryModalTitle')) {
    summaryModal.querySelector('#summaryModalTitle').textContent = title;
  }
  renderSummaryList(type);
  summaryModal.classList.remove('hidden');
}

function closeSummaryModal() {
  if (!summaryModal) return;
  summaryModal.classList.add('hidden');
  if (summaryListContainer) summaryListContainer.innerHTML = '';
}

function renderSummaryList(type) {
  if (!summaryListContainer) return;

  const now = new Date();
  const nextWeek = new Date(now);
  nextWeek.setDate(now.getDate() + 7);

  let filtered = [];
  switch (type) {
    case 'total':
      filtered = currentTasks.slice();
      break;
    case 'pending':
      filtered = currentTasks.filter(t => t.status === 'Pending');
      break;
    case 'progress':
      filtered = currentTasks.filter(t => t.status === 'In Progress');
      break;
    case 'completed':
      filtered = currentTasks.filter(t => t.status === 'Completed');
      break;
    case 'upcoming':
      filtered = currentTasks.filter(t => {
        if (!t.dueDate) return false;
        const due = new Date(t.dueDate);
        return due >= now && due <= nextWeek;
      });
      break;
    default:
      filtered = currentTasks.slice();
  }

  if (!filtered.length) {
    summaryListContainer.innerHTML = '<div class="empty-state">No tasks match this category.</div>';
    return;
  }

  summaryListContainer.innerHTML = filtered.map(t => `
    <div class="summary-list-item">
      <div class="summary-left">
        <strong>${t.title}</strong>
        <div class="task-meta">${t.status} • Due: ${formatDate(t.dueDate)}</div>
      </div>
      <div class="summary-actions">
        <button class="btn secondary edit-sm" data-id="${t.id}">Edit</button>
        <button class="btn danger delete-sm" data-id="${t.id}">Delete</button>
      </div>
    </div>
  `).join('');

  // Wire small edit/delete buttons
  summaryListContainer.querySelectorAll('.edit-sm').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = Number(e.currentTarget.dataset.id);
      const task = currentTasks.find(x => x.id === id);
      if (task) {
        populateForm(task);
        closeSummaryModal();
      }
    });
  });

  summaryListContainer.querySelectorAll('.delete-sm').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const id = Number(e.currentTarget.dataset.id);
      await deleteTask(id);
      // refresh list after deletion
      renderSummaryList(type);
    });
  });
}

function renderTasks(tasks) {
  tasksContainer.innerHTML = '';

  if (!tasks.length) {
    tasksContainer.innerHTML = '<div class="empty-state">No tasks found. Add a task or change your search.</div>';
    return;
  }

  tasks.forEach(task => {
    const card = document.createElement('article');
    card.className = 'task-card';

    const statusClass = getStatusClass(task.status);
    const dueDate = formatDate(task.dueDate);

    card.innerHTML = `
      <h3>${task.title}</h3>
      <p>${task.description || 'No description provided.'}</p>
      <div class="meta-row">
        <span class="status-pill ${statusClass}"><span class="status-dot"></span>${task.status}</span>
        <span>Due: ${dueDate}</span>
      </div>
      <div class="task-actions">
        <button class="edit" type="button">Edit</button>
        <button class="delete" type="button">Delete</button>
      </div>
    `;

    const editButton = card.querySelector('.edit');
    const deleteButton = card.querySelector('.delete');

    if (editButton) {
      editButton.addEventListener('click', () => populateForm(task));
    }
    if (deleteButton) {
      deleteButton.addEventListener('click', () => deleteTask(task.id));
    }

    tasksContainer.appendChild(card);
  });
}

function filterTasks() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = currentTasks.filter(task => {
    const titleText = task.title.toLowerCase();
    const descriptionText = (task.description || '').toLowerCase();
    const statusText = (task.status || '').toLowerCase();
    return titleText.includes(query) || descriptionText.includes(query) || statusText.includes(query);
  });

  renderTasks(filtered);
}

async function fetchTasks() {
  try {
    const response = await fetch(`${API}/tasks`);
    if (!response.ok) {
      throw new Error('Failed to load tasks');
    }
    const tasks = await response.json();
    currentTasks = tasks;
    renderTasks(tasks);
    renderSidebar(tasks);
  } catch (error) {
    console.error('Could not fetch tasks:', error);
    tasksContainer.innerHTML = '<div class="empty-state">Unable to load tasks. Check the backend server.</div>';
    showMessage('Unable to load tasks. Check the backend server.', 'error');
  }
}

async function createTask(task) {
  try {
    await fetch(`${API}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    });
    closeModal();
    await fetchTasks();
    showMessage('Task added successfully.', 'success');
  } catch (error) {
    console.error('Could not create task:', error);
    showMessage('Could not add task.', 'error');
  }
}

async function updateTask(id, task) {
  try {
    const response = await fetch(`${API}/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    });
    if (!response.ok) {
      throw new Error('Could not update task');
    }
    closeModal();
    await fetchTasks();
    showMessage('Task updated successfully.', 'success');
  } catch (error) {
    console.error('Could not update task:', error);
    showMessage('Could not update task.', 'error');
  }
}

async function deleteTask(id) {
  const confirmed = window.confirm('Delete this task permanently?');
  if (!confirmed) return;

  try {
    await fetch(`${API}/tasks/${id}`, {
      method: 'DELETE',
    });
    await fetchTasks();
    showMessage('Task removed successfully.', 'success');
  } catch (error) {
    console.error('Could not delete task:', error);
    showMessage('Could not delete task.', 'error');
  }
}

function populateForm(task) {
  editTaskId = task.id;
  taskIdField.value = task.id;
  titleField.value = task.title;
  descriptionField.value = task.description || '';
  dueDateField.value = task.dueDate ? task.dueDate.split('T')[0] : '';
  statusField.value = task.status || 'Pending';
  modalTitle.textContent = 'Edit task';
  cancelEditButton.style.display = 'inline-flex';
  openModal('Edit task');
}

taskForm.addEventListener('submit', event => {
  event.preventDefault();

  const task = {
    title: titleField.value.trim(),
    description: descriptionField.value.trim(),
    dueDate: dueDateField.value || null,
    status: statusField.value,
  };

  if (!task.title) {
    alert('Task title is required.');
    return;
  }

  if (editTaskId) {
    updateTask(editTaskId, task);
  } else {
    createTask(task);
  }
});

openFormButton.addEventListener('click', () => {
  resetForm();
  openModal('Add a new task');
});

closeModalButton.addEventListener('click', closeModal);
cancelEditButton.addEventListener('click', closeModal);
searchInput.addEventListener('input', filterTasks);
window.addEventListener('click', event => {
  if (event.target === taskModal) {
    closeModal();
  }
  if (event.target === summaryModal) {
    closeSummaryModal();
  }
});

// Summary item clicks
if (summaryTotalItem) summaryTotalItem.addEventListener('click', () => openSummaryModal('total', 'All tasks'));
if (summaryPendingItem) summaryPendingItem.addEventListener('click', () => openSummaryModal('pending', 'Pending tasks'));
if (summaryProgressItem) summaryProgressItem.addEventListener('click', () => openSummaryModal('progress', 'In progress'));
if (summaryCompletedItem) summaryCompletedItem.addEventListener('click', () => openSummaryModal('completed', 'Completed tasks'));
if (summaryUpcomingItem) summaryUpcomingItem.addEventListener('click', () => openSummaryModal('upcoming', 'Due soon'));

if (closeSummaryModalButton) closeSummaryModalButton.addEventListener('click', closeSummaryModal);

resetForm();
fetchTasks();
