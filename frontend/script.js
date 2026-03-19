const API = 'http://localhost:5000/api';
let tasks = [], currentFilter = 'all', editId = null;

document.addEventListener('DOMContentLoaded', () => {
  load();
  document.getElementById('taskForm').addEventListener('submit', add);
  document.querySelectorAll('.filter-btn').forEach(b => b.addEventListener('click', filter));
  document.querySelector('.close').addEventListener('click', closeModal);
  document.getElementById('cancelEdit').addEventListener('click', closeModal);
  document.getElementById('editForm').addEventListener('submit', save);
  window.addEventListener('click', e => e.target === document.getElementById('editModal') && closeModal());
});

async function load() {
  try {
    tasks = await fetch(`${API}/tasks`).then(r => r.json());
    show();
  } catch (e) {
    err('Connection failed');
  }
}

async function add(e) {
  e.preventDefault();
  const t = document.getElementById('taskTitle').value.trim();
  const d = document.getElementById('taskDescription').value.trim();
  if (!t) return err('Add a task');
  try {
    await fetch(`${API}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: t, description: d })
    });
    document.getElementById('taskForm').reset();
    load();
  } catch (e) {
    err('Failed');
  }
}

async function del(id) {
  if (!confirm('Delete?')) return;
  try {
    await fetch(`${API}/tasks/${id}`, { method: 'DELETE' });
    load();
  } catch (e) {
    alert('Error');
  }
}

async function toggle(id, s) {
  try {
    await fetch(`${API}/tasks/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: s === 'pending' ? 'done' : 'pending' })
    });
    load();
  } catch (e) {
    alert('Error');
  }
}

function editTask(id) {
  editId = id;
  const t = tasks.find(x => x.id === id);
  if (t) {
    document.getElementById('editTaskTitle').value = t.title;
    document.getElementById('editTaskDescription').value = t.description || '';
    document.getElementById('editTaskStatus').value = t.status;
    document.getElementById('editModal').classList.add('show');
  }
}

function closeModal() {
  document.getElementById('editModal').classList.remove('show');
  editId = null;
}

async function save(e) {
  e.preventDefault();
  if (!editId) return;
  const t = document.getElementById('editTaskTitle').value.trim();
  const d = document.getElementById('editTaskDescription').value.trim();
  const s = document.getElementById('editTaskStatus').value;
  if (!t) return alert('Add title');
  try {
    await fetch(`${API}/tasks/${editId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: t, description: d, status: s })
    });
    closeModal();
    load();
  } catch (e) {
    alert('Error');
  }
}

function filter(e) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  e.target.classList.add('active');
  currentFilter = e.target.dataset.filter;
  show();
}

function show() {
  const list = document.getElementById('tasksContainer');
  let filtered = currentFilter === 'all' ? tasks : tasks.filter(t => t.status === currentFilter);
  if (filtered.length === 0) {
    list.innerHTML = '<p class="empty">No tasks</p>';
    return;
  }
  list.innerHTML = filtered.map(t => `
    <div class="task-item ${t.status}">
      <div class="task-content">
        <h3 class="task-title">${esc(t.title)}</h3>
        ${t.description ? `<p class="task-desc">${esc(t.description)}</p>` : ''}
        <div class="task-meta">
          <span class="status ${t.status}" onclick="toggle(${t.id}, '${t.status}')">${t.status.charAt(0).toUpperCase() + t.status.slice(1)}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="btn btn-sm btn-info" onclick="editTask(${t.id})">Edit</button>
        <button class="btn btn-sm btn-danger" onclick="del(${t.id})">Delete</button>
      </div>
    </div>
  `).join('');
}

function err(msg) {
  const e = document.getElementById('errorMessage');
  e.textContent = msg;
  e.classList.add('show');
  setTimeout(() => { e.textContent = ''; e.classList.remove('show'); }, 3000);
}

function esc(t) {
  const d = document.createElement('div');
  d.textContent = t;
  return d.innerHTML;
}
