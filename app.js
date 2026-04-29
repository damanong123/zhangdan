// 全局变量
let currentUser = null;
let currentRecords = [];
let currentBudget = null;

// DOM 元素
const authPage = document.getElementById('auth-page');
const mainPage = document.getElementById('main-page');
const loginTab = document.getElementById('login-tab');
const registerTab = document.getElementById('register-tab');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginError = document.getElementById('login-error');
const registerError = document.getElementById('register-error');
const registerSuccess = document.getElementById('register-success');
const logoutBtn = document.getElementById('logout-btn');
const navItems = document.querySelectorAll('.nav-item');
const sections = document.querySelectorAll('.section');
const recordForm = document.getElementById('record-form');
const recordsList = document.getElementById('records-list');
const recentRecordsList = document.getElementById('recent-records-list');
const monthlyRecordsList = document.getElementById('monthly-records-list');
const monthlyTotal = document.getElementById('monthly-total');
const monthlyBudget = document.getElementById('monthly-budget');
const remainingBudget = document.getElementById('remaining-budget');
const monthlySummaryTotal = document.getElementById('monthly-summary-total');
const categoryDetails = document.getElementById('category-details');
const budgetForm = document.getElementById('budget-form');
const budgetStatusList = document.getElementById('budget-status-list');
const editModal = document.getElementById('edit-modal');
const editForm = document.getElementById('edit-form');
const closeModal = document.querySelector('.close');

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    initApp();
    setupEventListeners();
    setTodayDate();
});

// 初始化应用
function initApp() {
    // 检查是否已登录
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showMainPage();
        loadUserData();
    }
    
    // 检查是否有警告主题
    if (localStorage.getItem('warningTheme') === 'true') {
        document.body.classList.add('warning-theme');
    }
}

// 设置事件监听器
function setupEventListeners() {
    // 登录/注册标签切换
    loginTab.addEventListener('click', () => {
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
        loginError.textContent = '';
        registerError.textContent = '';
        registerSuccess.textContent = '';
    });
    
    registerTab.addEventListener('click', () => {
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
        registerForm.classList.remove('hidden');
        loginForm.classList.add('hidden');
        loginError.textContent = '';
        registerError.textContent = '';
        registerSuccess.textContent = '';
    });
    
    // 登录表单提交
    loginForm.addEventListener('submit', handleLogin);
    
    // 注册表单提交
    registerForm.addEventListener('submit', handleRegister);
    
    // 退出登录
    logoutBtn.addEventListener('click', handleLogout);
    
    // 导航切换
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const page = item.dataset.page;
            switchSection(page);
        });
    });
    
    // 记账表单提交
    recordForm.addEventListener('submit', handleAddRecord);
    
    // 预算表单提交
    budgetForm.addEventListener('submit', handleSaveBudget);
    
    // 编辑表单提交
    editForm.addEventListener('submit', handleEditRecord);
    
    // 关闭模态框
    closeModal.addEventListener('click', () => {
        editModal.classList.add('hidden');
    });
    
    // 点击模态框外部关闭
    window.addEventListener('click', (e) => {
        if (e.target === editModal) {
            editModal.classList.add('hidden');
        }
    });
}

// 设置当前日期时间（只读）
function setTodayDate() {
    const now = new Date();
    // 格式化为 YYYY-MM-DDTHH:mm 格式，用于 datetime-local 输入
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    
    const datetimeLocal = `${year}-${month}-${day}T${hours}:${minutes}`;
    document.getElementById('record-date').value = datetimeLocal;
}

// 处理登录
function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    
    loginError.textContent = '';
    
    // 检查用户是否存在
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        showMainPage();
        loadUserData();
    } else {
        loginError.textContent = '用户名或密码错误';
    }
}

// 处理注册
function handleRegister(e) {
    e.preventDefault();
    
    const username = document.getElementById('register-username').value.trim();
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    
    registerError.textContent = '';
    registerSuccess.textContent = '';
    
    // 验证输入
    if (!username || !password || !confirmPassword) {
        registerError.textContent = '请填写所有字段';
        return;
    }
    
    if (password !== confirmPassword) {
        registerError.textContent = '两次输入的密码不一致';
        return;
    }
    
    if (password.length < 6) {
        registerError.textContent = '密码长度至少为6位';
        return;
    }
    
    // 检查用户名是否已存在
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find(u => u.username === username)) {
        registerError.textContent = '用户名已存在';
        return;
    }
    
    // 创建新用户
    const newUser = {
        id: Date.now(),
        username: username,
        password: password
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // 为新用户创建初始数据
    createInitialUserData(newUser.id);
    
    registerSuccess.textContent = '注册成功！请登录';
    
    // 切换到登录标签
    setTimeout(() => {
        loginTab.click();
    }, 1500);
}

// 为新用户创建初始数据
function createInitialUserData(userId) {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    
    // 示例记录（包含日期时间）
    const sampleRecords = [
        {
            id: Date.now() + 1,
            date: `${year}-${String(month + 1).padStart(2, '0')}-${String(today.getDate() - 1).padStart(2, '0')}T12:30`,
            amount: 35.5,
            category: '生活消费',
            description: '午餐'
        },
        {
            id: Date.now() + 2,
            date: `${year}-${String(month + 1).padStart(2, '0')}-${String(today.getDate() - 2).padStart(2, '0')}T19:00`,
            amount: 89.9,
            category: '娱乐消费',
            description: '电影票'
        },
        {
            id: Date.now() + 3,
            date: `${year}-${String(month + 1).padStart(2, '0')}-${String(today.getDate() - 3).padStart(2, '0')}T14:20`,
            amount: 120,
            category: '学习消费',
            description: '购买书籍'
        },
        {
            id: Date.now() + 4,
            date: `${year}-${String(month + 1).padStart(2, '0')}-${String(today.getDate() - 4).padStart(2, '0')}T18:45`,
            amount: 45.2,
            category: '生活消费',
            description: '晚餐'
        },
        {
            id: Date.now() + 5,
            date: `${year}-${String(month + 1).padStart(2, '0')}-${String(today.getDate() - 5).padStart(2, '0')}T20:15`,
            amount: 68,
            category: '娱乐消费',
            description: '游戏充值'
        }
    ];
    
    // 示例预算
    const sampleBudget = {
        total: 3000,
        categories: {
            '生活消费': 1500,
            '学习消费': 500,
            '娱乐消费': 1000
        }
    };
    
    localStorage.setItem(`records_${userId}`, JSON.stringify(sampleRecords));
    localStorage.setItem(`budget_${userId}`, JSON.stringify(sampleBudget));
}

// 处理退出登录
function handleLogout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    document.body.classList.remove('warning-theme');
    localStorage.removeItem('warningTheme');
    showAuthPage();
}

// 显示登录页面
function showAuthPage() {
    authPage.classList.add('active');
    mainPage.classList.remove('active');
    
    // 清空表单
    loginForm.reset();
    registerForm.reset();
    loginError.textContent = '';
    registerError.textContent = '';
    registerSuccess.textContent = '';
}

// 显示主页面
function showMainPage() {
    authPage.classList.remove('active');
    mainPage.classList.add('active');
}

// 加载用户数据
function loadUserData() {
    if (!currentUser) return;
    
    // 加载记录
    currentRecords = JSON.parse(localStorage.getItem(`records_${currentUser.id}`) || '[]');
    
    // 加载预算
    currentBudget = JSON.parse(localStorage.getItem(`budget_${currentUser.id}`) || 'null');
    
    // 更新界面
    updateDashboard();
    updateRecordsList();
    updateRecentRecords();
    updateMonthlySection();
    updateBudgetSection();
    checkBudgetWarning();
}

// 切换页面部分
function switchSection(page) {
    // 更新导航按钮状态
    navItems.forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === page) {
            item.classList.add('active');
        }
    });
    
    // 更新内容部分
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    document.getElementById(`${page}-section`).classList.add('active');
    
    // 如果是月度账单页面，重新绘制图表
    if (page === 'monthly') {
        updateMonthlySection();
    }
}

// 更新仪表盘
function updateDashboard() {
    const currentMonthRecords = getCurrentMonthRecords();
    
    // 计算本月总支出
    const total = currentMonthRecords.reduce((sum, record) => sum + record.amount, 0);
    monthlyTotal.textContent = `¥${total.toFixed(2)}`;
    
    // 计算预算和剩余预算
    if (currentBudget) {
        monthlyBudget.textContent = `¥${currentBudget.total.toFixed(2)}`;
        const remaining = currentBudget.total - total;
        remainingBudget.textContent = `¥${remaining.toFixed(2)}`;
    } else {
        monthlyBudget.textContent = '¥0.00';
        remainingBudget.textContent = '¥0.00';
    }
}

// 获取本月记录
function getCurrentMonthRecords() {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    
    return currentRecords.filter(record => {
        const recordDate = new Date(record.date);
        return recordDate.getFullYear() === year && recordDate.getMonth() === month;
    });
}

// 更新记录列表
function updateRecordsList() {
    // 按日期降序排列
    const sortedRecords = [...currentRecords].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    recordsList.innerHTML = '';
    
    if (sortedRecords.length === 0) {
        recordsList.innerHTML = '<p style="text-align: center; color: var(--text-light);">暂无记录</p>';
        return;
    }
    
    sortedRecords.forEach(record => {
        const recordElement = createRecordElement(record);
        recordsList.appendChild(recordElement);
    });
}

// 更新最近记录
function updateRecentRecords() {
    const sortedRecords = [...currentRecords].sort((a, b) => new Date(b.date) - new Date(a.date));
    const recentRecords = sortedRecords.slice(0, 5);
    
    recentRecordsList.innerHTML = '';
    
    if (recentRecords.length === 0) {
        recentRecordsList.innerHTML = '<p style="text-align: center; color: var(--text-light);">暂无记录</p>';
        return;
    }
    
    recentRecords.forEach(record => {
        const recordElement = createRecordElement(record, false);
        recentRecordsList.appendChild(recordElement);
    });
}

// 格式化日期时间为友好显示格式
function formatDateTime(datetimeStr) {
    // 处理两种格式：YYYY-MM-DD 或 YYYY-MM-DDTHH:mm
    if (datetimeStr.includes('T')) {
        // 包含时间的格式
        const [datePart, timePart] = datetimeStr.split('T');
        return `${datePart} ${timePart}`;
    } else {
        // 只有日期的格式（兼容旧数据）
        return `${datetimeStr} 00:00`;
    }
}

// 创建记录元素
function createRecordElement(record, showEdit = true) {
    const div = document.createElement('div');
    div.className = 'record-item';
    
    const formattedDate = formatDateTime(record.date);
    
    let html = `
        <div class="record-info">
            <div class="record-category">${record.category}</div>
            <div class="record-date">${formattedDate} ${record.description ? ` - ${record.description}` : ''}</div>
        </div>
        <div class="record-amount">-¥${record.amount.toFixed(2)}</div>
    `;
    
    if (showEdit) {
        html += `
            <div class="record-actions">
                <button class="edit-btn" data-id="${record.id}">修改</button>
            </div>
        `;
    }
    
    div.innerHTML = html;
    
    if (showEdit) {
        const editBtn = div.querySelector('.edit-btn');
        editBtn.addEventListener('click', () => {
            openEditModal(record);
        });
    }
    
    return div;
}

// 处理添加记录
function handleAddRecord(e) {
    e.preventDefault();
    
    const date = document.getElementById('record-date').value;
    const amount = parseFloat(document.getElementById('record-amount').value);
    const category = document.getElementById('record-category').value;
    const description = document.getElementById('record-description').value.trim();
    
    if (!date || !amount || !category) {
        alert('请填写所有必填字段');
        return;
    }
    
    const newRecord = {
        id: Date.now(),
        date: date,
        amount: amount,
        category: category,
        description: description
    };
    
    currentRecords.push(newRecord);
    saveRecords();
    
    // 重置表单
    recordForm.reset();
    setTodayDate();
    
    // 更新界面
    updateDashboard();
    updateRecordsList();
    updateRecentRecords();
    updateMonthlySection();
    checkBudgetWarning();
    
    alert('记录添加成功！');
}

// 保存记录到本地存储
function saveRecords() {
    if (currentUser) {
        localStorage.setItem(`records_${currentUser.id}`, JSON.stringify(currentRecords));
    }
}

// 转换日期时间为 datetime-local 格式
function convertToDateTimeLocal(datetimeStr) {
    if (datetimeStr.includes('T')) {
        // 已经是 datetime-local 格式
        return datetimeStr;
    } else {
        // 只有日期的格式（兼容旧数据），添加默认时间 00:00
        return `${datetimeStr}T00:00`;
    }
}

// 打开编辑模态框
function openEditModal(record) {
    document.getElementById('edit-id').value = record.id;
    document.getElementById('edit-date').value = convertToDateTimeLocal(record.date);
    document.getElementById('edit-amount').value = record.amount;
    document.getElementById('edit-category').value = record.category;
    document.getElementById('edit-description').value = record.description || '';
    
    editModal.classList.remove('hidden');
}

// 处理编辑记录
function handleEditRecord(e) {
    e.preventDefault();
    
    const id = parseInt(document.getElementById('edit-id').value);
    const date = document.getElementById('edit-date').value;
    const amount = parseFloat(document.getElementById('edit-amount').value);
    const category = document.getElementById('edit-category').value;
    const description = document.getElementById('edit-description').value.trim();
    
    const recordIndex = currentRecords.findIndex(r => r.id === id);
    
    if (recordIndex !== -1) {
        currentRecords[recordIndex] = {
            ...currentRecords[recordIndex],
            date: date,
            amount: amount,
            category: category,
            description: description
        };
        
        saveRecords();
        
        // 更新界面
        updateDashboard();
        updateRecordsList();
        updateRecentRecords();
        updateMonthlySection();
        checkBudgetWarning();
        
        // 关闭模态框
        editModal.classList.add('hidden');
        
        alert('记录修改成功！');
    }
}

// 更新月度账单部分
function updateMonthlySection() {
    const currentMonthRecords = getCurrentMonthRecords();
    
    // 计算总支出
    const total = currentMonthRecords.reduce((sum, record) => sum + record.amount, 0);
    monthlySummaryTotal.textContent = `¥${total.toFixed(2)}`;
    
    // 计算分类支出
    const categoryTotals = {
        '生活消费': 0,
        '学习消费': 0,
        '娱乐消费': 0
    };
    
    currentMonthRecords.forEach(record => {
        if (categoryTotals.hasOwnProperty(record.category)) {
            categoryTotals[record.category] += record.amount;
        }
    });
    
    // 绘制饼状图
    drawCategoryChart(categoryTotals, total);
    
    // 更新分类详情
    updateCategoryDetails(categoryTotals, total);
    
    // 更新本月记录列表
    updateMonthlyRecordsList(currentMonthRecords);
}

// 绘制分类饼状图
function drawCategoryChart(categoryTotals, total) {
    const canvas = document.getElementById('category-chart');
    const ctx = canvas.getContext('2d');
    
    // 设置canvas尺寸
    canvas.width = 400;
    canvas.height = 400;
    
    // 清除画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (total === 0) {
        // 如果没有数据，显示提示
        ctx.fillStyle = '#666';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('暂无数据', canvas.width / 2, canvas.height / 2);
        return;
    }
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 150;
    
    const colors = {
        '生活消费': '#FF6384',
        '学习消费': '#36A2EB',
        '娱乐消费': '#FFCE56'
    };
    
    let startAngle = -Math.PI / 2;
    
    // 绘制饼图
    Object.keys(categoryTotals).forEach(category => {
        const amount = categoryTotals[category];
        if (amount > 0) {
            const sliceAngle = (amount / total) * 2 * Math.PI;
            const endAngle = startAngle + sliceAngle;
            
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, startAngle, endAngle);
            ctx.closePath();
            ctx.fillStyle = colors[category];
            ctx.fill();
            
            // 绘制标签
            const labelAngle = startAngle + sliceAngle / 2;
            const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
            const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);
            
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 14px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            
            const percentage = ((amount / total) * 100).toFixed(1);
            ctx.fillText(`${percentage}%`, labelX, labelY);
            
            startAngle = endAngle;
        }
    });
    
    // 绘制图例
    let legendY = canvas.height - 60;
    Object.keys(categoryTotals).forEach((category, index) => {
        const legendX = 50 + index * 120;
        
        // 颜色块
        ctx.fillStyle = colors[category];
        ctx.fillRect(legendX, legendY, 12, 12);
        
        // 文字
        ctx.fillStyle = '#333';
        ctx.font = '12px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(category, legendX + 18, legendY + 10);
    });
}

// 更新分类详情
function updateCategoryDetails(categoryTotals, total) {
    const colors = {
        '生活消费': '#FF6384',
        '学习消费': '#36A2EB',
        '娱乐消费': '#FFCE56'
    };
    
    categoryDetails.innerHTML = '';
    
    Object.keys(categoryTotals).forEach(category => {
        const amount = categoryTotals[category];
        const percentage = total > 0 ? ((amount / total) * 100).toFixed(1) : 0;
        
        const div = document.createElement('div');
        div.className = 'category-detail';
        div.innerHTML = `
            <h4><span class="category-color" style="background-color: ${colors[category]}"></span>${category}</h4>
            <p>支出: ¥${amount.toFixed(2)}</p>
            <p>占比: ${percentage}%</p>
        `;
        categoryDetails.appendChild(div);
    });
}

// 更新本月记录列表
function updateMonthlyRecordsList(records) {
    const sortedRecords = [...records].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    monthlyRecordsList.innerHTML = '';
    
    if (sortedRecords.length === 0) {
        monthlyRecordsList.innerHTML = '<p style="text-align: center; color: var(--text-light);">本月暂无记录</p>';
        return;
    }
    
    sortedRecords.forEach(record => {
        const recordElement = createRecordElement(record);
        monthlyRecordsList.appendChild(recordElement);
    });
}

// 更新预算部分
function updateBudgetSection() {
    if (currentBudget) {
        document.getElementById('total-budget').value = currentBudget.total;
        document.getElementById('life-budget').value = currentBudget.categories['生活消费'];
        document.getElementById('study-budget').value = currentBudget.categories['学习消费'];
        document.getElementById('entertainment-budget').value = currentBudget.categories['娱乐消费'];
    }
    
    updateBudgetStatus();
}

// 处理保存预算
function handleSaveBudget(e) {
    e.preventDefault();
    
    const total = parseFloat(document.getElementById('total-budget').value) || 0;
    const life = parseFloat(document.getElementById('life-budget').value) || 0;
    const study = parseFloat(document.getElementById('study-budget').value) || 0;
    const entertainment = parseFloat(document.getElementById('entertainment-budget').value) || 0;
    
    currentBudget = {
        total: total,
        categories: {
            '生活消费': life,
            '学习消费': study,
            '娱乐消费': entertainment
        }
    };
    
    saveBudget();
    
    // 更新界面
    updateDashboard();
    updateBudgetStatus();
    checkBudgetWarning();
    
    alert('预算保存成功！');
}

// 保存预算到本地存储
function saveBudget() {
    if (currentUser) {
        localStorage.setItem(`budget_${currentUser.id}`, JSON.stringify(currentBudget));
    }
}

// 更新预算状态
function updateBudgetStatus() {
    budgetStatusList.innerHTML = '';
    
    if (!currentBudget) {
        budgetStatusList.innerHTML = '<p style="text-align: center; color: var(--text-light);">请先设置预算</p>';
        return;
    }
    
    const currentMonthRecords = getCurrentMonthRecords();
    
    // 计算分类支出
    const categoryTotals = {
        '生活消费': 0,
        '学习消费': 0,
        '娱乐消费': 0
    };
    
    currentMonthRecords.forEach(record => {
        if (categoryTotals.hasOwnProperty(record.category)) {
            categoryTotals[record.category] += record.amount;
        }
    });
    
    // 总支出
    const totalSpent = Object.values(categoryTotals).reduce((sum, amount) => sum + amount, 0);
    
    // 添加总预算状态
    const totalBudgetItem = createBudgetStatusItem('总预算', currentBudget.total, totalSpent);
    budgetStatusList.appendChild(totalBudgetItem);
    
    // 添加各分类预算状态
    Object.keys(currentBudget.categories).forEach(category => {
        const budgetAmount = currentBudget.categories[category];
        const spentAmount = categoryTotals[category] || 0;
        
        const categoryItem = createBudgetStatusItem(category, budgetAmount, spentAmount);
        budgetStatusList.appendChild(categoryItem);
    });
}

// 创建预算状态项
function createBudgetStatusItem(name, budget, spent) {
    const div = document.createElement('div');
    div.className = 'budget-status-item';
    
    const percentage = budget > 0 ? (spent / budget) * 100 : 0;
    const displayPercentage = Math.min(percentage, 100);
    
    // 确定进度条颜色
    let progressClass = '';
    if (percentage >= 90) {
        progressClass = 'danger';
    } else if (percentage >= 70) {
        progressClass = 'warning';
    }
    
    div.innerHTML = `
        <h4>${name}</h4>
        <p>已使用: ¥${spent.toFixed(2)} / ¥${budget.toFixed(2)}</p>
        <div class="budget-progress">
            <div class="budget-progress-bar ${progressClass}" style="width: ${displayPercentage}%"></div>
        </div>
        <p>使用比例: ${percentage.toFixed(1)}%</p>
    `;
    
    return div;
}

// 检查预算警告
function checkBudgetWarning() {
    if (!currentBudget) return;
    
    const currentMonthRecords = getCurrentMonthRecords();
    
    // 计算分类支出
    const categoryTotals = {
        '生活消费': 0,
        '学习消费': 0,
        '娱乐消费': 0
    };
    
    currentMonthRecords.forEach(record => {
        if (categoryTotals.hasOwnProperty(record.category)) {
            categoryTotals[record.category] += record.amount;
        }
    });
    
    // 总支出
    const totalSpent = Object.values(categoryTotals).reduce((sum, amount) => sum + amount, 0);
    
    // 检查是否需要警告
    let needsWarning = false;
    
    // 检查总预算
    if (currentBudget.total > 0) {
        const totalPercentage = (totalSpent / currentBudget.total) * 100;
        if (totalPercentage >= 90) {
            needsWarning = true;
        }
    }
    
    // 检查各分类预算
    Object.keys(currentBudget.categories).forEach(category => {
        const budget = currentBudget.categories[category];
        const spent = categoryTotals[category] || 0;
        
        if (budget > 0) {
            const percentage = (spent / budget) * 100;
            if (percentage >= 90) {
                needsWarning = true;
            }
        }
    });
    
    // 应用或移除警告主题
    if (needsWarning) {
        document.body.classList.add('warning-theme');
        localStorage.setItem('warningTheme', 'true');
    } else {
        document.body.classList.remove('warning-theme');
        localStorage.setItem('warningTheme', 'false');
    }
}
