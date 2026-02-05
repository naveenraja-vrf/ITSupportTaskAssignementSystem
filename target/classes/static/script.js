const API_BASE_URL = 'http://localhost:8080/api';

let users = [];
let tasks = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    setupEventListeners();
});

function setupEventListeners() {
    document.getElementById('userForm').addEventListener('submit', handleUserSubmit);
    document.getElementById('taskForm').addEventListener('submit', handleTaskSubmit);
}

// Tab Management
function showTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
    
    if (tabName === 'dashboard') {
        updateDashboard();
    }
}

// Modal Management
function showModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
    if (modalId === 'taskModal') {
        populateUserDropdown();
    }
}

function hideModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    document.getElementById(modalId.replace('Modal', 'Form')).reset();
}

// Data Loading
async function loadData() {
    await loadUsers();
    await loadTasks();
    renderUsers();
    renderTasks();
    updateDashboard();
}

async function loadUsers() {
    try {
        const response = await fetch(`${API_BASE_URL}/users`);
        if (response.ok) {
            users = await response.json();
        } else {
            users = JSON.parse(localStorage.getItem('users') || '[]');
        }
    } catch (error) {
        console.log('Loading users from localStorage');
        users = JSON.parse(localStorage.getItem('users') || '[]');
    }
}

async function loadTasks() {
    try {
        const response = await fetch(`${API_BASE_URL}/tasks`);
        if (response.ok) {
            tasks = await response.json();
        } else {
            tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        }
    } catch (error) {
        console.log('Loading tasks from localStorage');
        tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    }
}

// User Management
async function handleUserSubmit(e) {
    e.preventDefault();
    
    const userData = {
        name: document.getElementById('userName').value,
        email: document.getElementById('userEmail').value,
        role: document.getElementById('userRole').value
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });
        
        if (response.ok) {
            const newUser = await response.json();
            users.push(newUser);
        } else {
            const newUser = {
                id: Date.now(),
                ...userData
            };
            users.push(newUser);
        }
    } catch (error) {
        const newUser = {
            id: Date.now(),
            ...userData
        };
        users.push(newUser);
    }
    
    localStorage.setItem('users', JSON.stringify(users));
    renderUsers();
    hideModal('userModal');
    updateDashboard();
}

function renderUsers() {
    const grid = document.getElementById('usersGrid');
    const roleFilter = document.getElementById('roleFilter').value;
    
    const filteredUsers = roleFilter ? 
        users.filter(user => user.role === roleFilter) : users;
    
    grid.innerHTML = filteredUsers.map(user => `
        <div class="card">
            <div class="card-actions">
                <button class="btn btn-small btn-warning" onclick="editUser(${user.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-small btn-danger" onclick="deleteUser(${user.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <h3>${user.name}</h3>
            <p><i class="fas fa-envelope"></i> ${user.email}</p>
            <span class="badge ${user.role.toLowerCase()}">${user.role}</span>
        </div>
    `).join('');
}

function filterUsers() {
    renderUsers();
}

function deleteUser(userId) {
    if (confirm('Are you sure you want to delete this user?')) {
        users = users.filter(user => user.id !== userId);
        localStorage.setItem('users', JSON.stringify(users));
        renderUsers();
        updateDashboard();
    }
}

// Task Management
async function handleTaskSubmit(e) {
    e.preventDefault();
    
    const selectedUserId = document.getElementById('taskCreatedBy').value;
    const selectedUser = users.find(user => user.id == selectedUserId);
    
    const taskData = {
        title: document.getElementById('taskTitle').value,
        description: document.getElementById('taskDescription').value,
        priority: document.getElementById('taskPriority').value,
        status: document.getElementById('taskStatus').value,
        dueDate: document.getElementById('taskDueDate').value,
        createdBy: selectedUser
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(taskData)
        });
        
        if (response.ok) {
            const newTask = await response.json();
            tasks.push(newTask);
        } else {
            const newTask = {
                id: Date.now(),
                ...taskData
            };
            tasks.push(newTask);
        }
    } catch (error) {
        const newTask = {
            id: Date.now(),
            ...taskData
        };
        tasks.push(newTask);
    }
    
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
    hideModal('taskModal');
    updateDashboard();
}

function renderTasks() {
    const grid = document.getElementById('tasksGrid');
    const statusFilter = document.getElementById('statusFilter').value;
    const priorityFilter = document.getElementById('priorityFilter').value;
    
    let filteredTasks = tasks;
    if (statusFilter) {
        filteredTasks = filteredTasks.filter(task => task.status === statusFilter);
    }
    if (priorityFilter) {
        filteredTasks = filteredTasks.filter(task => task.priority === priorityFilter);
    }
    
    grid.innerHTML = filteredTasks.map(task => `
        <div class="card">
            <div class="card-actions">
                <button class="btn btn-small btn-warning" onclick="editTask(${task.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-small btn-danger" onclick="deleteTask(${task.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <h3>${task.title}</h3>
            <p><i class="fas fa-align-left"></i> ${task.description}</p>
            <p><i class="fas fa-calendar"></i> Due: ${formatDate(task.dueDate)}</p>
            <p><i class="fas fa-user"></i> Created by: ${task.createdBy ? task.createdBy.name : 'Unknown'}</p>
            <div style="margin-top: 10px;">
                <span class="badge ${task.priority.toLowerCase()}">${task.priority}</span>
                <span class="badge ${task.status.toLowerCase().replace('_', '')}">${formatStatus(task.status)}</span>
            </div>
        </div>
    `).join('');
}

function filterTasks() {
    renderTasks();
}

function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(task => task.id !== taskId);
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
        updateDashboard();
    }
}

// Utility Functions
function populateUserDropdown() {
    const select = document.getElementById('taskCreatedBy');
    select.innerHTML = '<option value="">Select User</option>' +
        users.map(user => `<option value="${user.id}">${user.name}</option>`).join('');
}

function formatDate(dateString) {
    if (!dateString) return 'No date';
    const date = new Date(dateString);
    return date.toLocaleDateString();
}

function formatStatus(status) {
    return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
}

function updateDashboard() {
    document.getElementById('totalUsers').textContent = users.length;
    document.getElementById('totalTasks').textContent = tasks.length;
    document.getElementById('pendingTasks').textContent = 
        tasks.filter(task => task.status !== 'COMPLETED').length;
    document.getElementById('completedTasks').textContent = 
        tasks.filter(task => task.status === 'COMPLETED').length;
}

// Edit Functions (placeholder for future implementation)
function editUser(userId) {
    alert('Edit user functionality - to be implemented');
}

function editTask(taskId) {
    alert('Edit task functionality - to be implemented');
}

// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
}