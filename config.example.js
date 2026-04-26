// AI 食谱应用配置文件
// 复制此文件为 config.js 并填入你的 API 密钥

const CONFIG = {
    // Anthropic API 配置
    // 访问 https://console.anthropic.com/ 获取密钥
    API_KEY: 'your-anthropic-api-key-here',
    API_ENDPOINT: 'https://api.anthropic.com/v1/messages',

    // 模型选择
    // 可用模型：claude-sonnet-4-5-20250929, claude-opus-4-5-20250929, claude-3-5-sonnet-20241022
    MODEL: 'claude-sonnet-4-5-20250929',

    // OpenWeatherMap API 配置（可选）
    // 访问 https://openweathermap.org/api 获取密钥
    WEATHER_API_KEY: '',

    // 应用设置
    SETTINGS: {
        // 默认语言
        language: 'zh-CN',

        // 是否启用照片识别
        enablePhotoRecognition: true,

        // 是否启用位置服务
        enableLocation: true,

        // 计时器提醒声音
        enableTimerSound: true,

        // 震动反馈
        enableVibration: true
    }
};

// 导出配置（用于模块化）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
