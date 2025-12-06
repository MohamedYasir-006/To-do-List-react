import React, { useState, useEffect } from 'react';
import './App.css';

function TodoApp() {
    const [tasks, setTasks] = useState(() => {
        const saved = localStorage.getItem('tasks');
        return saved ? JSON.parse(saved) : [];
    });
    const [taskInput, setTaskInput] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [priority, setPriority] = useState('medium');
    const [currentFilter, setCurrentFilter] = useState('all');
    const [editingTaskId, setEditingTaskId] = useState(null);
    const [editText, setEditText] = useState('');
    const [editPriority, setEditPriority] = useState('medium');
    const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true');
    const [streak, setStreak] = useState(() => parseInt(localStorage.getItem('streak') || '0'));
    const [lastCompletionDate, setLastCompletionDate] = useState(() => localStorage.getItem('lastCompletionDate'));

    // Save tasks to localStorage
    useEffect(() => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }, [tasks]);

    // Save dark mode preference
    useEffect(() => {
        localStorage.setItem('darkMode', darkMode);
        if (darkMode) {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
    }, [darkMode]);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyPress = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                document.getElementById('searchInput')?.focus();
            }
        };
        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, []);

    const addTask = () => {
        if (taskInput.trim() === '') {
            alert('Please enter a task!');
            return;
        }

        const newTask = {
            id: Date.now(),
            text: taskInput,
            completed: false,
            priority,
            pinned: false,
            createdDate: new Date().toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        };

        setTasks([newTask, ...tasks]);
        setTaskInput('');
        setPriority('medium');
    };

    const deleteTask = (id) => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            setTasks(tasks.filter(task => task.id !== id));
        }
    };

    const toggleTask = (id) => {
        setTasks(tasks.map(task => {
            if (task.id === id) {
                if (!task.completed) {
                    createConfetti();
                    updateStreakOnComplete();
                }
                return { ...task, completed: !task.completed };
            }
            return task;
        }));
    };

    const togglePin = (id) => {
        setTasks(tasks.map(task =>
            task.id === id ? { ...task, pinned: !task.pinned } : task
        ));
    };

    const openEditModal = (task) => {
        setEditingTaskId(task.id);
        setEditText(task.text);
        setEditPriority(task.priority || 'medium');
    };

    const saveEdit = () => {
        if (editText.trim() === '') {
            alert('Task cannot be empty!');
            return;
        }
        setTasks(tasks.map(task =>
            task.id === editingTaskId
                ? { ...task, text: editText, priority: editPriority }
                : task
        ));
        setEditingTaskId(null);
    };

    const updateStreakOnComplete = () => {
        const today = new Date().toDateString();
        if (lastCompletionDate !== today) {
            const newStreak = lastCompletionDate ? streak + 1 : 1;
            setStreak(newStreak);
            localStorage.setItem('streak', newStreak);
            localStorage.setItem('lastCompletionDate', today);
            setLastCompletionDate(today);
        }
    };

    const createConfetti = () => {
        const colors = ['#667eea', '#764ba2', '#4CAF50', '#FF9800', '#00BCD4'];
        for (let i = 0; i < 30; i++) {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.width = '10px';
            confetti.style.height = '10px';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.top = '-10px';
            confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.pointerEvents = 'none';
            confetti.style.zIndex = '9999';
            confetti.style.animation = `fall ${2 + Math.random() * 1}s linear forwards`;
            document.body.appendChild(confetti);
            setTimeout(() => confetti.remove(), 3000);
        }
    };

    const getFilteredTasks = () => {
        let filtered = tasks;

        // Search filter
        if (searchInput) {
            filtered = filtered.filter(task =>
                task.text.toLowerCase().includes(searchInput.toLowerCase())
            );
        }

        // Status filter
        if (currentFilter === 'completed') {
            filtered = filtered.filter(task => task.completed);
        } else if (currentFilter === 'pending') {
            filtered = filtered.filter(task => !task.completed);
        } else if (currentFilter === 'pinned') {
            filtered = filtered.filter(task => task.pinned);
        }

        // Sort: pinned first, then by priority
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        filtered.sort((a, b) => {
            if (a.pinned !== b.pinned) return b.pinned - a.pinned;
            return priorityOrder[a.priority || 'medium'] - priorityOrder[b.priority || 'medium'];
        });

        return filtered;
    };

    const filteredTasks = getFilteredTasks();
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    return (
        <div className="app">
            <button
                className="theme-toggle"
                onClick={() => setDarkMode(!darkMode)}
            >
                {darkMode ? '☀️' : '🌙'}
            </button>

            <div className="container">
                <div className="header">
                    <h1>✓ My Tasks</h1>
                    <p>Stay organized and productive</p>
                </div>

                <div className="content">
                    {streak > 0 && (
                        <div className="streak-badge">
                            <span>🔥</span>
                            <span>{streak}</span>
                            <span>Day Streak</span>
                        </div>
                    )}

                    <input
                        id="searchInput"
                        type="text"
                        placeholder="🔍 Search tasks..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        className="search-input"
                    />

                    <div className="input-section">
                        <input
                            type="text"
                            placeholder="Add a new task..."
                            value={taskInput}
                            onChange={(e) => setTaskInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && addTask()}
                            className="task-input"
                        />
                        <select
                            value={priority}
                            onChange={(e) => setPriority(e.target.value)}
                            className="priority-select"
                        >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                        </select>
                        <button onClick={addTask} className="btn-add">
                            Add
                        </button>
                    </div>

                    <div className="filter-section">
                        {['all', 'pending', 'completed', 'pinned'].map(filter => (
                            <button
                                key={filter}
                                onClick={() => setCurrentFilter(filter)}
                                className={`filter-btn ${currentFilter === filter ? 'active' : ''}`}
                            >
                                {filter === 'pinned' ? '📌 Pinned' : filter.charAt(0).toUpperCase() + filter.slice(1)}
                            </button>
                        ))}
                    </div>

                    {filteredTasks.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">📝</div>
                            <p>No tasks yet. Add one to get started!</p>
                        </div>
                    ) : (
                        <div className="task-list">
                            {filteredTasks.map(task => (
                                <div
                                    key={task.id}
                                    className={`task-item ${task.completed ? 'completed' : ''}`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={task.completed}
                                        onChange={() => toggleTask(task.id)}
                                        className="checkbox"
                                    />
                                    <span className={`priority-badge ${task.priority || 'medium'}`}>
                                        {(task.priority || 'medium').toUpperCase()}
                                    </span>
                                    <span className={`task-text ${task.completed ? 'completed' : ''}`}>
                                        {task.text}
                                    </span>
                                    <span className="task-date">{task.createdDate}</span>
                                    <div className="task-actions">
                                        <button
                                            onClick={() => togglePin(task.id)}
                                            className={`pin-btn ${task.pinned ? 'pinned' : ''}`}
                                            title="Pin task"
                                        >
                                            📌
                                        </button>
                                        <button
                                            onClick={() => openEditModal(task)}
                                            className="btn-edit"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => deleteTask(task.id)}
                                            className="btn-delete"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="stats">
                        <div className="stat">
                            <div className="stat-number">{total}</div>
                            <div className="stat-label">Total</div>
                        </div>
                        <div className="stat">
                            <div className="stat-number">{completed}</div>
                            <div className="stat-label">Completed</div>
                        </div>
                        <div className="stat">
                            <div className="stat-number">{pending}</div>
                            <div className="stat-label">Pending</div>
                        </div>
                    </div>

                    <div className="keyboard-hint">
                        💡 Tip: Press <strong>Enter</strong> to add task, <strong>Ctrl+K</strong> to search
                    </div>
                </div>
            </div>

            {editingTaskId !== null && (
                <div className="modal-overlay" onClick={() => setEditingTaskId(null)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>Edit Task</h2>
                        <input
                            type="text"
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && saveEdit()}
                            className="modal-input"
                            autoFocus
                        />
                        <select
                            value={editPriority}
                            onChange={(e) => setEditPriority(e.target.value)}
                            className="modal-select"
                        >
                            <option value="low">Low Priority</option>
                            <option value="medium">Medium Priority</option>
                            <option value="high">High Priority</option>
                        </select>
                        <div className="modal-buttons">
                            <button onClick={saveEdit} className="btn-save">
                                Save
                            </button>
                            <button onClick={() => setEditingTaskId(null)} className="btn-cancel">
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default TodoApp;
