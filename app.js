// AI 食谱应用主逻辑 - 中国风版本

// ==================== 配置 ====================
const CONFIG = {
    API_KEY: 'your-api-key-here',
    API_ENDPOINT: 'https://api.anthropic.com/v1/messages',
    WEATHER_API_KEY: 'your-weather-api-key-here',
};

// ==================== 状态管理 ====================
const state = {
    ingredients: '',
    photoData: null,
    preferences: {
        spicy: false,
        notSpicy: false,
        sweet: false,
        sour: false,
        servings: 2,
        dietary: '',
        difficulty: 'any',
        cookingTime: 'any'
    },
    location: null,
    weather: null,
    recipe: null,
    currentPage: 0,
    totalPages: 3,
    timers: [],
    activeTimer: null,
    isDemoMode: false,
    demoData: null
};

// ==================== DOM 元素 ====================
const elements = {};

// ==================== 初始化 ====================
document.addEventListener('DOMContentLoaded', () => {
    initElements();
    initEventListeners();
    initCamera();
    getLocationAndWeather();
    loadDemoData();
});

function initElements() {
    // 首页元素
    elements.ingredientsInput = document.getElementById('ingredients');
    elements.openCameraBtn = document.getElementById('open-camera');
    elements.takePhotoBtn = document.getElementById('take-photo');
    elements.retakePhotoBtn = document.getElementById('retake-photo');
    elements.uploadBtn = document.getElementById('upload-btn');
    elements.fileInput = document.getElementById('file-input');
    elements.cameraPreview = document.getElementById('camera-preview');
    elements.cameraCanvas = document.getElementById('camera-canvas');
    elements.photoPreview = document.getElementById('photo-preview');

    // 偏好设置
    elements.servingsDisplay = document.getElementById('servings-display');
    elements.decreaseServingsBtn = document.getElementById('decrease-servings');
    elements.increaseServingsBtn = document.getElementById('increase-servings');
    elements.spicyCheckbox = document.getElementById('spicy');
    elements.notSpicyCheckbox = document.getElementById('not-spicy');
    elements.sweetCheckbox = document.getElementById('sweet');
    elements.sourCheckbox = document.getElementById('sour');
    elements.dietarySelect = document.getElementById('dietary');
    elements.difficultySelect = document.getElementById('difficulty');
    elements.cookingTimeSelect = document.getElementById('cooking-time');

    // 天气 - 紧凑布局
    elements.locationText = document.getElementById('location-text');
    elements.weatherIconCompact = document.getElementById('weather-icon-compact');
    elements.weatherTextCompact = document.getElementById('weather-text-compact');
    elements.temperatureTextCompact = document.getElementById('temperature-text-compact');
    elements.refreshWeatherBtn = document.getElementById('refresh-weather');

    // Demo 模式
    elements.demoModeCheckbox = document.getElementById('demo-mode');

    // 按钮
    elements.generateRecipeBtn = document.getElementById('generate-recipe');

    // 页面
    elements.homePage = document.getElementById('home-page');
    elements.recipeBookPage = document.getElementById('recipe-book');
    elements.loadingPage = document.getElementById('loading-page');

    // 食谱书元素
    elements.recipeTitle = document.getElementById('recipe-title');
    elements.recipeSubtitle = document.getElementById('recipe-subtitle');
    elements.recipeCoverEmoji = document.getElementById('recipe-cover-emoji');
    elements.metaServings = document.getElementById('meta-servings');
    elements.metaTime = document.getElementById('meta-time');
    elements.metaDifficulty = document.getElementById('meta-difficulty');
    elements.recipeIngredients = document.getElementById('recipe-ingredients');
    elements.recipeTips = document.getElementById('recipe-tips');

    // 计时器
    elements.floatingTimer = document.getElementById('floating-timer');
    elements.timerLabel = document.getElementById('timer-label');
    elements.timerTime = document.getElementById('timer-time');
    elements.timerStartPauseBtn = document.getElementById('timer-start-pause');
    elements.timerResetBtn = document.getElementById('timer-reset');
    elements.timerCloseBtn = document.getElementById('timer-close');

    // 页面指示器
    elements.currentPageNum = document.getElementById('current-page-num');
    elements.totalPagesEl = document.getElementById('total-pages');

    // 加载
    elements.loadingText = document.getElementById('loading-text');
    elements.progressFill = document.getElementById('progress-fill');

    // 翻页按钮
    elements.prevPageBtn = document.getElementById('prev-page-btn');
    elements.nextPageBtn = document.getElementById('next-page-btn');
}

function initEventListeners() {
    // 相机按钮
    elements.openCameraBtn.addEventListener('click', openCamera);
    elements.takePhotoBtn.addEventListener('click', takePhoto);
    elements.retakePhotoBtn.addEventListener('click', retakePhoto);
    elements.uploadBtn.addEventListener('click', () => elements.fileInput.click());
    elements.fileInput.addEventListener('change', handleFileSelect);

    // 人数控制
    elements.decreaseServingsBtn.addEventListener('click', () => changeServings(-1));
    elements.increaseServingsBtn.addEventListener('click', () => changeServings(1));

    // 天气刷新
    elements.refreshWeatherBtn.addEventListener('click', getLocationAndWeather);

    // Demo 模式切换
    elements.demoModeCheckbox.addEventListener('change', toggleDemoMode);

    // 生成食谱
    elements.generateRecipeBtn.addEventListener('click', generateRecipe);

    // 返回按钮
    document.getElementById('back-home').addEventListener('click', goHome);

    // 新食谱
    document.getElementById('save-recipe').addEventListener('click', () => {
        alert('食谱已保存！');
    });

    // 计时器控制
    elements.timerStartPauseBtn.addEventListener('click', toggleTimer);
    elements.timerResetBtn.addEventListener('click', resetTimer);
    elements.timerCloseBtn.addEventListener('click', closeTimer);

    // 偏好变化监听
    [elements.spicyCheckbox, elements.notSpicyCheckbox, elements.sweetCheckbox, elements.sourCheckbox].forEach(cb => {
        cb.addEventListener('change', handlePreferenceChange);
    });

    // 键盘导航
    document.addEventListener('keydown', (e) => {
        if (elements.recipeBookPage.classList.contains('active')) {
            if (e.key === 'ArrowLeft') {
                prevPage();
            } else if (e.key === 'ArrowRight') {
                nextPage();
            }
        }
    });
}

// ==================== Demo 数据加载 ====================
async function loadDemoData() {
    try {
        const response = await fetch('demo.json');
        const data = await response.json();
        state.demoData = data;
        console.log('Demo 数据加载成功');
    } catch (error) {
        console.error('加载 demo 数据失败:', error);
    }
}

function toggleDemoMode() {
    state.isDemoMode = elements.demoModeCheckbox.checked;
    if (state.isDemoMode && state.demoData) {
        // 填充 demo 数据到表单
        fillDemoData();
    }
}

function fillDemoData() {
    if (!state.demoData) return;

    const demo = state.demoData;

    // 填充食材
    elements.ingredientsInput.value = demo.input.ingredients;

    // 填充偏好设置
    elements.spicyCheckbox.checked = demo.input.preferences.spicy;
    elements.notSpicyCheckbox.checked = demo.input.preferences.notSpicy;
    elements.sweetCheckbox.checked = demo.input.preferences.sweet;
    elements.sourCheckbox.checked = demo.input.preferences.sour;
    elements.servingsDisplay.textContent = demo.input.preferences.servings;
    state.preferences.servings = demo.input.preferences.servings;
    elements.dietarySelect.value = demo.input.preferences.dietary;
    elements.difficultySelect.value = demo.input.preferences.difficulty;
    elements.cookingTimeSelect.value = demo.input.preferences.cookingTime;

    // 填充天气信息
    if (demo.weather) {
        state.weather = {
            temp: demo.weather.temperature,
            description: demo.weather.description,
            icon: demo.weather.icon
        };
        elements.locationText.textContent = '📍 ' + demo.weather.location;
        updateWeatherDisplay();
    }
}

// ==================== 相机功能 ====================
let stream = null;

async function openCamera() {
    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' }
        });
        elements.cameraPreview.srcObject = stream;
        elements.cameraPreview.style.display = 'block';
        elements.photoPreview.style.display = 'none';
        elements.openCameraBtn.style.display = 'none';
        elements.takePhotoBtn.style.display = 'inline-flex';
        elements.retakePhotoBtn.style.display = 'none';
    } catch (err) {
        console.error('无法访问相机:', err);
        elements.fileInput.click();
    }
}

function takePhoto() {
    if (!stream) return;

    const context = elements.cameraCanvas.getContext('2d');
    elements.cameraCanvas.width = elements.cameraPreview.videoWidth;
    elements.cameraCanvas.height = elements.cameraPreview.videoHeight;
    context.drawImage(elements.cameraPreview, 0, 0);

    state.photoData = elements.cameraCanvas.toDataURL('image/jpeg', 0.8);

    elements.photoPreview.src = state.photoData;
    elements.photoPreview.style.display = 'block';
    elements.cameraPreview.style.display = 'none';
    elements.takePhotoBtn.style.display = 'none';
    elements.retakePhotoBtn.style.display = 'inline-flex';

    stopCamera();
}

function retakePhoto() {
    state.photoData = null;
    elements.photoPreview.style.display = 'none';
    elements.openCameraBtn.style.display = 'inline-flex';
    elements.retakePhotoBtn.style.display = 'none';
    elements.takePhotoBtn.style.display = 'none';
}

function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }
}

function handleFileSelect(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        state.photoData = e.target.result;
        elements.photoPreview.src = state.photoData;
        elements.photoPreview.style.display = 'block';
        elements.openCameraBtn.style.display = 'none';
        elements.retakePhotoBtn.style.display = 'inline-flex';
    };
    reader.readAsDataURL(file);
}

function initCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        elements.openCameraBtn.disabled = true;
        elements.openCameraBtn.textContent = '相机不可用';
    }
}

// ==================== 人数控制 ====================
function changeServings(delta) {
    const newServings = state.preferences.servings + delta;
    if (newServings >= 1 && newServings <= 20) {
        state.preferences.servings = newServings;
        elements.servingsDisplay.textContent = newServings;
    }
}

// ==================== 偏好设置 ====================
function handlePreferenceChange() {
    if (elements.spicyCheckbox.checked) {
        elements.notSpicyCheckbox.checked = false;
    }
    if (elements.notSpicyCheckbox.checked) {
        elements.spicyCheckbox.checked = false;
    }

    state.preferences.spicy = elements.spicyCheckbox.checked;
    state.preferences.notSpicy = elements.notSpicyCheckbox.checked;
    state.preferences.sweet = elements.sweetCheckbox.checked;
    state.preferences.sour = elements.sourCheckbox.checked;
    state.preferences.dietary = elements.dietarySelect.value;
    state.preferences.difficulty = elements.difficultySelect.value;
    state.preferences.cookingTime = elements.cookingTimeSelect.value;
}

// ==================== 位置和天气 ====================
function getLocationAndWeather() {
    if (!navigator.geolocation) {
        elements.locationText.textContent = '📍 定位不支持';
        return;
    }

    elements.locationText.textContent = '📍 获取位置中...';
    elements.weatherTextCompact.textContent = '加载中';
    elements.temperatureTextCompact.textContent = '';

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const { latitude, longitude } = position.coords;
            state.location = { latitude, longitude };
            await fetchWeather(latitude, longitude);
        },
        (error) => {
            console.error('获取位置失败:', error);
            elements.locationText.textContent = '📍 当前位置';
            state.weather = {
                temp: 25,
                description: '晴朗',
                icon: '☀️'
            };
            updateWeatherDisplay();
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000
        }
    );
}

async function fetchWeather(lat, lon) {
    // 模拟天气数据
    const month = new Date().getMonth();
    let baseTemp;
    if (month >= 5 && month <= 7) {
        baseTemp = 28;
    } else if (month >= 8 && month <= 10) {
        baseTemp = 20;
    } else if (month >= 11 || month <= 1) {
        baseTemp = 10;
    } else {
        baseTemp = 22;
    }

    const conditions = [
        { temp: 0, description: '晴朗', icon: '☀️' },
        { temp: -2, description: '多云', icon: '☁️' },
        { temp: -1, description: '阴天', icon: '⛅' },
        { temp: -3, description: '小雨', icon: '🌧️' },
    ];

    const randomWeather = conditions[Math.floor(Math.random() * conditions.length)];
    state.weather = {
        temp: baseTemp + randomWeather.temp + Math.floor(Math.random() * 4) - 2,
        description: randomWeather.description,
        icon: randomWeather.icon
    };

    elements.locationText.textContent = '📍 当前位置';
    updateWeatherDisplay();
}

function updateWeatherDisplay() {
    if (state.weather) {
        elements.weatherIconCompact.textContent = state.weather.icon;
        elements.weatherTextCompact.textContent = state.weather.description;
        elements.temperatureTextCompact.textContent = `${state.weather.temp}°C`;
    }
}

// ==================== 生成食谱 ====================
async function generateRecipe() {
    // Demo 模式直接使用预设数据
    if (state.isDemoMode && state.demoData) {
        showPage('loading');
        updateLoadingProgress(20, '加载演示食谱...');
        await sleep(500);
        updateLoadingProgress(50, '准备食材...');
        await sleep(500);
        updateLoadingProgress(80, '整理步骤...');
        await sleep(500);
        updateLoadingProgress(100, '完成！');

        setTimeout(() => {
            displayRecipe(state.demoData.recipe);
            showPage('recipe-book');
        }, 300);
        return;
    }

    const textIngredients = elements.ingredientsInput.value.trim();

    if (!textIngredients && !state.photoData) {
        alert('请输入食材或拍照识别食材！');
        return;
    }

    state.ingredients = textIngredients;

    showPage('loading');

    updateLoadingProgress(10, '分析食材...');

    try {
        let detectedIngredients = '';
        if (state.photoData) {
            updateLoadingProgress(30, '识别照片中食材...');
            detectedIngredients = await analyzePhotoIngredients(state.photoData);
        }

        const allIngredients = [state.ingredients, detectedIngredients]
            .filter(s => s)
            .join(',');

        updateLoadingProgress(50, '调配食谱...');

        const recipe = await generateAIRecipe(allIngredients);

        updateLoadingProgress(80, '整理步骤...');

        state.recipe = recipe;

        updateLoadingProgress(100, '完成！');

        setTimeout(() => {
            displayRecipe(recipe);
            showPage('recipe-book');
        }, 500);

    } catch (error) {
        console.error('生成食谱失败:', error);
        alert('生成食谱时出错，请稍后再试。\n\n错误信息：' + error.message);
        showPage('home');
    }
}

async function analyzePhotoIngredients(photoData) {
    await sleep(1000);
    const mockIngredients = ['西红柿', '鸡蛋', '青椒', '洋葱'];
    return mockIngredients[Math.floor(Math.random() * mockIngredients.length)];
}

async function generateAIRecipe(ingredients) {
    const tastePrefs = [];
    if (state.preferences.spicy) tastePrefs.push('喜欢辣味');
    if (state.preferences.notSpicy) tastePrefs.push('不吃辣');
    if (state.preferences.sweet) tastePrefs.push('喜欢甜味');
    if (state.preferences.sour) tastePrefs.push('喜欢酸味');

    const dietaryText = state.preferences.dietary ? `饮食限制：${state.preferences.dietary}` : '';
    const difficultyText = state.preferences.difficulty !== 'any' ? `难度要求：${state.preferences.difficulty}` : '';
    const timeText = state.preferences.cookingTime !== 'any' ? `时间要求：${state.preferences.cookingTime}` : '';

    // 模拟食谱数据
    await sleep(2000);

    const mockRecipes = [
        {
            title: "家常西红柿炒蛋",
            subtitle: "酸甜可口，营养丰富的家常菜",
            coverEmoji: "🍳",
            totalTime: 15,
            difficulty: "简单",
            servings: state.preferences.servings,
            ingredients: [
                "西红柿 3 个（约 400g）",
                "鸡蛋 4 个",
                "小葱 2 根",
                "盐 1 茶匙",
                "糖 1/2 茶匙",
                "食用油 2 汤匙",
                "料酒 少许"
            ],
            steps: [
                { number: 1, description: "西红柿洗净，切成小块。如果喜欢口感细腻，可以先用开水烫一下去皮。", time: 3, timerLabel: "准备" },
                { number: 2, description: "鸡蛋打入碗中，加入少许盐和料酒，充分打散备用。", time: 2, timerLabel: "打蛋" },
                { number: 3, description: "小葱切成葱花，葱白和葱绿分开。", time: 1, timerLabel: "切葱" },
                { number: 4, description: "热锅凉油，油热后倒入蛋液，用筷子快速划散，炒至凝固后盛出备用。", time: 2, timerLabel: "炒蛋" },
                { number: 5, description: "锅中再加少许油，放入葱白爆香，倒入西红柿块翻炒。", time: 2, timerLabel: "炒西红柿" },
                { number: 6, description: "炒至西红柿出汁后，加入盐和糖调味。", time: 1, timerLabel: "调味" },
                { number: 7, description: "倒入炒好的鸡蛋，快速翻炒均匀，撒上葱绿即可出锅。", time: 1, timerLabel: "混合" }
            ],
            tips: [
                "炒蛋时油要热，这样鸡蛋才会蓬松",
                "喜欢汤汁多的可以加一点番茄酱",
                "糖可以中和西红柿的酸味，但不要放太多"
            ]
        },
        {
            title: "香辣青椒炒肉丝",
            subtitle: "鲜香下饭，辣度可调的快手菜",
            coverEmoji: "🌶️",
            totalTime: 20,
            difficulty: "简单",
            servings: state.preferences.servings,
            ingredients: [
                "猪里脊肉 300g",
                "青椒 4 个",
                "大蒜 3 瓣",
                "生姜 2 片",
                "生抽 1 汤匙",
                "料酒 1 汤匙",
                "淀粉 1 茶匙",
                "盐 适量",
                "辣椒油 1 汤匙（可选）"
            ],
            steps: [
                { number: 1, description: "猪肉切成丝，加入生抽、料酒、淀粉抓匀，腌制 10 分钟。", time: 10, timerLabel: "腌制" },
                { number: 2, description: "青椒去籽切丝，大蒜切片，生姜切丝。", time: 5, timerLabel: "准备配菜" },
                { number: 3, description: "热锅凉油，油热后放入肉丝快速滑炒至变色，盛出备用。", time: 2, timerLabel: "滑炒肉丝" },
                { number: 4, description: "锅中留底油，放入姜蒜爆香，倒入青椒丝翻炒至断生。", time: 2, timerLabel: "炒青椒" },
                { number: 5, description: "倒入肉丝，加入盐调味，快速翻炒均匀。", time: 1, timerLabel: "混合翻炒" },
                { number: 6, description: "喜欢辣的可以加一勺辣椒油，翻炒均匀后即可出锅。", time: 1, timerLabel: "最后调味" }
            ],
            tips: [
                "肉丝腌制时加淀粉可以让肉质更嫩滑",
                "青椒不要炒太久，保持脆嫩口感更好",
                "可以提前准备好所有配料，炒制时更从容"
            ]
        }
    ];

    const selectedRecipe = state.preferences.spicy ? mockRecipes[1] : mockRecipes[0];
    return JSON.parse(JSON.stringify(selectedRecipe));
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function updateLoadingProgress(percent, text) {
    elements.progressFill.style.width = percent + '%';
    elements.loadingText.textContent = text;
}

// ==================== 显示食谱 ====================
function displayRecipe(recipe) {
    elements.recipeTitle.textContent = recipe.title;
    elements.recipeSubtitle.textContent = recipe.subtitle;
    elements.recipeCoverEmoji.textContent = recipe.coverEmoji || '🍽️';
    elements.metaServings.textContent = `${recipe.servings}人份`;
    elements.metaTime.textContent = `${recipe.totalTime}分钟`;
    elements.metaDifficulty.textContent = recipe.difficulty;

    // 更新食材列表
    elements.recipeIngredients.innerHTML = recipe.ingredients
        .map(ing => `<li>${ing}</li>`)
        .join('');

    // 更新小贴士
    elements.recipeTips.innerHTML = recipe.tips
        .map(tip => `<li>${tip}</li>`)
        .join('');

    // 更新计时器预览
    const stepsWithTimers = recipe.steps.filter(s => s.time > 0);
    if (stepsWithTimers.length > 0) {
        const previewTimersHtml = stepsWithTimers
            .map((s, i) => `<div class="timer-chip">⏱️ ${s.timerLabel || '步骤' + s.number} ${s.time}分钟</div>`)
            .join('');
        document.getElementById('preview-timers').innerHTML = previewTimersHtml;
        document.getElementById('timer-preview').style.display = 'block';
    } else {
        document.getElementById('timer-preview').style.display = 'none';
    }

    // 清除旧的步骤页面
    document.querySelectorAll('.step-page-row').forEach(el => el.remove());

    // 为每两个步骤创建一页（左右各一个步骤）
    const stepsContainer = document.querySelector('.book-pages-container');
    const stepsIntroPage = 2;

    let stepPageIndex = stepsIntroPage;
    for (let i = 0; i < recipe.steps.length; i += 2) {
        const stepRow = document.createElement('div');
        stepRow.className = 'book-page-row step-page-row';
        stepRow.dataset.page = stepPageIndex;

        const leftStep = recipe.steps[i];
        const rightStep = recipe.steps[i + 1];

        const leftTimerHtml = leftStep.time > 0 ? `
            <div class="step-timer-box">
                <span class="step-timer-label">⏱️ ${leftStep.time}分钟</span>
                <button class="btn-timer-start" onclick="startStepTimer(${i}, ${leftStep.time}, '${leftStep.timerLabel || '步骤' + leftStep.number}')">
                    ▶️ 计时
                </button>
            </div>
        ` : '';

        const rightTimerHtml = rightStep ? (rightStep.time > 0 ? `
            <div class="step-timer-box">
                <span class="step-timer-label">⏱️ ${rightStep.time}分钟</span>
                <button class="btn-timer-start" onclick="startStepTimer(${i + 1}, ${rightStep.time}, '${rightStep.timerLabel || '步骤' + rightStep.number}')">
                    ▶️ 计时
                </button>
            </div>
        ` : '') : '';

        stepRow.innerHTML = `
            <div class="page left-page step-page">
                <div class="page-inner">
                    <h3 class="page-title">
                        <span class="title-icon">👨‍🍳</span>
                        步骤 ${leftStep.number}
                    </h3>
                    <p class="step-description">${leftStep.description}</p>
                    ${leftTimerHtml}
                </div>
            </div>
            <div class="page right-page step-page">
                <div class="page-inner">
                    ${rightStep ? `
                        <h3 class="page-title">
                            <span class="title-icon">👨‍🍳</span>
                            步骤 ${rightStep.number}
                        </h3>
                        <p class="step-description">${rightStep.description}</p>
                        ${rightTimerHtml}
                    ` : '<div class="empty-step-placeholder">继续下一步</div>'}
                </div>
            </div>
        `;

        stepsContainer.appendChild(stepRow);
        stepPageIndex++;
    }

    // 完成页
    const completionRow = document.createElement('div');
    completionRow.className = 'book-page-row step-page-row';
    completionRow.dataset.page = stepPageIndex;
    completionRow.innerHTML = `
        <div class="page left-page completion-page-inner">
            <div class="page-inner">
                <div class="completion-content">
                    <h1 class="completion-emoji">🎉</h1>
                    <h2 class="completion-title">大功告成</h2>
                    <p class="completion-text">享受您的美味佳肴吧</p>
                </div>
            </div>
        </div>
        <div class="page right-page completion-actions">
            <div class="page-inner">
                <div class="completion-buttons">
                    <button id="share-recipe" class="btn btn-chinese-outline">分享食谱</button>
                    <button id="new-recipe" class="btn btn-ink btn-large" onclick="goHome()">再做一道</button>
                </div>
            </div>
        </div>
    `;
    stepsContainer.appendChild(completionRow);

    // 更新总页数
    state.totalPages = stepPageIndex + 1;
    elements.totalPagesEl.textContent = state.totalPages;

    // 重置当前页
    state.currentPage = 0;
    showBookPage(0);

    // 绑定完成页按钮
    setTimeout(() => {
        document.getElementById('share-recipe')?.addEventListener('click', () => {
            alert('食谱已分享！');
        });
    }, 100);
}

// ==================== 翻书导航 ====================
function showBookPage(pageIndex) {
    const pages = document.querySelectorAll('.book-page-row');
    pages.forEach((page, index) => {
        page.classList.remove('active');
        if (index === pageIndex) {
            page.classList.add('active');
        }
    });

    state.currentPage = pageIndex;
    elements.currentPageNum.textContent = pageIndex + 1;

    // 更新按钮状态
    elements.prevPageBtn.disabled = pageIndex === 0;
    elements.prevPageBtn.style.opacity = pageIndex === 0 ? '0.5' : '1';

    const isLastPage = pageIndex >= state.totalPages - 1;
    elements.nextPageBtn.querySelector('.control-text').textContent = isLastPage ? '完成' : '下一页';
}

function nextPage() {
    if (state.currentPage < state.totalPages - 1) {
        showBookPage(state.currentPage + 1);
    }
}

function prevPage() {
    if (state.currentPage > 0) {
        showBookPage(state.currentPage - 1);
    }
}

// ==================== 计时器功能 ====================
function startStepTimer(stepIndex, duration, label) {
    const step = state.recipe.steps[stepIndex];

    const timer = {
        id: stepIndex,
        label: label || `步骤${stepIndex + 1}`,
        duration: duration * 60,
        remaining: duration * 60,
        running: false,
        intervalId: null
    };

    state.timers.push(timer);
    startTimer(timer);
    showFloatingTimer(timer);
}

function startTimer(timer) {
    if (timer.running) return;

    timer.running = true;
    timer.intervalId = setInterval(() => {
        timer.remaining--;
        updateTimerDisplay(timer);

        if (timer.remaining <= 0) {
            timerFinished(timer);
        }
    }, 1000);
}

function updateTimerDisplay(timer) {
    if (state.activeTimer === timer) {
        const minutes = Math.floor(timer.remaining / 60);
        const seconds = timer.remaining % 60;
        elements.timerTime.textContent =
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
}

function showFloatingTimer(timer) {
    state.activeTimer = timer;
    elements.timerLabel.textContent = timer.label;
    elements.floatingTimer.style.display = 'block';

    const minutes = Math.floor(timer.remaining / 60);
    const seconds = timer.remaining % 60;
    elements.timerTime.textContent =
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    elements.timerStartPauseBtn.textContent = '⏸️';
}

function toggleTimer() {
    if (!state.activeTimer) return;

    if (state.activeTimer.running) {
        pauseTimer(state.activeTimer);
    } else {
        startTimer(state.activeTimer);
    }
}

function pauseTimer(timer) {
    timer.running = false;
    clearInterval(timer.intervalId);
    elements.timerStartPauseBtn.textContent = '▶️';
}

function resetTimer() {
    if (!state.activeTimer) return;

    const timer = state.activeTimer;
    timer.remaining = timer.duration;

    if (timer.running) {
        updateTimerDisplay(timer);
    } else {
        const minutes = Math.floor(timer.remaining / 60);
        const seconds = timer.remaining % 60;
        elements.timerTime.textContent =
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
}

function closeTimer() {
    if (!state.activeTimer) return;

    pauseTimer(state.activeTimer);
    elements.floatingTimer.style.display = 'none';
    state.activeTimer = null;
}

function timerFinished(timer) {
    pauseTimer(timer);

    if (navigator.vibrate) {
        navigator.vibrate([500, 200, 500]);
    }

    alert(`⏰ ${timer.label} 时间到！`);

    elements.floatingTimer.style.display = 'none';
    state.activeTimer = null;
}

// ==================== 页面切换 ====================
function showPage(pageName) {
    elements.homePage.classList.remove('active');
    elements.recipeBookPage.classList.remove('active');
    elements.loadingPage.classList.remove('active');

    switch (pageName) {
        case 'home':
            elements.homePage.classList.add('active');
            break;
        case 'recipe-book':
            elements.recipeBookPage.classList.add('active');
            break;
        case 'loading':
            elements.loadingPage.classList.add('active');
            break;
    }
}

function goHome() {
    state.recipe = null;
    state.timers = [];
    state.activeTimer = null;
    state.currentPage = 0;

    if (elements.floatingTimer.style.display !== 'none') {
        closeTimer();
    }

    document.querySelectorAll('.step-page-row').forEach(el => el.remove());

    showPage('home');
}

// 导出全局函数
window.nextPage = nextPage;
window.prevPage = prevPage;
window.startStepTimer = startStepTimer;
window.goHome = goHome;
