// ==UserScript==
// @name         📘极速翻页丨无动画全屏切换丨墨水屏电子屏优化
// @namespace    local.custom.floating.window
// @version      1.0.0
// @updateURL    https://raw.githubusercontent.com/solarpowerinncr/my-userscripts/master/no-animation-full-screen-switching-custom-floating-window.user.js
// @downloadURL  https://raw.githubusercontent.com/solarpowerinncr/my-userscripts/master/no-animation-full-screen-switching-custom-floating-window.user.js
// @description  👍忽略滑动动画，快速切换页面，可以通过键盘或浮动窗口进行操作，并调整黑色模式、悬浮窗大小和滑动保留页面比例。
// @author       Jingyu0123
// @match        https://archiveofourown.org/*
// @match        *://*/*
// @license      GPL
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// ==/UserScript==


(function() {
    'use strict';

    const LANG = {
        "zh-cn": {
            autoDetectModeOptions: { close: '关闭', sameColor: '同色', invertColor: '反色' },
            buttons: { settings: '=', down: '↓', up: '↑', save: '💾 保存', donate: '🔄 更新/💰 赞赏' },
            settings: {
                darkMode: '🌑 黑色模式',
                autoDetect: '🔎 自动调整悬浮窗颜色（忽略上方修改）',
                close: '关闭', same: '同色', invert: '反色',
                layout: '↕️ 竖向排列按钮',
                floatWindowSize: '📏 悬浮窗大小',
                reservedHeightPercentage: '📄 保留页面比例',
                windowOpacity: '🌫️ 窗口透明度',
                textOpacity: '🖋️ 文字透明度',
                closeFloatWindow: '📴 关闭悬浮窗（长按悬浮窗可以移动）',
                enableHotkeys: '开启翻页热键功能',
                hotkeys: '🎛️ 设置电脑端翻页热键',
                upKey: '上翻页热键',
                downKey: '下翻页热键',
                hotkeyInstructions: '💬 请设置翻页热键\n💡 选中文本框后直接按下目标热键试试吧:',
                confirmCloseFloatWindow: '❗️ 确定要关闭悬浮窗吗？\n🖥️ 电脑端可以通过脚本管理器中的选项重新打开，\n📱 若脚本管理器没有图形化界面，可以重新安装脚本。',
                confirmUpdate: '⚠️ 一部分脚本管理器无法自动检测脚本是否有更新，所以需要你去看一下。\n🔄 现在的版本号是：v2.4.5。\n💬 如果脚本有任何问题，或者你有任何创意，都可以在脚本反馈区留言。\n📄 在脚本发布页的介绍部分也放置了赞赏方式，\n🥤 如果这个脚本帮你解决了大问题，能不能请我吃顿麦当劳\n或者只是在小红书和Greasy Fork上帮我点个评分，都是对我莫大的鼓励，谢谢你！'
            },
            menu: { showFloatingWindow: '显示悬浮窗' }
        }
    };

    const L = LANG["zh-cn"];

    const autoDetectModeOptions = [L.autoDetectModeOptions.close, L.autoDetectModeOptions.sameColor, L.autoDetectModeOptions.invertColor];
    var usePgUpPgDn = GM_getValue('usePgUpPgDn', true);
    var reservedHeightPercentage = GM_getValue('reservedHeightPercentage', 0);
    var isBlackMode = GM_getValue('isBlackMode', false);
    var floatWindowSize = GM_getValue('floatWindowSize', 80);
    var autoDetectMode = GM_getValue('autoDetectMode', L.autoDetectModeOptions.close);
    var isVerticalLayout = GM_getValue('isVerticalLayout', true);
    var windowOpacity = GM_getValue('windowOpacity', 0.8);
    var textOpacity = GM_getValue('textOpacity', 1.0);
    var floatWindowVisible = GM_getValue('floatWindowVisible', true);
    var upKey = GM_getValue('upKey', 'PageUp');
    var downKey = GM_getValue('downKey', 'PageDown');
    var enableHotkeys = GM_getValue('enableHotkeys', true);

    function detectDarkMode() {
        const bgColor = window.getComputedStyle(document.body).backgroundColor;
        const colorValues = bgColor.match(/\d+/g);
        if (colorValues) {
            const r = parseInt(colorValues[0]);
            const g = parseInt(colorValues[1]);
            const b = parseInt(colorValues[2]);
            const brightness = (r * 299 + g * 587 + b * 114) / 1000;
            return brightness < 128;
        }
        return false;
    }

    if (autoDetectMode === L.autoDetectModeOptions.sameColor) {
        isBlackMode = detectDarkMode();
    } else if (autoDetectMode === L.autoDetectModeOptions.invertColor) {
        isBlackMode = !detectDarkMode();
    }

    function createFloatingWindow() {
        if (document.getElementById('floatingWindow')) return;
        if (!floatWindowVisible) return;

        const floatWindow = document.createElement('div');
        floatWindow.id = 'floatingWindow';
        const initialLeft = GM_getValue('floatWindowLeft', 'calc(100% - 90px)');
        const initialTop = GM_getValue('floatWindowTop', 'calc(100% - 270px)');
        floatWindow.style = `
            position: fixed;
            left: ${initialLeft};
            top: ${initialTop};
            width: ${isVerticalLayout ? floatWindowSize + 'px' : (floatWindowSize * 3) + 'px'};
            height: ${isVerticalLayout ? (floatWindowSize * 3) + 'px' : floatWindowSize + 'px'};
            background-color: ${isBlackMode ? 'black' : 'white'};
            color: ${isBlackMode ? 'white' : 'black'};
            border: 0;
            z-index: 10000;
            display: flex;
            flex-direction: ${isVerticalLayout ? 'column' : 'row'};
            align-items: center;
            justify-content: space-around;
            padding: 5px;
            border-radius: 5px;
            opacity: ${windowOpacity};
        `;

        const btnSettings = document.createElement('button');
        btnSettings.innerHTML = L.buttons.settings;
        btnSettings.style = buttonStyle();

        const btnDown = document.createElement('button');
        btnDown.innerHTML = L.buttons.down;
        btnDown.style = buttonStyle();
        btnDown.onclick = () => scrollPage(1);

        const btnUp = document.createElement('button');
        btnUp.innerHTML = L.buttons.up;
        btnUp.style = buttonStyle();
        btnUp.onclick = () => scrollPage(-1);

        floatWindow.appendChild(btnSettings);
        floatWindow.appendChild(btnUp);
        floatWindow.appendChild(btnDown);
        document.body.appendChild(floatWindow);

        let isDragging = false;
        let initialX, initialY;
        let dragOffsetX, dragOffsetY;

        const startDrag = (event) => {
            event.preventDefault();
            isDragging = false;
            initialX = event.clientX || event.touches[0].clientX;
            initialY = event.clientY || event.touches[0].clientY;

            const style = window.getComputedStyle(floatWindow, null);
            dragOffsetX = parseInt(style.getPropertyValue('left'), 10) - initialX;
            dragOffsetY = parseInt(style.getPropertyValue('top'), 10) - initialY;

            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('touchmove', onTouchMove);
            document.addEventListener('mouseup', onMouseUp);
            document.addEventListener('touchend', onTouchEnd);
        };

        const onMouseMove = (event) => handleDrag(event.clientX, event.clientY);
        const onTouchMove = (event) => {
            event.preventDefault();
            handleDrag(event.touches[0].clientX, event.touches[0].clientY);
        };

        const handleDrag = (clientX, clientY) => {
            const movedX = clientX - initialX;
            const movedY = clientY - initialY;
            if (Math.abs(movedX) > 5 || Math.abs(movedY) > 5) {
                isDragging = true;
                floatWindow.style.left = (clientX + dragOffsetX) + 'px';
                floatWindow.style.top = (clientY + dragOffsetY) + 'px';
            }
        };

        const onMouseUp = () => endDrag();
        const onTouchEnd = () => { event.preventDefault(); endDrag(); };

        const endDrag = () => {
            if (isDragging) {
                GM_setValue('floatWindowLeft', floatWindow.style.left);
                GM_setValue('floatWindowTop', floatWindow.style.top);
            } else {
                showSettings();
            }
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('touchmove', onTouchMove);
            document.removeEventListener('mouseup', onMouseUp);
            document.removeEventListener('touchend', onTouchEnd);
        };

        btnSettings.addEventListener('mousedown', startDrag);
        btnSettings.addEventListener('touchstart', startDrag);
    }

    function scrollPage(direction) {
        const screenHeight = window.innerHeight;
        const reservedHeight = screenHeight * reservedHeightPercentage / 100;
        window.scrollBy(0, direction * (screenHeight - reservedHeight));
    }

    window.addEventListener('keydown', function(event) {
        if (!enableHotkeys) return;
        if (event.key === upKey || event.key === downKey) {
            const direction = event.key === downKey ? 1 : -1;
            const screenHeight = window.innerHeight;
            const reservedHeight = screenHeight * reservedHeightPercentage / 100;
            window.scrollBy(0, direction * (screenHeight - reservedHeight));
            event.preventDefault();
        }
    });

    function buttonStyle() {
        return `
            width: ${floatWindowSize}px;
            height: ${floatWindowSize}px;
            font-size: 20px;
            background-color: ${isBlackMode ? 'black' : 'white'};
            color: ${isBlackMode ? 'white' : 'black'};
            border: none;
            opacity: ${textOpacity};
            outline: none;
            padding: 0;
            box-sizing: border-box;
        `;
    }

    function showSettings() {
        const settingsWindow = document.createElement('div');
        settingsWindow.style = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 300px;
            background-color: ${isBlackMode ? 'black' : 'white'};
            color: ${isBlackMode ? 'white' : 'black'};
            border: 1px solid #ccc;
            z-index: 10001;
            padding: 20px;
            border-radius: 5px;
        `;

        // 关闭设置窗口并移除监听器
        const closeSettings = () => {
            document.removeEventListener('keydown', escKeyListener);
            if (settingsWindow.parentNode) {
                document.body.removeChild(settingsWindow);
            }
        };

        const escKeyListener = (event) => {
            if (event.key === 'Escape') {
                closeSettings();
            }
        };
        document.addEventListener('keydown', escKeyListener);

        const closeButton = document.createElement('button');
        closeButton.innerHTML = '✖️';
        closeButton.style = `
            position: absolute;
            top: 0; right: 0;
            background: none; border: none;
            font-size: 16px;
            color: ${isBlackMode ? 'white' : 'black'};
            cursor: pointer;
        `;
        closeButton.onclick = closeSettings;
        settingsWindow.appendChild(closeButton);

        const settingsContainer = document.createElement('div');
        settingsContainer.style = `
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            color: ${isBlackMode ? 'white' : 'black'};
            margin-top: 5px;   /* 新增这一行 */
        `;

        const updateColors = () => {
            settingsWindow.style.backgroundColor = isBlackMode ? 'black' : 'white';
            settingsWindow.style.color = isBlackMode ? 'white' : 'black';
            settingsContainer.style.color = isBlackMode ? 'white' : 'black';
            saveButton.style.backgroundColor = isBlackMode ? 'black' : 'white';
            saveButton.style.color = isBlackMode ? 'white' : 'black';
            donateButton.style.backgroundColor = isBlackMode ? 'black' : 'white';
            donateButton.style.color = isBlackMode ? 'white' : 'black';
            const inputs = settingsWindow.querySelectorAll('input, select');
            inputs.forEach(input => {
                input.style.backgroundColor = isBlackMode ? 'black' : 'white';
                input.style.color = isBlackMode ? 'white' : 'black';
            });
        };

        const createSetting = (labelText, value, onClick) => {
            const container = document.createElement('div');
            container.style = `
                display: flex;
                justify-content: space-between;
                width: 100%;
                margin-bottom: 10px;
                cursor: pointer;
            `;
            container.onclick = onClick;
            const label = document.createElement('span');
            label.innerText = labelText;
            container.appendChild(label);
            const indicator = document.createElement('span');
            indicator.innerText = value ? '✔️' : '✖️';
            container.appendChild(indicator);
            return container;
        };

        // 模式设置
        const modeSetting = createSetting(L.settings.darkMode, isBlackMode, () => {
            isBlackMode = !isBlackMode;
            modeSetting.lastChild.innerText = isBlackMode ? '✔️' : '✖️';
            GM_setValue('isBlackMode', isBlackMode);
            updateColors();
        });

        // 自动检测设置
        const createAutoDetectSetting = (labelText, currentOption, optionValue) => {
            const container = document.createElement('div');
            container.style = `
                display: flex;
                justify-content: space-between;
                align-items: center;
                flex: 1;
                margin-bottom: 10px;
                cursor: pointer;
                padding-right: 10px;
            `;
            container.onclick = () => {
                autoDetectMode = optionValue;
                GM_setValue('autoDetectMode', autoDetectMode);
                updateAutoDetectSettings();
            };
            const label = document.createElement('span');
            label.innerText = labelText;
            container.appendChild(label);
            const indicator = document.createElement('span');
            indicator.innerText = (currentOption === optionValue) ? '✔️' : '✖️';
            container.appendChild(indicator);
            return container;
        };

        const autoDetectSettingContainer = document.createElement('div');
        const updateAutoDetectSettings = () => {
            autoDetectSettingContainer.style = `
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                width: 100%;
            `;
            autoDetectSettingContainer.innerHTML = '';
            const explanationText = document.createElement('div');
            explanationText.innerText = L.settings.autoDetect;
            explanationText.style = 'margin-bottom: 10px; display: block; width: 100%; text-align: left;';
            autoDetectSettingContainer.appendChild(explanationText);

            const detectContainer = document.createElement('div');
            detectContainer.style = 'display: flex; justify-content: space-between; width: 75%;';
            detectContainer.appendChild(createAutoDetectSetting(L.settings.close, autoDetectMode, L.autoDetectModeOptions.close));
            detectContainer.appendChild(createAutoDetectSetting(L.settings.same, autoDetectMode, L.autoDetectModeOptions.sameColor));
            detectContainer.appendChild(createAutoDetectSetting(L.settings.invert, autoDetectMode, L.autoDetectModeOptions.invertColor));
            autoDetectSettingContainer.appendChild(detectContainer);
        };

        const layoutSetting = createSetting(L.settings.layout, isVerticalLayout, () => {
            isVerticalLayout = !isVerticalLayout;
            layoutSetting.lastChild.innerText = isVerticalLayout ? '✔️' : '✖️';
        });

        const createPercentageInput = (labelText, value, min, max) => {
            const container = document.createElement('div');
            container.style = `
                display: flex;
                justify-content: space-between;
                width: 100%;
                margin-bottom: 10px;
            `;
            const label = document.createElement('label');
            label.innerText = labelText;
            container.appendChild(label);
            const input = document.createElement('input');
            input.type = 'number';
            input.value = value;
            input.min = min;
            input.max = max;
            input.style = `
                width: 50px;
                background-color: ${isBlackMode ? 'black' : 'white'};
                color: ${isBlackMode ? 'white' : 'black'};
            `;
            const percentageLabel = document.createElement('span');
            percentageLabel.innerText = '%';
            container.appendChild(input);
            container.appendChild(percentageLabel);
            return { container, input };
        };

        const sizeInput = createPercentageInput(L.settings.floatWindowSize, floatWindowSize, 20, 100);
        const percentageInput = createPercentageInput(L.settings.reservedHeightPercentage, reservedHeightPercentage, 0, 100);
        const windowOpacityInput = createPercentageInput(L.settings.windowOpacity, windowOpacity * 100, 20, 100);
        const textOpacityInput = createPercentageInput(L.settings.textOpacity, textOpacity * 100, 20, 100);

        const saveButton = document.createElement('button');
        saveButton.innerHTML = L.buttons.save;
        saveButton.style = `
            margin-top: 10px;
            background-color: ${isBlackMode ? 'black' : 'white'};
            color: ${isBlackMode ? 'white' : 'black'};
            outline: none;
        `;
        saveButton.onclick = () => {
            floatWindowSize = parseInt(sizeInput.input.value, 10);
            reservedHeightPercentage = Math.min(100, Math.max(0, parseInt(percentageInput.input.value, 10)));
            windowOpacity = Math.min(1, Math.max(0.2, parseFloat(windowOpacityInput.input.value) / 100));
            textOpacity = Math.min(1, Math.max(0.2, parseFloat(textOpacityInput.input.value) / 100));
            GM_setValue('floatWindowSize', floatWindowSize);
            GM_setValue('isVerticalLayout', isVerticalLayout);
            GM_setValue('reservedHeightPercentage', reservedHeightPercentage);
            GM_setValue('windowOpacity', windowOpacity);
            GM_setValue('textOpacity', textOpacity);
            closeSettings();
            location.reload();
        };

        const donateButton = document.createElement('button');
        donateButton.innerHTML = L.buttons.donate;
        donateButton.style = `
            margin-top: 10px;
            background-color: ${isBlackMode ? 'black' : 'white'};
            color: ${isBlackMode ? 'white' : 'black'};
            outline: none;
        `;
        donateButton.onclick = () => {
            if (confirm(L.settings.confirmUpdate)) {
                window.open('https://greasyfork.org/zh-CN/scripts/493257', '_blank');
            }
        };

        const toggleFloatWindow = () => {
            floatWindowVisible = !floatWindowVisible;
            GM_setValue('floatWindowVisible', floatWindowVisible);
            closeSettings();
            location.reload();
        };

        const confirmToggleFloatWindow = () => {
            if (confirm(L.settings.confirmCloseFloatWindow)) {
                toggleFloatWindow();
            }
        };

        const floatWindowSetting = createSetting(L.settings.closeFloatWindow, false, confirmToggleFloatWindow);

        const createSeparator = () => {
            const separator = document.createElement('hr');
            separator.style = 'width: 100%; margin: 10px 0; border: none; border-top: 1px solid #ccc;';
            return separator;
        };

        settingsContainer.appendChild(modeSetting);

        const hotkeysToggleSetting = createSetting(L.settings.enableHotkeys, enableHotkeys, () => {
            enableHotkeys = !enableHotkeys;
            hotkeysToggleSetting.lastChild.innerText = enableHotkeys ? '✔️' : '✖️';
            GM_setValue('enableHotkeys', enableHotkeys);
        });

        settingsContainer.appendChild(autoDetectSettingContainer);
        updateAutoDetectSettings();
        settingsContainer.appendChild(createSeparator());
        settingsContainer.appendChild(layoutSetting);
        settingsContainer.appendChild(sizeInput.container);
        settingsContainer.appendChild(percentageInput.container);
        settingsContainer.appendChild(windowOpacityInput.container);
        settingsContainer.appendChild(textOpacityInput.container);
        settingsContainer.appendChild(floatWindowSetting);
        settingsContainer.appendChild(createSeparator());

        const hotkeySetting = createSetting(L.settings.hotkeys, false, () => {
            const hotkeyWindow = document.createElement('div');
            hotkeyWindow.style = `
                position: fixed;
                top: 50%; left: 50%;
                transform: translate(-50%, -50%);
                width: 300px;
                background-color: ${isBlackMode ? 'black' : 'white'};
                color: ${isBlackMode ? 'white' : 'black'};
                border: 1px solid #ccc;
                z-index: 10002;
                padding: 20px;
                border-radius: 5px;
            `;

            const closeHotkeyWindow = () => {
                document.removeEventListener('keydown', hotkeyEscListener);
                if (hotkeyWindow.parentNode) {
                    document.body.removeChild(hotkeyWindow);
                }
                // 恢复主设置窗口
                settingsWindow.style.display = '';
            };

            const hotkeyEscListener = (event) => {
                if (event.key === 'Escape') {
                    closeHotkeyWindow();
                }
            };
            document.addEventListener('keydown', hotkeyEscListener);

            const closeButton = document.createElement('button');
            closeButton.innerHTML = '✖️';
            closeButton.style = `
                position: absolute;
                top: 10px; right: 10px;
                background: none; border: none;
                font-size: 16px;
                color: ${isBlackMode ? 'white' : 'black'};
                cursor: pointer;
            `;
            closeButton.onclick = closeHotkeyWindow;
            hotkeyWindow.appendChild(closeButton);

            const hotkeyContainer = document.createElement('div');
            hotkeyContainer.style = `
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                color: ${isBlackMode ? 'white' : 'black'};
            `;

            const explanationText = document.createElement('div');
            explanationText.innerText = L.settings.hotkeyInstructions;
            explanationText.style = 'margin-bottom: 10px; display: block; width: 100%;';
            hotkeyContainer.appendChild(explanationText);

            const createHotkeySetting = (labelText, currentKey, onKeyChange) => {
                const container = document.createElement('div');
                container.style = `
                    display: flex;
                    justify-content: space-between;
                    width: 100%;
                    margin-bottom: 10px;
                `;
                const label = document.createElement('label');
                label.innerText = labelText;
                container.appendChild(label);
                const input = document.createElement('input');
                input.type = 'text';
                input.value = currentKey;
                input.style = `
                    width: 100px;
                    background-color: ${isBlackMode ? 'black' : 'white'};
                    color: ${isBlackMode ? 'white' : 'black'};
                `;
                input.onkeydown = (event) => {
                    event.preventDefault();
                    input.value = event.key;
                    onKeyChange(event.key);
                };
                container.appendChild(input);
                return container;
            };

            const upKeySetting = createHotkeySetting(L.settings.upKey, upKey, (key) => { upKey = key; });
            const downKeySetting = createHotkeySetting(L.settings.downKey, downKey, (key) => { downKey = key; });

            const hotkeySaveButton = document.createElement('button');
            hotkeySaveButton.innerHTML = L.buttons.save;
            hotkeySaveButton.style = `
                margin-top: 10px;
                background-color: ${isBlackMode ? 'black' : 'white'};
                color: ${isBlackMode ? 'white' : 'black'};
            `;
            hotkeySaveButton.onclick = () => {
                GM_setValue('upKey', upKey);
                GM_setValue('downKey', downKey);
                closeHotkeyWindow();
            };

            hotkeyContainer.appendChild(upKeySetting);
            hotkeyContainer.appendChild(downKeySetting);
            hotkeyContainer.appendChild(hotkeySaveButton);
            hotkeyWindow.appendChild(hotkeyContainer);
            document.body.appendChild(hotkeyWindow);
            settingsWindow.style.display = 'none';
        });

        settingsContainer.appendChild(hotkeysToggleSetting);
        settingsContainer.appendChild(hotkeySetting);

        const buttonContainer = document.createElement('div');
        buttonContainer.style = `
            display: flex;
            justify-content: space-between;
            width: 100%;
            margin-top: 10px;
        `;
        saveButton.style = `
            flex: 1;
            margin-right: 10px;
            background-color: ${isBlackMode ? 'black' : 'white'};
            color: ${isBlackMode ? 'white' : 'black'};
        `;
        buttonContainer.appendChild(saveButton);
        donateButton.style = `
            flex: 1;
            background-color: ${isBlackMode ? 'black' : 'white'};
            color: ${isBlackMode ? 'white' : 'black'};
        `;
        buttonContainer.appendChild(donateButton);

        settingsContainer.appendChild(buttonContainer);
        settingsWindow.appendChild(settingsContainer);
        document.body.appendChild(settingsWindow);

        updateColors();
    }

    createFloatingWindow();

    GM_registerMenuCommand(L.menu.showFloatingWindow, function() {
        GM_setValue('floatWindowVisible', true);
        location.reload();
    });
})();
