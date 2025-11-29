// --- TAB SWITCHING LOGIC ---
function switchTab(tabName) {
    // Hide all sections
    ['form', 'todo', 'calc', 'slider'].forEach(t => {
        document.getElementById(`tab-${t}`).classList.add('hidden');
        const btn = document.getElementById(`btn-${t}`);
        btn.classList.remove('active-tab', 'bg-blue-600', 'text-white');
        btn.classList.add('text-gray-600');
    });

    // Show selected section
    document.getElementById(`tab-${tabName}`).classList.remove('hidden');
    const activeBtn = document.getElementById(`btn-${tabName}`);
    activeBtn.classList.add('active-tab');
    activeBtn.classList.remove('text-gray-600');
}

// --- 1. FORM VALIDATION LOGIC ---
const form = document.getElementById('registerForm');

form.addEventListener('submit', function (e) {
    e.preventDefault();
    let isValid = true;

    // Reset errors
    document.querySelectorAll('[id^="error-"]').forEach(el => el.classList.add('hidden'));
    document.getElementById('success-msg').classList.add('hidden');

    // Email Regex
    const email = document.getElementById('email').value;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showError('email', 'Email không hợp lệ');
        isValid = false;
    }

    // Password length
    const password = document.getElementById('password').value;
    if (password.length < 6) {
        showError('password', 'Mật khẩu phải có ít nhất 6 ký tự');
        isValid = false;
    }

    // VN Phone Regex (simplified)
    const phone = document.getElementById('phone').value;
    const phoneRegex = /(84|0[3|5|7|8|9])+([0-9]{8})\b/;
    if (!phoneRegex.test(phone)) {
        showError('phone', 'Số điện thoại VN không hợp lệ (10 số)');
        isValid = false;
    }

    if (isValid) {
        document.getElementById('success-msg').classList.remove('hidden');
        // Simulate API call
        setTimeout(() => alert('Dữ liệu đã sẵn sàng để gửi đi!'), 100);
    }
});

function showError(field, message) {
    const el = document.getElementById(`error-${field}`);
    el.textContent = message;
    el.classList.remove('hidden');
}

// --- 2. TODO LIST LOGIC (LOCALSTORAGE) ---
let todos = JSON.parse(localStorage.getItem('myTodos')) || [];
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');

function renderTodos() {
    todoList.innerHTML = '';

    if (todos.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        todos.forEach((todo, index) => {
            const li = document.createElement('li');
            li.className = `flex justify-between items-center bg-gray-50 p-3 rounded-lg border ${todo.completed ? 'opacity-60' : ''}`;
            li.innerHTML = `
                        <div class="flex items-center gap-3 overflow-hidden">
                            <input type="checkbox" onchange="toggleTodo(${index})" ${todo.completed ? 'checked' : ''} class="w-5 h-5 text-indigo-600 rounded cursor-pointer">
                            <span class="${todo.completed ? 'line-through text-gray-400' : 'text-gray-800'} truncate cursor-pointer" onclick="editTodo(${index})">${todo.text}</span>
                        </div>
                        <button onclick="deleteTodo(${index})" class="text-red-500 hover:text-red-700 p-2 transition">
                            <i class="fas fa-trash"></i>
                        </button>
                    `;
            todoList.appendChild(li);
        });
    }
    saveTodos();
}

function saveTodos() {
    localStorage.setItem('myTodos', JSON.stringify(todos));
}

function addTodo() {
    const text = todoInput.value.trim();
    if (text) {
        todos.push({ text, completed: false });
        todoInput.value = '';
        renderTodos();
    }
}

// Allow Enter key to add todo
todoInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') addTodo();
});

function deleteTodo(index) {
    if (confirm('Bạn có chắc muốn xóa không?')) {
        todos.splice(index, 1);
        renderTodos();
    }
}

function toggleTodo(index) {
    todos[index].completed = !todos[index].completed;
    renderTodos();
}

function editTodo(index) {
    const newText = prompt("Sửa công việc:", todos[index].text);
    if (newText !== null && newText.trim() !== "") {
        todos[index].text = newText.trim();
        renderTodos();
    }
}

// Initial render for Todo
renderTodos();


// --- 3. CALCULATOR LOGIC ---
let calcDisplay = '0';
const displayEl = document.getElementById('calc-display');
const historyEl = document.getElementById('calc-history');

function updateDisplay() {
    displayEl.textContent = calcDisplay;
}

function appendNum(num) {
    if (calcDisplay === '0' && num !== '.') {
        calcDisplay = num;
    } else {
        // Prevent multiple decimals
        if (num === '.' && calcDisplay.includes('.') && !/[+\-*/]/.test(calcDisplay)) return;
        // Allow decimal after operator
        const lastChar = calcDisplay.slice(-1);
        if (num === '.' && (['+', '-', '*', '/'].includes(lastChar))) {
            calcDisplay += '0.';
        } else {
            calcDisplay += num;
        }
    }
    updateDisplay();
}

function appendOper(op) {
    const lastChar = calcDisplay.slice(-1);
    if (['+', '-', '*', '/'].includes(lastChar)) {
        // Replace operator if already exists
        calcDisplay = calcDisplay.slice(0, -1) + op;
    } else {
        calcDisplay += op;
    }
    updateDisplay();
}

function clearCalc() {
    calcDisplay = '0';
    historyEl.textContent = '';
    updateDisplay();
}

function deleteLast() {
    calcDisplay = calcDisplay.slice(0, -1);
    if (calcDisplay === '') calcDisplay = '0';
    updateDisplay();
}

function calculate() {
    try {
        // Warning: eval is dangerous in production, good for practice
        historyEl.textContent = calcDisplay + ' =';
        // Handle potential errors like division by zero or syntax
        const result = eval(calcDisplay);
        calcDisplay = String(parseFloat(result.toFixed(4))); // Limit decimals
        updateDisplay();
    } catch (e) {
        calcDisplay = 'Error';
        updateDisplay();
        setTimeout(() => { calcDisplay = '0'; updateDisplay(); }, 1500);
    }
}


// --- 4. IMAGE SLIDER LOGIC ---
let currentSlide = 0;
const track = document.getElementById('slider-track');
const totalSlides = 3;
let autoPlayInterval;
let isPlaying = true;

function updateSlider() {
    const translateX = -(currentSlide * 100);
    track.style.transform = `translateX(${translateX}%)`;

    // Update dots
    const dots = document.querySelectorAll('.dot-indicator');
    dots.forEach((dot, idx) => {
        if (idx === currentSlide) {
            dot.classList.add('bg-white');
            dot.classList.remove('bg-white/50');
        } else {
            dot.classList.remove('bg-white');
            dot.classList.add('bg-white/50');
        }
    });
}

function nextSlide() {
    currentSlide = (currentSlide + 1) % totalSlides;
    updateSlider();
}

function prevSlide() {
    currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
    updateSlider();
}

function goToSlide(index) {
    currentSlide = index;
    updateSlider();
    resetTimer(); // Reset auto-play timer on manual interaction
}

function startAutoPlay() {
    autoPlayInterval = setInterval(nextSlide, 3000); // 3 seconds
    document.getElementById('toggle-auto').innerHTML = '<i class="fas fa-pause mr-1"></i> Tạm dừng Auto-play';
    isPlaying = true;
}

function stopAutoPlay() {
    clearInterval(autoPlayInterval);
    document.getElementById('toggle-auto').innerHTML = '<i class="fas fa-play mr-1"></i> Chạy Auto-play';
    isPlaying = false;
}

function toggleAutoPlay() {
    if (isPlaying) stopAutoPlay();
    else startAutoPlay();
}

function resetTimer() {
    if (isPlaying) {
        stopAutoPlay();
        startAutoPlay();
    }
}

// Start slider initially
startAutoPlay();