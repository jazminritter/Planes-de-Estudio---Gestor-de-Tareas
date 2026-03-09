// Cargar tareas del localStorage
function loadTasks() {
    const tasks = localStorage.getItem('tasks');
    return tasks ? JSON.parse(tasks) : [];
}

// Guardar tareas en localStorage
function saveTasks(tasks) {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Obtener todas las tareas
function getTasks() {
    return loadTasks();
}

// Agregar nueva tarea
function addTask(taskData) {
    const tasks = getTasks();
    const newTask = {
        id: Date.now(),
        ...taskData,
        createdAt: new Date().toISOString()
    };
    tasks.push(newTask);
    saveTasks(tasks);
    return newTask;
}

// Eliminar tarea
function deleteTask(id) {
    const tasks = getTasks();
    const filtered = tasks.filter(task => task.id !== id);
    saveTasks(filtered);
}

// Actualizar estado de tarea
function updateTaskStatus(id, newStatus) {
    const tasks = getTasks();
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.status = newStatus;
        saveTasks(tasks);
    }
}

// Renderizar tareas
function renderTasks(tasksToRender = null) {
    const tasksList = document.getElementById('tasksList');
    const tasks = tasksToRender || getTasks();
    const filterValue = document.getElementById('filterStatus').value;

    let filteredTasks = tasks;
    if (filterValue) {
        filteredTasks = tasks.filter(task => task.status === filterValue);
    }

    // Ordenar por fecha de entrega
    filteredTasks.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    tasksList.innerHTML = '';

    if (filteredTasks.length === 0) {
        tasksList.innerHTML = '<div class="empty-message">📭 No hay tareas. ¡Crea una nueva!</div>';
        return;
    }

    filteredTasks.forEach(task => {
        const taskCard = createTaskCard(task);
        tasksList.appendChild(taskCard);
    });
}

// Crear elemento de tarjeta de tarea
function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = `task-card ${task.status}`;

    const dueDate = new Date(task.dueDate);
    const formattedDate = dueDate.toLocaleDateString('es-ES', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });

    const description = task.description ? `<div class="task-description">${task.description}</div>` : '';

    const statusText = {
        'pendiente': 'Pendiente',
        'en-progreso': 'En Progreso',
        'completada': 'Completada'
    };

    const nextStatus = {
        'pendiente': 'en-progreso',
        'en-progreso': 'completada',
        'completada': 'pendiente'
    };

    card.innerHTML = `
        <div class="task-header">
            <div class="task-title ${task.status}">${task.taskName}</div>
            <span class="status-badge status-${task.status}">${statusText[task.status]}</span>
        </div>
        <div class="task-metadata">
            <div class="metadata-item">
                <span class="label">📖 Materia:</span>
                <span>${task.subject}</span>
            </div>
            <div class="metadata-item">
                <span class="label">📅 Fecha:</span>
                <span>${formattedDate}</span>
            </div>
            <div class="metadata-item">
                <span class="label">⚡ Prioridad:</span>
                <span class="priority-${task.priority}">${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}</span>
            </div>
        </div>
        ${description}
        <div class="task-actions">
            <button class="btn btn-status" onclick="updateTaskStatus(${task.id}, '${nextStatus[task.status]}'); renderTasks();">
                Cambiar a: ${statusText[nextStatus[task.status]]}
            </button>
            <button class="btn btn-delete" onclick="deleteTask(${task.id}); renderTasks();">🗑️ Eliminar</button>
        </div>
    `;

    return card;
}

// Event listeners
document.getElementById('taskForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const taskData = {
        taskName: document.getElementById('taskName').value,
        subject: document.getElementById('subject').value,
        dueDate: document.getElementById('dueDate').value,
        priority: document.getElementById('priority').value,
        status: document.getElementById('status').value,
        description: document.getElementById('description').value
    };

    addTask(taskData);

    // Limpiar formulario
    document.getElementById('taskForm').reset();

    // Renderizar tareas
    renderTasks();
});

document.getElementById('filterStatus').addEventListener('change', () => {
    renderTasks();
});

// Renderizar tareas al cargar la página
renderTasks();