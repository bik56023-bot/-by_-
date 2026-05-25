import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

// Custom highly-interactive templates for elementary math lessons
function generateKnowledgeHtml(name: string): string {
  // Check if it is the customized drag & drop game requested/provided by the user for "牛顿三定律"
  if (name.includes("牛顿三定律")) {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=yes, viewport-fit=cover">
    <title>高中物理小课堂 · 牛顿三定律 | 拖拽配对小游戏</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            user-select: none; /* 避免拖拽时选中文字，提升体验 */
            -webkit-tap-highlight-color: transparent;
        }

        body {
            background: linear-gradient(135deg, #eef2f9 0%, #e0e8f2 100%);
            font-family: 'Segoe UI', 'Poppins', 'Roboto', 'Noto Sans', system-ui, -apple-system, 'Comic Neue', sans-serif;
            padding: 20px;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        /* 主卡片容器 */
        .physics-lab {
            max-width: 1400px;
            width: 100%;
            background: #ffffffdd;
            backdrop-filter: blur(2px);
            border-radius: 72px;
            box-shadow: 0 25px 45px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(255,255,200,0.6);
            overflow: hidden;
            transition: all 0.2s;
        }

        /* 左右分栏 */
        .two-columns {
            display: flex;
            flex-wrap: wrap;
        }

        /* 左侧知识点区域 (牛顿三定律) */
        .knowledge-side {
            flex: 1.2;
            min-width: 260px;
            background: #FEFCF5;
            padding: 32px 22px;
            border-right: 4px solid #C0D4E8;
        }

        /* 右侧游戏区 */
        .game-side {
            flex: 2;
            min-width: 320px;
            background: #FFFFFF;
            padding: 28px 24px 32px;
            display: flex;
            flex-direction: column;
        }

        /* 知识点排版 */
        .law-title {
            font-size: 2rem;
            font-weight: 800;
            background: #EFF3FC;
            display: inline-block;
            padding: 6px 24px;
            border-radius: 60px;
            color: #2c5282;
            margin-bottom: 28px;
            letter-spacing: -0.3px;
            box-shadow: 0 4px 8px rgba(0,0,0,0.02);
        }

        .law-card {
            background: #FFFFFF;
            border-radius: 48px;
            padding: 20px 20px;
            margin-bottom: 24px;
            box-shadow: 0 12px 22px rgba(0, 0, 0, 0.04);
            border: 1px solid #DAE6F0;
            transition: transform 0.2s ease;
        }

        .law-card:hover {
            transform: translateY(-3px);
        }

        .law-number {
            font-size: 1.9rem;
            font-weight: 800;
            color: #3b82f6;
            background: #EFF6FF;
            display: inline-block;
            width: 48px;
            height: 48px;
            line-height: 48px;
            text-align: center;
            border-radius: 30px;
            margin-right: 16px;
            vertical-align: middle;
        }

        .law-name {
            font-size: 1.5rem;
            font-weight: 700;
            color: #1e293b;
            vertical-align: middle;
        }

        .law-desc {
            margin-top: 14px;
            font-size: 1rem;
            line-height: 1.45;
            color: #2d3e50;
            padding-left: 8px;
            border-left: 4px solid #90cdf4;
        }

        .example-icon {
            margin-top: 12px;
            background: #F1F9FE;
            border-radius: 32px;
            padding: 8px 14px;
            font-size: 0.9rem;
            color: #2b6cb0;
        }

        .fun-note {
            background: #e9f4e9;
            border-radius: 40px;
            padding: 16px;
            text-align: center;
            margin-top: 20px;
            font-size: 0.9rem;
            color: #2c5a2e;
        }

        /* 右侧游戏头部 */
        .game-header {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
            flex-wrap: wrap;
            margin-bottom: 20px;
            padding-bottom: 12px;
            border-bottom: 3px dotted #BED6F0;
        }

        .game-title {
            font-size: 1.9rem;
            font-weight: bold;
            background: #EFF3FC;
            padding: 4px 22px;
            border-radius: 50px;
            color: #2b6a9e;
        }

        .score-area {
            background: #eef2fa;
            padding: 8px 20px;
            border-radius: 40px;
            font-weight: bold;
            font-size: 1.2rem;
            color: #1f6392;
        }

        /* 游戏主面板：拖拽配对 (物理定律配对) */
        .gameplay-zone {
            background: #FBF9F2;
            border-radius: 60px;
            padding: 20px 18px;
            margin: 16px 0 8px;
            box-shadow: inset 0 1px 4px #0001, 0 12px 20px rgba(0,0,0,0.05);
        }

        .mission-tip {
            text-align: center;
            background: #D9E9FF;
            border-radius: 50px;
            padding: 10px;
            margin-bottom: 24px;
            font-weight: 600;
            color: #004070;
        }

        /* 可拖拽卡片区 (定律描述块) */
        .drag-cards-area {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 18px;
            margin-bottom: 30px;
            min-height: 140px;
        }

        .drag-card {
            background: linear-gradient(145deg, #FFF6E8, #FFFAF0);
            width: 210px;
            padding: 18px 10px;
            border-radius: 48px;
            text-align: center;
            font-size: 1rem;
            font-weight: 600;
            color: #2c3e4e;
            cursor: grab;
            transition: 0.1s linear;
            box-shadow: 0 8px 0 #cfbc9b;
            border: 1px solid #ffe1b3;
            backdrop-filter: blur(2px);
            line-height: 1.4;
        }

        .drag-card:active {
            cursor: grabbing;
        }

        .drag-card.dragging {
            opacity: 0.4;
            cursor: grabbing;
        }

        /* 放置区域 : 三个定律卡槽 (牛顿一、二、三定律) */
        .drop-slots {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 25px;
            margin: 15px 0 20px;
        }

        .drop-slot {
            background: #FDF7EB;
            width: 240px;
            min-height: 200px;
            border-radius: 48px;
            border: 3px dashed #8db3d4;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            text-align: center;
            transition: all 0.15s;
            padding: 16px 8px;
            box-shadow: inset 0 0 0 2px #FFF9EF, 0 5px 12px rgba(0,0,0,0.05);
        }

        .drop-slot.drag-over {
            background: #E2F0FF;
            border: 3px solid #3b82f6;
            transform: scale(1.01);
        }

        .slot-law-name {
            font-size: 1.5rem;
            font-weight: bold;
            background: #e3ecf5;
            padding: 5px 15px;
            border-radius: 60px;
            margin-bottom: 12px;
            color: #1e4a76;
        }

        .slot-content {
            font-size: 1rem;
            font-weight: 500;
            color: #264e70;
            padding: 8px;
            background: #FFFFFFBB;
            border-radius: 32px;
            width: 90%;
        }

        .slot-filled {
            background: #c7e9c7;
            border-radius: 32px;
            padding: 12px;
            font-size: 0.9rem;
            font-weight: bold;
            color: #2b5e2b;
            width: 100%;
        }

        .feedback-message {
            background: #EFF6FF;
            border-radius: 60px;
            padding: 12px 18px;
            text-align: center;
            font-weight: 500;
            margin: 16px 0 12px;
            color: #005f8c;
        }

        .reset-button {
            background: #FFE2B5;
            border: none;
            padding: 12px 28px;
            border-radius: 50px;
            font-size: 1.1rem;
            font-weight: bold;
            color: #aa6f3c;
            cursor: pointer;
            transition: 0.15s;
            margin: 5px auto 0;
            display: inline-block;
            width: fit-content;
            font-family: inherit;
        }

        .reset-button:active {
            transform: scale(0.96);
        }

        /* 响应式 */
        @media (max-width: 880px) {
            .drag-card { width: 180px; font-size: 0.85rem; padding: 14px 8px; }
            .drop-slot { width: 200px; min-height: 170px; }
            .slot-law-name { font-size: 1.2rem; }
        }

        @media (max-width: 700px) {
            .two-columns { flex-direction: column; }
            .knowledge-side { border-right: none; border-bottom: 3px solid #C0D4E8; }
            .drag-card { width: 160px; }
            .drop-slot { width: 170px; }
        }

        @keyframes correctFlash {
            0% { background-color: #e2f7e2; transform: scale(1); }
            80% { background-color: #b9f6b9; transform: scale(1.02);}
            100% { background-color: #FDF7EB; }
        }

        .correct-animation {
            animation: correctFlash 0.4s ease-in-out;
        }

        .celebrate-glow {
            box-shadow: 0 0 0 4px #ffd966, 0 0 0 8px #ffb347;
        }

        footer {
            font-size: 0.7rem;
            text-align: center;
            color: #8aaec0;
            padding-top: 12px;
        }
    </style>
</head>
<body>

<div class="physics-lab">
    <div class="two-columns">
        <!-- 左侧：高中物理知识点（牛顿三定律）难度中等-->
        <div class="knowledge-side">
            <div class="law-title">📖 牛顿三定律 · 核心精讲</div>
            <div class="law-card">
                <div><span class="law-number">❶</span><span class="law-name">惯性定律</span></div>
                <div class="law-desc">任何物体都要保持匀速直线运动或静止状态，直到外力迫使它改变运动状态为止。 ➜ 物体具有惯性。</div>
                <div class="example-icon">✨ 例子：急刹车时身体前倾，因为身体要保持原来向前运动的状态。</div>
            </div>
            <div class="law-card">
                <div><span class="law-number">❷</span><span class="law-name">加速度定律</span></div>
                <div class="law-desc">物体加速度的大小跟作用力成正比，跟物体的质量成反比，方向与力方向相同。 ➜ F = m·a</div>
                <div class="example-icon">✨ 例子：用相同的力推空购物车比推满的购物车更容易加速。</div>
            </div>
            <div class="law-card">
                <div><span class="law-number">❸</span><span class="law-name">作用力与反作用力定律</span></div>
                <div class="law-desc">两个物体之间的作用力和反作用力总是大小相等、方向相反，作用在同一直线上。</div>
                <div class="example-icon">✨ 例子：火箭升空时，向下喷出气体，气体给火箭向上的推力。</div>
            </div>
            <div class="fun-note">💡 小挑战：将右侧的物理情景描述拖拽到正确的定律槽位中，全部配对成功即可通关！</div>
        </div>

        <!-- 右侧：互动小游戏 拖拽配对 / 拼图风格 -->
        <div class="game-side">
            <div class="game-header">
                <span class="game-title">⚡ 定律实验室 · 拖拽配对</span>
                <span class="score-area">🏆 配对进度: <span id="matchCount">0</span> / 3</span>
            </div>
            <div class="gameplay-zone">
                <div class="mission-tip">
                    🔬 从下方「拖拽」情景卡片，放到对应的牛顿定律区域里！
                </div>

                <!-- 可拖拽卡片池（三个定律的描述卡片，混合打乱）-->
                <div class="drag-cards-area" id="dragContainer">
                    <!-- 动态生成 3 张可拖拽卡片 -->
                </div>

                <!-- 三个放置槽位 (分别对应第一、第二、第三定律) -->
                <div class="drop-slots" id="slotsContainer">
                    <!-- 槽位将用js生成以便绑定事件 -->
                </div>

                <div class="feedback-message" id="gameFeedback">
                    🧪 抓住卡片，拖拽到正确的定律盒子中 ~ 可以复习左边知识点
                </div>
                <div style="display: flex; justify-content: center;">
                    <button class="reset-button" id="resetGameBtn">🔄 重新挑战 / 打乱卡片</button>
                </div>
            </div>
            <footer>✨ 拖拽实验卡片，匹配牛顿三定律！全部配对正确则胜利 ✨</footer>
        </div>
    </div>
</div>

<script>
    // 定义三个定律数据 (包含名称和对应的正确描述，以及描述展示文本)
    const lawsData = [
        { id: 0, lawKey: "first",  lawName: "牛顿第一定律 · 惯性定律", matchText: "物体在不受外力时，保持静止或匀速直线运动。急刹车时身体前倾就是惯性表现。" },
        { id: 1, lawKey: "second", lawName: "牛顿第二定律 · F=ma", matchText: "加速度与力成正比，与质量成反比。推轻车比推重车更容易加速。" },
        { id: 2, lawKey: "third",  lawName: "牛顿第三定律 · 作用力与反作用力", matchText: "两个物体间的作用力和反作用力总是大小相等，方向相反。火箭升空靠反冲。" }
    ];

    // 可拖拽卡片内容 (三个配对文本 + 一个额外干扰项，增加中等难度和可玩性)
    const dragItemsData = [
        { text: "🛑 公交车急刹车时，乘客身体会向前倾斜，因为要保持原来运动状态。", lawMatchId: 0 },   // 配第一定律
        { text: "⚙️ 用同样大小的力，推动空购物车比满载购物车加速度更大。", lawMatchId: 1 },   // 第二定律
        { text: "🚀 火箭向下喷出高温燃气，燃气给火箭向上的反作用力，推动火箭升空。", lawMatchId: 2 },   // 第三定律
        { text: "❓ 汽车刹车后滑行距离与质量有关，质量越大滑行越远（与惯性和摩擦力综合）", lawMatchId: -1 }  // 干扰项
    ];

    // 游戏状态
    let matchedSlots = [false, false, false];   // 索引0:第一定律 1:第二 2:第三
    let remainingDragItems = [];   // 存储未被匹配的拖拽卡片数据
    let nextCardId = 0;
    let currentDragElement = null;
    let currentDragMatchId = null;
    let currentDragObj = null;

    // DOM 元素
    const dragContainer = document.getElementById('dragContainer');
    const slotsContainer = document.getElementById('slotsContainer');
    const matchCountSpan = document.getElementById('matchCount');
    const feedbackDiv = document.getElementById('gameFeedback');
    const resetBtn = document.getElementById('resetGameBtn');

    // 辅助函数显示消息
    function showMessage(msg, isError = false) {
        feedbackDiv.innerHTML = isError ? "⚠️ " + msg : "✨ " + msg;
        if(!isError) {
            setTimeout(() => {
                if(feedbackDiv.innerHTML.includes(msg))
                    feedbackDiv.innerHTML = "💡 继续拖拽卡片，匹配牛顿三定律吧！";
            }, 2000);
        } else {
            setTimeout(() => {
                if(feedbackDiv.innerHTML.includes(msg))
                    feedbackDiv.innerHTML = "💪 再试试看，对照左边知识点！";
            }, 1800);
        }
    }

    // 更新得分UI
    function updateScoreUI() {
        const matchedCount = matchedSlots.filter(v => v === true).length;
        matchCountSpan.innerText = matchedCount + "/3";
        if(matchedCount === 3) {
            showMessage("🎉 太厉害了！完美匹配牛顿三定律！物理学霸就是你！ 🎉");
            feedbackDiv.style.background = "#D4F1D4";
            // 额外撒花效果: 加上闪烁边框
            document.querySelectorAll('.drop-slot').forEach(slot => {
                slot.classList.add('celebrate-glow');
                setTimeout(() => slot.classList.remove('celebrate-glow'), 800);
            });
        } else {
            feedbackDiv.style.background = "#EFF6FF";
        }
    }

    // 清除高亮
    function clearSlotHighlights() {
        document.querySelectorAll('.drop-slot').forEach(slot => {
            slot.classList.remove('drag-over');
        });
    }

    // 创建可拖拽卡片
    function createDragCard(item, itemId) {
        const card = document.createElement('div');
        card.className = 'drag-card';
        card.setAttribute('data-id', itemId);
        card.setAttribute('data-match-id', item.lawMatchId);
        card.setAttribute('data-text', item.text);
        card.innerText = item.text;
        card.setAttribute('draggable', 'true');

        // Drag 事件标准
        card.addEventListener('dragstart', (e) => {
            if (item.matched === true) {
                e.preventDefault();
                showMessage("这个卡片已经配对过了！不能重复拖拽", true);
                return false;
            }
            currentDragElement = card;
            currentDragMatchId = item.lawMatchId;
            currentDragObj = item;
            e.dataTransfer.setData("text/plain", JSON.stringify({ id: itemId, matchId: item.lawMatchId, text: item.text }));
            e.dataTransfer.effectAllowed = "copy";
            card.classList.add('dragging');
        });
        card.addEventListener('dragend', (e) => {
            card.classList.remove('dragging');
            clearSlotHighlights();
            currentDragElement = null;
        });

        // 移动端 touch / click 辅助配对 (双向方案)
        card.addEventListener('click', (e) => {
            e.stopPropagation();
            if (item.matched) return;
            
            if (selectedMoveCard === itemId) {
                selectedMoveCard = null;
                card.style.background = "linear-gradient(145deg, #FFF6E8, #FFFAF0)";
                showMessage("已取消选中", false);
            } else {
                // 清理之前的选中颜色
                document.querySelectorAll('.drag-card').forEach(c => {
                    c.style.background = "linear-gradient(145deg, #FFF6E8, #FFFAF0)";
                });
                selectedMoveCard = itemId;
                card.style.background = "#FFE2B5";
                showMessage("👉 已选中卡片，点击右侧正确的定律小窝放置吧！", false);
            }
        });
        
        return card;
    }

    let selectedMoveCard = null;

    // 构建剩余可拖拽卡片UI
    function rebuildDragArea() {
        dragContainer.innerHTML = '';
        remainingDragItems.forEach(item => {
            if (!item.matched) {
                const cardElem = createDragCard(item, item.id);
                dragContainer.appendChild(cardElem);
                item.domElement = cardElem;
            }
        });
        
        const allMatched = matchedSlots.every(v => v === true);
        if(allMatched) {
            if(remainingDragItems.some(i => !i.matched && i.lawMatchId === -1)) {
                const warnCard = remainingDragItems.find(i => !i.matched && i.lawMatchId === -1);
                if(warnCard && warnCard.domElement) {
                    warnCard.domElement.style.opacity = "0.6";
                    warnCard.domElement.style.cursor = "default";
                    warnCard.domElement.setAttribute('draggable', 'false');
                }
            }
        }
    }

    // 完成配对
    function matchSuccess(slotIndex, dragItem, slotElement) {
        if(matchedSlots[slotIndex]) {
            showMessage("❌ " + lawsData[slotIndex].lawName + " 已经配对过了！不能重复配对", true);
            return false;
        }
        if(dragItem.lawMatchId !== slotIndex) {
            showMessage("❌ 配对错误：“" + dragItem.text.substring(0, 30) + "...” 不属于 " + lawsData[slotIndex].lawName + " , 再看看左边知识点！", true);
            slotElement.classList.add('correct-animation');
            setTimeout(() => slotElement.classList.remove('correct-animation'), 400);
            return false;
        }
        matchedSlots[slotIndex] = true;
        dragItem.matched = true;
        
        const contentDiv = slotElement.querySelector('.slot-content');
        if(contentDiv) {
            contentDiv.innerHTML = '<div class="slot-filled">✅ 已匹配: ' + dragItem.text + '</div>';
            contentDiv.style.background = "#E2F5E2";
        }
        if(dragItem.domElement) {
            dragItem.domElement.remove();
        }
        const idx = remainingDragItems.findIndex(i => i.id === dragItem.id);
        if(idx !== -1) remainingDragItems.splice(idx, 1);
        
        updateScoreUI();
        showMessage("🎉 正确！成功匹配 " + lawsData[slotIndex].lawName + " ！ +1分", false);
        slotElement.classList.add('correct-animation');
        setTimeout(() => slotElement.classList.remove('correct-animation'), 500);
        
        rebuildDragArea();
        if(matchedSlots.every(v => v === true)) {
            showMessage("🏆 恭喜完成所有定律配对！ 牛顿三定律已掌握 🏆", false);
        }
        return true;
    }

    // 初始化或重置游戏
    function initOrResetGame() {
        matchedSlots = [false, false, false];
        remainingDragItems = [];
        nextCardId = 0;
        selectedMoveCard = null;
        dragItemsData.forEach(data => {
            remainingDragItems.push({
                id: nextCardId++,
                text: data.text,
                lawMatchId: data.lawMatchId,
                matched: false,
                domElement: null
            });
        });
        // 打乱顺序
        for (let i = remainingDragItems.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const temp = remainingDragItems[i];
            remainingDragItems[i] = remainingDragItems[j];
            remainingDragItems[j] = temp;
        }
        slotsContainer.innerHTML = '';
        for (let i = 0; i < lawsData.length; i++) {
            const law = lawsData[i];
            const slotDiv = document.createElement('div');
            slotDiv.className = 'drop-slot';
            slotDiv.setAttribute('data-slot-index', i);
            slotDiv.innerHTML = '<div class="slot-law-name">' + law.lawName + '</div><div class="slot-content">🧩 拖拽或点击匹配情景至此</div>';
            
            // 点击槽位配对设计 (完美兼容移端)
            slotDiv.addEventListener('click', () => {
                if (selectedMoveCard !== null) {
                    const dragItemFind = remainingDragItems.find(item => item.id === selectedMoveCard);
                    if (dragItemFind) {
                        const success = matchSuccess(i, dragItemFind, slotDiv);
                        if (success) {
                            selectedMoveCard = null;
                        } else {
                            selectedMoveCard = null;
                            document.querySelectorAll('.drag-card').forEach(c => {
                                c.style.background = "linear-gradient(145deg, #FFF6E8, #FFFAF0)";
                            });
                        }
                    }
                } else {
                    if (matchedSlots[i]) {
                        showMessage("这个定律槽已经完成配对啦~", false);
                    } else {
                        showMessage("💡 先点击上面的任情景卡片，再点击这里进行安置哦", false);
                    }
                }
            });
            
            slotsContainer.appendChild(slotDiv);
        }
        rebuildDragArea();
        updateScoreUI();
        showMessage("游戏已重置！把实验卡片拖拽或点击匹配到牛顿定律吧！✨", false);
        attachSlotEvents();
    }

    // 给槽位添加拖拽事件
    function attachSlotEvents() {
        const slots = document.querySelectorAll('.drop-slot');
        slots.forEach(slot => {
            slot.addEventListener('dragover', handleDragOver);
            slot.addEventListener('drop', handleDrop);
        });
    }

    function handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
        const slot = e.currentTarget;
        if(slot && !slot.classList.contains('drag-over')) {
            clearSlotHighlights();
            slot.classList.add('drag-over');
        }
    }

    function handleDrop(e) {
        e.preventDefault();
        clearSlotHighlights();
        const slot = e.currentTarget;
        const slotIndex = parseInt(slot.getAttribute('data-slot-index'));
        if(isNaN(slotIndex)) return;
        
        let dragData = null;
        if (e.dataTransfer && e.dataTransfer.getData("text/plain")) {
            try {
                dragData = JSON.parse(e.dataTransfer.getData("text/plain"));
            } catch (er) {}
        }
        if(!dragData && currentDragObj) {
            dragData = { id: currentDragObj.id, matchId: currentDragObj.lawMatchId, text: currentDragObj.text };
        }
        if(dragData) {
            const dragItemFind = remainingDragItems.find(item => item.id === dragData.id);
            if(dragItemFind && !dragItemFind.matched) {
                matchSuccess(slotIndex, dragItemFind, slot);
            } else if(dragItemFind && dragItemFind.matched) {
                showMessage("这个卡片已经被使用过了！", true);
            } else {
                showMessage("无效拖拽，请重新拖动卡片", true);
            }
        } else {
            showMessage("👀 请从上方卡片区拖拽卡片", true);
        }
        
        if(currentDragElement) currentDragElement.classList.remove('dragging');
        currentDragElement = null;
        currentDragMatchId = null;
        currentDragObj = null;
    }

    resetBtn.addEventListener('click', () => {
        initOrResetGame();
    });

    initOrResetGame();

    window.addEventListener('dragstart', (e) => {
        if(!e.target.closest('.drag-card')) {
            e.preventDefault();
            return false;
        }
    });
    document.body.addEventListener('dragover', (e) => e.preventDefault());
    document.body.addEventListener('drop', (e) => e.preventDefault());
</script>
</body>
</html>`;
  }

  // Check if it is the customized drag & drop game requested/provided by the user for "10以内连加连减"
  if (name.includes("10以内连加连减")) {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no, viewport-fit=cover">
    <title>数学小乐园 - 认识十以内的数字</title>
    <style>
        * {
            box-sizing: border-box;
            user-select: none; /* 避免拖动时选中文字，但对拖拽图片影响不大，可保留 */
        }

        body {
            margin: 0;
            min-height: 100vh;
            background: linear-gradient(145deg, #f9f3e6 0%, #fff5e8 100%);
            font-family: 'Comic Neue', 'Comic Neue', 'Comic Sans MS', 'Chalkboard SE', 'Poppins', 'Segoe UI Emoji', sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
        }

        /* 主容器 左右结构 响应式 */
        .game-container {
            max-width: 1300px;
            width: 100%;
            background: #FFFEF7;
            border-radius: 64px;
            box-shadow: 0 20px 35px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(255,245,215,0.8);
            overflow: hidden;
            backdrop-filter: blur(0px);
            transition: all 0.2s;
        }

        /* 左右内容区 flex 响应式 */
        .split-layout {
            display: flex;
            flex-wrap: wrap;
        }

        /* 左侧知识点区域 */
        .knowledge-area {
            flex: 1.2;
            min-width: 250px;
            background: #FFFAF0;
            padding: 30px 20px 30px 25px;
            border-right: 3px dashed #FFD89C;
        }

        /* 右侧游戏区 */
        .game-area {
            flex: 2;
            min-width: 300px;
            background: #FFFFFF;
            padding: 25px 20px 30px 20px;
            display: flex;
            flex-direction: column;
        }

        /* 知识点标题 */
        .lesson-title {
            font-size: 2rem;
            font-weight: bold;
            color: #F4A261;
            background: #FFF0DA;
            display: inline-block;
            padding: 5px 20px;
            border-radius: 60px;
            margin-bottom: 25px;
            letter-spacing: 2px;
            box-shadow: 0 4px 8px rgba(0,0,0,0.02);
        }

        .number-card {
            background: white;
            border-radius: 48px;
            padding: 15px 20px;
            margin-bottom: 20px;
            box-shadow: 0 8px 18px rgba(0,0,0,0.05);
            transition: 0.2s;
            border: 1px solid #FFE3B5;
        }

        .number-big {
            font-size: 3.2rem;
            font-weight: bold;
            color: #E76F51;
            display: inline-block;
            width: 70px;
            text-align: center;
            background: #FFF2E2;
            border-radius: 50px;
            margin-right: 20px;
            vertical-align: middle;
        }

        .number-desc {
            display: inline-block;
            font-size: 1.4rem;
            color: #5e4b3c;
            vertical-align: middle;
        }

        .count-item {
            display: inline-flex;
            flex-wrap: wrap;
            gap: 8px;
            margin-top: 12px;
        }

        .fruit-icon {
            font-size: 2rem;
            display: inline-block;
            background: #FEEBC8;
            padding: 5px;
            border-radius: 30px;
            margin-right: 6px;
        }

        .tip-text {
            font-size: 1rem;
            color: #B98C5F;
            margin-top: 20px;
            text-align: center;
            background: #FFF0DA;
            border-radius: 30px;
            padding: 12px;
        }

        /* 游戏标题区 */
        .game-header {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
            flex-wrap: wrap;
            margin-bottom: 20px;
            border-bottom: 2px solid #FFE0B5;
            padding-bottom: 12px;
        }

        .game-title {
            font-size: 1.8rem;
            font-weight: bold;
            color: #F4A261;
            background: #FFF3E8;
            padding: 0 12px;
            border-radius: 30px;
        }

        .score-box {
            font-size: 1.4rem;
            background: #FFEAD2;
            padding: 5px 15px;
            border-radius: 40px;
            font-weight: bold;
            color: #E76F51;
        }

        /* 拼图/拖拽游戏区 */
        .drag-game-wrapper {
            background: #FEF7E9;
            border-radius: 60px;
            padding: 20px;
            margin: 12px 0;
            box-shadow: inset 0 0 0 2px white, 0 8px 20px rgba(0,0,0,0.05);
        }

        .question-area {
            text-align: center;
            background: #FFFAF5;
            border-radius: 56px;
            padding: 20px 12px;
            margin-bottom: 20px;
        }

        .question-text {
            font-size: 2rem;
            font-weight: bold;
            color: #AB6F3F;
        }

        .number-to-match {
            font-size: 4rem;
            background: #FFE3BC;
            display: inline-block;
            padding: 8px 28px;
            border-radius: 80px;
            margin: 10px 0;
            color: #C44B2C;
            box-shadow: 0 5px 0 #DDAA88;
        }

        /* 可拖拽的拼图片区 (选项区) */
        .drag-items {
            display: flex;
            justify-content: center;
            flex-wrap: wrap;
            gap: 18px;
            margin: 20px 0 30px;
            min-height: 110px;
        }

        .drag-card {
            background: #FFEEDD;
            width: 100px;
            padding: 15px 0;
            text-align: center;
            border-radius: 40px;
            font-size: 2.2rem;
            font-weight: bold;
            cursor: grab;
            transition: 0.1s linear;
            box-shadow: 0 6px 0 #D9B48B;
            border: 1px solid #FFD8A5;
            color: #7A4C2C;
        }

        .drag-card:active {
            cursor: grabbing;
        }

        .drag-card.dragging {
            opacity: 0.5;
            cursor: grabbing;
        }

        /* 放置区 (拼图板) 五个槽位 */
        .drop-zones {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 20px;
            margin: 15px 0 25px;
        }

        .drop-slot {
            background: #FFF0DE;
            width: 110px;
            min-height: 120px;
            border-radius: 40px;
            border: 3px dashed #FBC490;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            transition: all 0.1s;
            box-shadow: inset 0 0 0 3px rgba(255,255,200,0.8);
            background-color: #FFF8EE;
        }

        .drop-slot.drag-over {
            background-color: #FFE3BB;
            border: 3px solid #F4A261;
            transform: scale(1.02);
        }

        .slot-number {
            font-size: 2rem;
            font-weight: bold;
            color: #D6894A;
        }

        .slot-label {
            font-size: 0.9rem;
            color: #BB8A60;
            margin-top: 5px;
        }

        .slot-filled {
            font-size: 2.5rem;
            font-weight: bold;
            background: #E9D2B0;
            width: 80%;
            border-radius: 50px;
            text-align: center;
            color: #BE6A42;
        }

        .feedback {
            background: #E2F0E6;
            padding: 10px;
            border-radius: 50px;
            text-align: center;
            font-size: 1.2rem;
            margin-top: 15px;
            color: #558B2F;
            font-weight: bold;
        }

        .reset-btn {
            background: #FCD5A5;
            border: none;
            padding: 12px 24px;
            border-radius: 60px;
            font-size: 1.2rem;
            font-weight: bold;
            color: #B4632E;
            cursor: pointer;
            transition: 0.2s;
            margin-top: 10px;
            align-self: center;
            font-family: inherit;
        }

        .reset-btn:active {
            transform: scale(0.96);
        }

        /* 成功特效简单闪烁 */
        .celebrate {
            animation: bouncePop 0.4s ease-in-out;
        }

        @keyframes bouncePop {
            0% { transform: scale(1); background: #FFE39A; }
            80% { transform: scale(1.05); background: #FFD966; }
            100% { transform: scale(1); background: #FFF0DE; }
        }

        /* 移动端适配 */
        @media (max-width: 780px) {
            .split-layout {
                flex-direction: column;
            }
            .knowledge-area {
                border-right: none;
                border-bottom: 3px dashed #FFD89C;
                padding: 20px;
            }
            .drag-card {
                width: 75px;
                font-size: 1.8rem;
                padding: 10px 0;
            }
            .drop-slot {
                width: 80px;
                min-height: 90px;
            }
            .slot-number {
                font-size: 1.6rem;
            }
            .number-to-match {
                font-size: 3rem;
            }
            .question-text {
                font-size: 1.5rem;
            }
        }

        @media (max-width: 520px) {
            .drag-card {
                width: 65px;
                font-size: 1.5rem;
            }
            .drop-slot {
                width: 70px;
            }
        }

        button {
            background: none;
            border: none;
        }

        footer {
            text-align: center;
            font-size: 0.75rem;
            padding: 12px;
            color: #D4B48C;
        }
    </style>
</head>
<body>

<div class="game-container">
    <div class="split-layout">
        <!-- 左侧知识点区域 -->
        <div class="knowledge-area">
            <div class="lesson-title">📖 数字小课堂</div>
            <div class="number-card">
                <div class="number-big">1</div>
                <div class="number-desc">one · 一个太阳 🌞</div>
                <div class="count-item"><span class="fruit-icon">⭐</span></div>
            </div>
            <div class="number-card">
                <div class="number-big">2</div>
                <div class="number-desc">two · 两只小手 ✋✋</div>
                <div class="count-item"><span class="fruit-icon">🐧</span><span class="fruit-icon">🐧</span></div>
            </div>
            <div class="number-card">
                <div class="number-big">3</div>
                <div class="number-desc">three · 三颗星星 ✨✨✨</div>
                <div class="count-item"><span class="fruit-icon">🍎</span><span class="fruit-icon">🍎</span><span class="fruit-icon">🍎</span></div>
            </div>
            <div class="number-card">
                <div class="number-big">4</div>
                <div class="number-desc">four · 四叶草 🍀🍀🍀🍀</div>
                <div class="count-item"><span class="fruit-icon">🌸</span><span class="fruit-icon">🌸</span><span class="fruit-icon">🌸</span><span class="fruit-icon">🌸</span></div>
            </div>
            <div class="number-card">
                <div class="number-big">5</div>
                <div class="number-desc">five · 五根手指 🖐️</div>
                <div class="count-item"><span class="fruit-icon">🐟</span><span class="fruit-icon">🐟</span><span class="fruit-icon">🐟</span><span class="fruit-icon">🐟</span><span class="fruit-icon">🐟</span></div>
            </div>
            <div class="tip-text">✨ 拖拽右边的小数字方块，放入正确的框框里！✨</div>
        </div>

        <!-- 右侧游戏区：拖拽配对（拼图/配对风格）-->
        <div class="game-area">
            <div class="game-header">
                <span class="game-title">🎮 数字拼图配对</span>
                <span class="score-box">✅ 得分: <span id="scoreCount">0</span> / 5</span>
            </div>
            <div class="drag-game-wrapper">
                <div class="question-area">
                    <div class="question-text">✨ 把数字解救并拖到正确的小方格 ✨</div>
                    <div class="number-to-match" id="currentTargetHint">🎯 目标配对 (1-5)</div>
                </div>

                <!-- 可拖拽的数字卡片 (从1到5，共5个)  -->
                <div class="drag-items" id="dragItemsContainer">
                    <!-- 动态生成 1~5 数字卡片 供拖拽 -->
                </div>

                <!-- 放置区域 共5个槽位，对应数字1~5 -->
                <div class="drop-zones" id="dropZonesContainer">
                    <!-- 动态生成5个放置槽位，分别对应数字1-5 -->
                </div>
                <div class="feedback" id="feedbackMsg">
                    💡 把左边的小数字拖拽到右边相同数字的框里！
                </div>
                <button class="reset-btn" id="resetGameBtn">🔄 重新开始 / 洗牌</button>
            </div>
            <footer>⭐ 拖动数字卡片，放进对应的数字小窝里！全部配对就胜利啦~</footer>
        </div>
    </div>
</div>

<script>
    // ----- 游戏逻辑：拖拽配对 (类似于拼图/连连看混搭) 
    // 预置数字 1 2 3 4 5 (认识十以内，先用1-5，再额外趣味说明)
    // 为了增加丰富度，游戏包含数字1~5，可拓展说明6-10在知识点已体现。
    // 右侧放置区匹配1~5，全部匹配正确即得分完成。
    // 用户从左边拖拽数字卡片放到右侧匹配的放置区，如果数字匹配且放置区为空则成功。
    // 也可以直接点击？但拖拽为主，支持移动端 touch 事件。
    
    // 定义数据
    let draggedItem = null;           // 保存正在拖拽的dom
    let draggedValue = null;          // 拖拽的数字值
    let currentMatches = {            // 记录每个槽位（数字）是否已经配对填满
        1: false,
        2: false,
        3: false,
        4: false,
        5: false
    };
    let score = 0;                    // 正确匹配数量（最多5）
    
    // 拖拽开始时
    function onDragStart(e, value, element) {
        if (currentMatches[value]) {
            // 如果该数字已经被正确匹配过，就不能再拖拽移动（防止重复填充）
            e.preventDefault();
            showFeedback(\`🎉 数字 \${value} 已经配对过啦！很棒！\`, 1500);
            return false;
        }
        draggedItem = element;
        draggedValue = value;
        e.dataTransfer.setData("text/plain", value);
        // 为了移动端 touch 兼容我们另外绑定，但先实现标准drag-drop + 移动端手动模拟
        // 增加样式
        element.classList.add('dragging');
        e.dataTransfer.effectAllowed = "copy";
    }
    
    function onDragEnd(e, element) {
        if(element) element.classList.remove('dragging');
        draggedItem = null;
        draggedValue = null;
        // 清除所有放置区高亮
        document.querySelectorAll('.drop-slot').forEach(slot => {
            slot.classList.remove('drag-over');
        });
    }
    
    // 放置区 drag over
    function onDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
        // 高亮当前悬停区域
        if(e.target.closest('.drop-slot')) {
            let slotDiv = e.target.closest('.drop-slot');
            document.querySelectorAll('.drop-slot').forEach(s => s.classList.remove('drag-over'));
            slotDiv.classList.add('drag-over');
        }
    }
    
    // 放置事件
    function onDrop(e, targetSlotValue) {
        e.preventDefault();
        // 清除高亮
        document.querySelectorAll('.drop-slot').forEach(slot => {
            slot.classList.remove('drag-over');
        });
        
        if (!draggedItem || draggedValue === null) {
            showFeedback("👋 先抓取一个数字方块再放下来哟~", 1000);
            return false;
        }
        
        const targetNumber = targetSlotValue; // 目标槽位代表数字
        
        // 检查该目标槽位是否已经被配对
        if (currentMatches[targetNumber]) {
            showFeedback(\`❌ 数字 \${targetNumber} 的小窝已经填满啦！不能重复放。\`, 1200);
            return false;
        }
        
        // 检查拖拽数字是否匹配槽位数字
        if (draggedValue == targetNumber) {
            // 配对成功！
            if (currentMatches[targetNumber]) return false; //二次保险
            
            // 更新配对状态
            currentMatches[targetNumber] = true;
            score++;
            updateScoreUI();
            
            // 更新放置区的显示: 移除原来占位文字, 显示配对好的数字大图案
            const slotDiv = document.querySelector(\`.drop-slot[data-slot-value='\${targetNumber}']\`);
            if (slotDiv) {
                // 清空内部内容，展示已填充样式
                slotDiv.innerHTML = \`<div class="slot-filled">✔️ \${targetNumber}</div><div class="slot-label">已配对</div>\`;
                slotDiv.style.backgroundColor = "#E9F5DB";
                slotDiv.style.border = "2px solid #A9D68D";
            }
            // 移除拖拽的卡片（代表数字已被使用）
            if (draggedItem && draggedItem.parentNode) {
                draggedItem.remove();
            } else {
                // 如果拖拽元素莫名消失则重新刷新拖拽区
                refreshDragItems();
            }
            
            // 播放胜利反馈
            showFeedback(\`🎉 正确！数字 \${targetNumber} 配对成功！ +1分\`, 1500);
            // 检查是否胜利
            if (score === 5) {
                showFeedback("🏆 太棒啦！你认识了1~5的数字！还可以去左边复习6~10哟 🏆", 3000);
                // 加庆祝特效所有槽位闪烁
                document.querySelectorAll('.drop-slot').forEach(slot => {
                    slot.classList.add('celebrate');
                    setTimeout(() => slot.classList.remove('celebrate'), 600);
                });
            } else {
                // 轻微庆祝当前槽位
                if(slotDiv) slotDiv.classList.add('celebrate');
                setTimeout(() => { if(slotDiv) slotDiv.classList.remove('celebrate'); }, 300);
            }
            
            // 重置拖拽状态
            if(draggedItem) draggedItem.classList.remove('dragging');
            draggedItem = null;
            draggedValue = null;
            
            // 如果所有卡片都被移除（可拖拽卡片全部消失）就不需额外动作
            checkAllCardsGone();
        } else {
            // 配对错误
            showFeedback(\`😲 哎呀！数字 \${draggedValue} 不能放进数字 \${targetNumber} 的家，再试试看～\`, 1300);
            // 错误时闪红一下放置区
            const slotDiv = document.querySelector(\`.drop-slot[data-slot-value='\${targetNumber}']\`);
            if(slotDiv) {
                slotDiv.style.backgroundColor = "#FFE0E0";
                setTimeout(() => { if(slotDiv) slotDiv.style.backgroundColor = "#FFF8EE"; }, 300);
            }
            // 不消除拖拽卡片，保留继续拖拽，但不清除dragItem等，保留拖拽元素可放回？但拖拽未丢失，所以我们不删除卡片，且提示后重置拖拽样式
            if(draggedItem) draggedItem.classList.remove('dragging');
            draggedItem = null;
            draggedValue = null;
        }
        return true;
    }
    
    // 辅助刷新拖拽区（重置时使用） 重建未使用的数字卡片。
    function refreshDragItems() {
        const container = document.getElementById('dragItemsContainer');
        container.innerHTML = '';
        // 根据 currentMatches 未配对的数字创建新的卡片
        for (let i = 1; i <= 5; i++) {
            if (!currentMatches[i]) {
                createDragCard(i, container);
            }
        }
        // 如果没有剩余卡片且分数不到5？正常情况下会全配对，重置时重新创建全部。
        if (container.children.length === 0 && score < 5) {
            // 容错，把所有未配对的重建
            for (let i = 1; i <= 5; i++) {
                if (!currentMatches[i]) createDragCard(i, container);
            }
        }
    }
    
    function createDragCard(num, parent) {
        const card = document.createElement('div');
        card.className = 'drag-card';
        card.setAttribute('draggable', 'true');
        card.innerText = num;
        card.setAttribute('data-value', num);
        // 添加 drag 监听
        card.addEventListener('dragstart', (e) => onDragStart(e, num, card));
        card.addEventListener('dragend', (e) => onDragEnd(e, card));
        card.addEventListener('click', (e) => {
            e.stopPropagation();
            // 如果是移动端或辅助，选中卡片高亮，然后等待点击放置区
            if(selectedMoveCard === num) {
                selectedMoveCard = null;
                card.style.backgroundColor = "#FFEEDD";
                showFeedback("已取消选中", 600);
            } else {
                // 清除别的选中样式
                if(selectedMoveCard !== null) document.querySelectorAll('.drag-card').forEach(c => c.style.backgroundColor = "#FFEEDD");
                selectedMoveCard = num;
                card.style.backgroundColor = "#FFD5A5";
                showFeedback(\`👉 已选中数字 \${num}，再点击对应数字的小窝放置吧！\`, 1500);
            }
        });
        parent.appendChild(card);
    }
    
    let selectedMoveCard = null;   // 移动端或点击辅助配对
    
    // 放置区增加点击配对（用于移动端及桌面辅助）
    function setupSlotClick() {
        document.querySelectorAll('.drop-slot').forEach(slot => {
            slot.removeEventListener('click', slotClickHandler);
            slot.addEventListener('click', slotClickHandler);
        });
    }
    
    function slotClickHandler(e) {
        const slotDiv = e.currentTarget;
        const targetValue = parseInt(slotDiv.getAttribute('data-slot-value'));
        if(selectedMoveCard !== null) {
            // 配对尝试
            const draggedNum = selectedMoveCard;
            if (currentMatches[targetValue]) {
                showFeedback(\`❌ 数字 \${targetValue} 已经配对过了，不可以重复放～\`, 1000);
                selectedMoveCard = null;
                resetCardColor();
                return;
            }
            if (draggedNum === targetValue) {
                // 配对成功逻辑类似drop
                if (currentMatches[targetValue]) return;
                currentMatches[targetValue] = true;
                score++;
                updateScoreUI();
                slotDiv.innerHTML = \`<div class="slot-filled">✔️ \${targetValue}</div><div class="slot-label">已配对</div>\`;
                slotDiv.style.backgroundColor = "#E9F5DB";
                slotDiv.style.border = "2px solid #A9D68D";
                // 删除对应的drag卡片
                const cards = document.querySelectorAll('.drag-card');
                for(let card of cards) {
                    if(parseInt(card.getAttribute('data-value')) === draggedNum) {
                        card.remove();
                        break;
                    }
                }
                showFeedback(\`🎉 正确！数字 \${targetValue} 配对成功！\`, 1200);
                if (score === 5) showFeedback("🏆 完全正确！你已经是数字小英雄！ 🏆", 3000);
                if(slotDiv) slotDiv.classList.add('celebrate');
                setTimeout(() => slotDiv.classList.remove('celebrate'), 300);
                selectedMoveCard = null;
                resetCardColor();
                checkAllCardsGone();
            } else {
                showFeedback(\`❌ 数字 \${draggedNum} 和这个小窝的数字 \${targetValue} 不一样，再试试吧\`, 1000);
                selectedMoveCard = null;
                resetCardColor();
            }
        } else {
            // 普通点击槽位提示
            showFeedback(\`💡 小窝是数字 \${targetValue} 的家，请从左边拖拽或点击数字卡片再点这里哦\`, 1200);
        }
    }
    
    function resetCardColor() {
        document.querySelectorAll('.drag-card').forEach(c => c.style.backgroundColor = "#FFEEDD");
    }
    
    function updateScoreUI() {
        document.getElementById('scoreCount').innerText = \`\${score}\`;
    }
    
    function showFeedback(msg, time=1800) {
        const fb = document.getElementById('feedbackMsg');
        fb.innerHTML = msg;
        setTimeout(() => {
            if(fb.innerHTML === msg) {
                if(score===5) fb.innerHTML = "🎉 恭喜通关！刷新或重置继续挑战 🎉";
                else fb.innerHTML = "💪 把剩余的数字拖拽/点击配对到正确的小窝吧！";
            }
        }, time);
    }
    
    function resetGame() {
        // 重置配对记录
        currentMatches = {1:false,2:false,3:false,4:false,5:false};
        score = 0;
        updateScoreUI();
        // 重置所有槽位UI
        const container = document.getElementById('dropZonesContainer');
        container.innerHTML = '';
        for(let i=1;i<=5;i++) {
            const slot = document.createElement('div');
            slot.className = 'drop-slot';
            slot.setAttribute('data-slot-value', i);
            slot.innerHTML = \`<div class="slot-number">\${i}</div><div class="slot-label">数字小窝</div>\`;
            slot.style.backgroundColor = "#FFF8EE";
            slot.style.border = "3px dashed #FBC490";
            container.appendChild(slot);
        }
        setupSlotClick();
        // 重建drag卡片
        const dragContainer = document.getElementById('dragItemsContainer');
        dragContainer.innerHTML = '';
        for(let i=1;i<=5;i++) {
            createDragCard(i, dragContainer);
        }
        selectedMoveCard = null;
        showFeedback("✨ 游戏已重置，来拖拖数字配对玩吧 ✨", 1800);
    }
    
    function checkAllCardsGone() {
        const remaining = document.querySelectorAll('.drag-card').length;
        if(remaining===0 && score<5){
            // 容错，如果剩余0但分数不够说明bug，重置未配对卡片
            refreshDragItems();
        }
    }
    
    // 初始化放置区，并添加事件监听drag&drop
    function initGame() {
        resetGame(); // 直接初始化重置
        
        // 全局drag over 监听
        const dropZones = document.getElementById('dropZonesContainer');
        dropZones.addEventListener('dragover', onDragOver);
        dropZones.addEventListener('drop', (e) => {
            e.preventDefault();
            const slot = e.target.closest('.drop-slot');
            if(slot) {
                const slotVal = parseInt(slot.getAttribute('data-slot-value'));
                onDrop(e, slotVal);
            }
        });
        document.body.addEventListener('dragover', (e) => e.preventDefault());
        document.body.addEventListener('drop', (e) => e.preventDefault());
        
        document.getElementById('resetGameBtn').addEventListener('click', () => resetGame());
    }
    
    initGame();
</script>
</body>
</html>`;
  }

  // Check if it is the customized drag & drop game requested/provided by the user
  if (name.includes("1-5的认识") || name.includes("0的认识") || name.includes("10以内数的认识与加减")) {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no, viewport-fit=cover">
    <title>数学小乐园 - 认识十以内的数字</title>
    <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js"></script>
    <style>
        * {
            box-sizing: border-box;
            user-select: none;
        }

        body {
            margin: 0;
            min-height: 100vh;
            background: linear-gradient(145deg, #f0fdf4 0%, #f7fbf8 100%);
            font-family: 'Comic Neue', 'Comic Sans MS', 'Chalkboard SE', 'Poppins', 'Segoe UI Emoji', sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 16px;
        }

        .game-container {
            max-width: 1000px;
            width: 100%;
            background: #FFFEF7;
            border-radius: 40px;
            box-shadow: 0 15px 30px rgba(74, 114, 81, 0.1), 0 0 0 1px rgba(220, 245, 225, 0.8);
            overflow: hidden;
            transition: all 0.2s;
            border: 4px solid #c3e2c6;
        }

        .split-layout {
            display: flex;
            flex-wrap: wrap;
        }

        .knowledge-area {
            flex: 1.1;
            min-width: 280px;
            background: #FFFBF0;
            padding: 24px;
            border-right: 3px dashed #C3E2C6;
        }

        .game-area {
            flex: 1.4;
            min-width: 300px;
            background: #FFFFFF;
            padding: 24px;
            display: flex;
            flex-direction: column;
        }

        .lesson-title {
            font-size: 1.6rem;
            font-weight: bold;
            color: #2e7d32;
            background: #e8f5e9;
            display: inline-block;
            padding: 6px 18px;
            border-radius: 30px;
            margin-bottom: 20px;
            letter-spacing: 1px;
            border: 2px solid #a5d6a7;
        }

        .number-card {
            background: white;
            border-radius: 20px;
            padding: 10px 15px;
            margin-bottom: 12px;
            box-shadow: 0 4px 10px rgba(0,0,0,0.03);
            border: 1px solid #e8f5e9;
            display: flex;
            align-items: center;
            gap: 15px;
        }

        .number-big {
            font-size: 2.2rem;
            font-weight: bold;
            color: #2e7d32;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 50px;
            height: 50px;
            background: #e8f5e9;
            border-radius: 50%;
            shrink: 0;
        }

        .number-desc {
            font-size: 1.1rem;
            color: #2e7d32;
            font-weight: bold;
        }

        .count-item {
            display: inline-flex;
            gap: 4px;
        }

        .fruit-icon {
            font-size: 1.5rem;
        }

        .tip-text {
            font-size: 0.95rem;
            color: #558b2f;
            margin-top: 15px;
            text-align: center;
            background: #f1f8e9;
            border-radius: 20px;
            padding: 10px;
            border: 1px dashed #c5e1a5;
        }

        .game-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            border-bottom: 2px solid #e8f5e9;
            padding-bottom: 10px;
        }

        .game-title {
            font-size: 1.4rem;
            font-weight: bold;
            color: #2e7d32;
        }

        .score-box {
            font-size: 1.1rem;
            background: #e8f5e9;
            padding: 4px 12px;
            border-radius: 20px;
            font-weight: bold;
            color: #2e7d32;
        }

        .drag-game-wrapper {
            background: #f9fbf9;
            border-radius: 30px;
            padding: 16px;
            border: 2px solid #e8f5e9;
        }

        .question-area {
            text-align: center;
            background: white;
            border-radius: 20px;
            padding: 16px;
            margin-bottom: 16px;
            border: 1px solid #f1f8e9;
        }

        .question-text {
            font-size: 1.2rem;
            font-weight: bold;
            color: #33691e;
        }

        .number-to-match {
            font-size: 2.2rem;
            background: #e8f5e9;
            display: inline-block;
            padding: 6px 20px;
            border-radius: 30px;
            margin: 10px 0;
            color: #2e7d32;
            font-weight: bold;
        }

        .drag-items {
            display: flex;
            justify-content: center;
            flex-wrap: wrap;
            gap: 12px;
            margin: 15px 0;
            min-height: 80px;
        }

        .drag-card {
            background: #fff3e0;
            width: 70px;
            height: 70px;
            line-height: 70px;
            text-align: center;
            border-radius: 50%;
            font-size: 1.8rem;
            font-weight: bold;
            cursor: grab;
            transition: all 0.2s;
            box-shadow: 0 4px 0 #ffe0b2;
            border: 2px solid #ffe0b2;
            color: #e65100;
        }

        .drag-card:active {
            cursor: grabbing;
        }

        .drag-card.dragging {
            opacity: 0.5;
        }

        .drop-zones {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 12px;
            margin: 15px 0;
        }

        .drop-slot {
            background: #f1f8e9;
            width: 80px;
            min-height: 90px;
            border-radius: 20px;
            border: 3px dashed #a5d6a7;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            transition: all 0.1s;
        }

        .drop-slot.drag-over {
            background-color: #e8f5e9;
            border: 3px solid #2e7d32;
            transform: scale(1.05);
        }

        .slot-number {
            font-size: 1.5rem;
            font-weight: bold;
            color: #2e7d32;
        }

        .slot-label {
            font-size: 0.75rem;
            color: #558b2f;
        }

        .slot-filled {
            font-size: 1.8rem;
            font-weight: bold;
            background: #c8e6c9;
            width: 80%;
            border-radius: 50%;
            text-align: center;
            color: #1b5e20;
            height: 60px;
            line-height: 60px;
        }

        .feedback {
            background: #e8f5e9;
            padding: 8px;
            border-radius: 20px;
            text-align: center;
            font-size: 1.05rem;
            margin-top: 12px;
            color: #2e7d32;
            font-weight: bold;
            border: 1px solid #c8e6c9;
        }

        .reset-btn {
            background: #81c784;
            border: none;
            padding: 10px 20px;
            border-radius: 30px;
            font-size: 1.1rem;
            font-weight: bold;
            color: white;
            cursor: pointer;
            transition: 0.2s;
            margin-top: 10px;
            align-self: center;
            box-shadow: 0 4px 0 #4caf50;
        }

        .reset-btn:active {
            transform: scale(0.96);
            box-shadow: 0 1px 0 #4caf50;
        }

        .celebrate {
            animation: bouncePop 0.4s ease-in-out;
        }

        @keyframes bouncePop {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
        }

        @media (max-width: 768px) {
            .split-layout {
                flex-direction: column;
            }
            .knowledge-area {
                border-right: none;
                border-bottom: 3px dashed #c3e2c6;
            }
            .drag-card {
                width: 60px;
                height: 60px;
                line-height: 60px;
                font-size: 1.5rem;
            }
            .drop-slot {
                width: 70px;
                min-height: 80px;
            }
        }
    </style>
</head>
<body>

<div class="game-container">
    <div class="split-layout">
        <!-- 左侧知识点讲解 -->
        <div class="knowledge-area">
            <div class="lesson-title">📖 趣味十以内</div>
            <div class="number-card">
                <div class="number-big">1</div>
                <div>
                   <div class="number-desc">one · 一个太阳 🌞</div>
                   <div class="count-item"><span class="fruit-icon">⭐</span></div>
                </div>
            </div>
            <div class="number-card">
                <div class="number-big">2</div>
                <div>
                   <div class="number-desc">two · 两只小手 ✋✋</div>
                   <div class="count-item"><span class="fruit-icon">🐧</span><span class="fruit-icon">🐧</span></div>
                </div>
            </div>
            <div class="number-card">
                <div class="number-big">3</div>
                <div>
                   <div class="number-desc">three · 三颗星星 ✨✨✨</div>
                   <div class="count-item"><span class="fruit-icon">🍎</span><span class="fruit-icon">🍎</span><span class="fruit-icon">🍎</span></div>
                </div>
            </div>
            <div class="number-card">
                <div class="number-big">4</div>
                <div>
                   <div class="number-desc">four · 四个叶子 🍀</div>
                   <div class="count-item"><span class="fruit-icon">🌸</span><span class="fruit-icon">🌸</span><span class="fruit-icon">🌸</span><span class="fruit-icon">🌸</span></div>
                </div>
            </div>
            <div class="number-card">
                <div class="number-big">5</div>
                <div>
                   <div class="number-desc">five · 五个手指 🖐️</div>
                   <div class="count-item"><span class="fruit-icon">🐟</span><span class="fruit-icon">🐟</span><span class="fruit-icon">🐟</span><span class="fruit-icon">🐟</span><span class="fruit-icon">🐟</span></div>
                </div>
            </div>
            <div class="tip-text">✨ 拖动右侧的数字，放进左侧相同的数字小窝里！✨</div>
        </div>

        <!-- 右侧拖拽及点选配对游戏 -->
        <div class="game-area">
            <div class="game-header">
                <span class="game-title">🎮 关卡拼图配对</span>
                <span class="score-box">已过关: <span id="scoreCount">0</span> / 5</span>
            </div>
            <div class="drag-game-wrapper">
                <div class="question-area">
                    <div class="question-text">✨ 把数字宝宝送回家 ✨</div>
                    <div class="number-to-match">认识 1~5 🌟</div>
                </div>

                <!-- 可拖拽列表 -->
                <div class="drag-items" id="dragItemsContainer"></div>

                <!-- 目标槽位 -->
                <div class="drop-zones" id="dropZonesContainer"></div>
                
                <div class="feedback" id="feedbackMsg">
                    💡 拖动数字到对应的小巢，移动端可以直接点击卡片再点小巢进行放置！
                </div>
                <button class="reset-btn" id="resetGameBtn">🔄 重新排列</button>
            </div>
        </div>
    </div>
</div>

<script>
    let draggedItem = null;
    let draggedValue = null;
    let selectedMoveCard = null;
    let score = 0;
    let currentMatches = { 1: false, 2: false, 3: false, 4: false, 5: false };

    function onDragStart(e, value, element) {
        if (currentMatches[value]) {
            e.preventDefault();
            return false;
        }
        draggedItem = element;
        draggedValue = value;
        e.dataTransfer.setData("text/plain", value);
        element.classList.add('dragging');
    }

    function onDragEnd(e, element) {
        if(element) element.classList.remove('dragging');
    }

    function onDragOver(e) {
        e.preventDefault();
        const slot = e.target.closest('.drop-slot');
        if(slot) slot.classList.add('drag-over');
    }

    function onDrop(e, targetValue) {
        e.preventDefault();
        document.querySelectorAll('.drop-slot').forEach(s => s.classList.remove('drag-over'));
        
        if (draggedValue == targetValue) {
            handleSuccess(targetValue);
        } else {
            handleFailure(targetValue);
        }
    }

    function handleSuccess(targetValue) {
        if (currentMatches[targetValue]) return;
        currentMatches[targetValue] = true;
        score++;
        document.getElementById('scoreCount').innerText = score;
        
        const slot = document.querySelector(\`.drop-slot[data-slot-value="\${targetValue}"]\`);
        slot.innerHTML = \`<div class="slot-filled">\${targetValue}</div>\`;
        slot.style.backgroundColor = "#e8f5e9";
        slot.style.borderColor = "#4caf50";
        slot.classList.add('celebrate');
        
        const card = document.querySelector(\`.drag-card[data-value="\${targetValue}"]\`);
        if(card) card.remove();

        // confetti burst
        confetti({
            particleCount: 80,
            spread: 50,
            origin: { y: 0.8 }
        });

        document.getElementById('feedbackMsg').innerText = "🎉 答对啦！太棒了！";
        
        if (score === 5) {
            document.getElementById('feedbackMsg').innerText = "🏆 哇！你已经认识了数字1-5！你是数学小天才！";
        }
    }

    function handleFailure(targetValue) {
        document.getElementById('feedbackMsg').innerText = "❌ 哎呀，不小心放错小窝了，再试试？";
        const slot = document.querySelector(\`.drop-slot[data-slot-value="\${targetValue}"]\`);
        if (slot) {
            slot.style.backgroundColor = "#ffebee";
            setTimeout(() => {
                slot.style.backgroundColor = "#f1f8e9";
            }, 500);
        }
    }

    function createDragCard(num, parent) {
        const card = document.createElement('div');
        card.className = 'drag-card';
        card.setAttribute('draggable', 'true');
        card.setAttribute('data-value', num);
        card.innerText = num;
        
        card.addEventListener('dragstart', (e) => onDragStart(e, num, card));
        card.addEventListener('dragend', (e) => onDragEnd(e, card));
        
        card.addEventListener('click', () => {
            if (selectedMoveCard === num) {
                selectedMoveCard = null;
                card.style.backgroundColor = "#fff3e0";
            } else {
                document.querySelectorAll('.drag-card').forEach(c => c.style.backgroundColor = "#fff3e0");
                selectedMoveCard = num;
                card.style.backgroundColor = "#ffe0b2";
            }
        });
        parent.appendChild(card);
    }

    function resetGame() {
        score = 0;
        selectedMoveCard = null;
        currentMatches = { 1: false, 2: false, 3: false, 4: false, 5: false };
        document.getElementById('scoreCount').innerText = "0";
        document.getElementById('feedbackMsg').innerText = "💡 拖拽数字卡片放入正确小窝中吧！";

        const dropContainer = document.getElementById('dropZonesContainer');
        dropContainer.innerHTML = '';
        for(let i = 1; i <= 5; i++) {
            const slot = document.createElement('div');
            slot.className = 'drop-slot';
            slot.setAttribute('data-slot-value', i);
            slot.innerHTML = \`<div class="slot-number">\${i}</div><div class="slot-label">小窝</div>\`;
            dropContainer.appendChild(slot);
        }

        const dragContainer = document.getElementById('dragItemsContainer');
        dragContainer.innerHTML = '';
        // shuffle
        const nums = [1, 2, 3, 4, 5].sort(() => Math.random() - 0.5);
        nums.forEach(n => createDragCard(n, dragContainer));

        // Click selection helper for tablets/mobile touch devices
        document.querySelectorAll('.drop-slot').forEach(slot => {
            slot.addEventListener('click', () => {
                const targetVal = parseInt(slot.getAttribute('data-slot-value'));
                if (selectedMoveCard !== null) {
                    if (selectedMoveCard === targetVal) {
                        handleSuccess(targetVal);
                        selectedMoveCard = null;
                    } else {
                        handleFailure(targetVal);
                        selectedMoveCard = null;
                        document.querySelectorAll('.drag-card').forEach(c => c.style.backgroundColor = "#fff3e0");
                    }
                }
            });
        });
    }

    // Init
    const dropZones = document.getElementById('dropZonesContainer');
    dropZones.addEventListener('dragover', onDragOver);
    dropZones.addEventListener('drop', (e) => {
        const slot = e.target.closest('.drop-slot');
        if (slot) {
            const targetVal = parseInt(slot.getAttribute('data-slot-value'));
            onDrop(e, targetVal);
        }
    });

    document.getElementById('resetGameBtn').addEventListener('click', resetGame);
    resetGame();
</script>
</body>
</html>`;
  }

  // Fallback / Other lesson contents - Highly dynamic and playful
  let cardColor = "#effbf0"; // Default light green
  let accentColor = "#4caf50";
  let textColor = "#2e7d32";
  let bgTheme = "from-emerald-50 to-teal-50";
  let avatar = "🦉 聪聪猫头鹰";
  let explanation = "把这个难懂的知识变好玩！跟着我一起探索数学的奥秘吧！";
  let puzzleText = "";
  let choices: string[][] = [];
  let correctAnswers: number[] = [];

  // Categorize
  if (name.includes("加") || name.includes("减")) {
    cardColor = "#f0f7ff"; // Blue
    accentColor = "#2196f3";
    textColor = "#1565c0";
    bgTheme = "from-sky-50 to-blue-50";
    avatar = "🦁 奔跑的小狮子";
    explanation = "加法就像是把好朋友拉手聚在一起，减法就像是分苹果，吃掉一个就减少一个哦！";
    puzzleText = "小狮子有 8 个红苹果，小松鼠送给他 5 个，现在一共有多少个红苹果呢？";
    choices = [["11 个", "12 个", "13 个", "14 个"], ["能凑十", "两位数", "单数", "整十"]];
    correctAnswers = [2, 0];
  } else if (name.includes("乘") || name.includes("除") || name.includes("商") || name.includes("口诀")) {
    cardColor = "#fffbe6"; // Yellow
    accentColor = "#ffb300";
    textColor = "#b78103";
    bgTheme = "from-amber-50 to-orange-50";
    avatar = "🦊 机智的小狐狸";
    explanation = "乘法是加法的魔法传送门（快速连加），除法是把宝贝公平地分装在不同的宝箱里！";
    puzzleText = "如果 3 只小猴子，每只都摘了 6 个香蕉，他们一共摘了多少个香蕉？口诀是什么？";
    choices = [["15 个 (三五十五)", "18 个 (三六十八)", "9 个 (三三得九)", "12 个 (三四十二)"], ["乘数", "因数", "差", "和"]];
    correctAnswers = [1, 1];
  } else if (name.includes("长方形") || name.includes("正方形") || name.includes("圆") || name.includes("面") || name.includes("周长") || name.includes("角") || name.includes("线") || name.includes("梯形") || name.includes("三角")) {
    cardColor = "#f9f0ff"; // Purple
    accentColor = "#9c27b0";
    textColor = "#6a1b9a";
    bgTheme = "from-purple-50 to-indigo-50";
    avatar = "🦚 爱美的小孔雀";
    explanation = "世界上所有的漂亮的图案都是由点、线、面拼出来的哦！每一个形状都有它神奇的魔法密码（公式）！";
    puzzleText = "一个四边形，对边平行且相等，并且四个角都是直角，这是一个什么形状？";
    choices = [["正三角形", "长方形", "梯形", "圆形"], ["180 度", "90 度", "360 度", "0 度"]];
    correctAnswers = [1, 1];
  } else if (name.includes("数") || name.includes("分") || name.includes("百分") || name.includes("小")) {
    cardColor = "#ebfffa"; // Teal
    accentColor = "#00bfa5";
    textColor = "#00796b";
    bgTheme = "from-teal-50 to-cyan-50";
    avatar = "🐬 聪明的小海豚";
    explanation = "数有不同的面孔表现（整数、分数、小数、百分数），但只要理解它的‘份数’，你就能轻松看穿它们！";
    puzzleText = "把一块美味巨大的生日蛋糕平均分成 4 份，小明吃了其中 1 份，他吃了这块蛋糕的几分之几呢？换成小数是多少呢？";
    choices = [["二分之一 (0.5)", "四分之一 (0.25)", "三分之一 (0.33)", "十分之一 (0.1)"], ["1 份", "0.25", "2 份", "4 份"]];
    correctAnswers = [1, 1];
  } else {
    // Other topics (Statistics, Synthesis etc)
    cardColor = "#fff0f2"; // Pink
    accentColor = "#ff4081";
    textColor = "#c2185b";
    bgTheme = "from-rose-50 to-pink-50";
    avatar = "🐼 喜欢思考的大熊猫";
    explanation = "观察数据可以预测未来，开动脑筋解决复杂的实际问题，你就是最棒的一线数学小侦探！";
    puzzleText = "森林里举行跑步比赛，小兔前面有 3 只小动物，后面有 4 只。一共有多少只小动物参加比赛？";
    choices = [["7 只", "8 只", "9 只", "6 只"], ["第一名", "排队问题", "统计表", "可能性"]];
    correctAnswers = [1, 1];
  }

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${name} - 数学轻松预学小课堂</title>
  <!-- Tailwind for design in child dynamically loaded inside main frame -->
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@300..700&family=Noto+Sans+SC:wght@300;400;500;700&display=swap" rel="stylesheet">
  <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js"></script>
  <style>
    body {
      font-family: 'Fredoka', 'Noto Sans SC', sans-serif;
      margin: 0;
      padding: 16px;
    }
  </style>
</head>
<body class="bg-gradient-to-b ${bgTheme} min-h-screen">
  <div class="max-w-3xl mx-auto space-y-6">
    <!-- Header -->
    <div class="bg-white rounded-3xl p-6 shadow-xs border border-emerald-100/40 flex flex-col md:flex-row items-center gap-6">
      <div class="text-5xl select-none animate-bounce">${avatar.split(" ")[0]}</div>
      <div class="flex-1 text-center md:text-left">
        <span class="inline-block bg-[${accentColor}]/10 text-[${textColor}] text-xs px-3 py-1 rounded-full font-bold mb-2">
          🌟 核心知识点预学
        </span>
        <h1 class="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">${name}</h1>
        <p class="text-sm text-slate-500 mt-1">${avatar.split(" ")[1]}为你推荐的重点</p>
      </div>
    </div>

    <!-- Lesson Explanation -->
    <div class="bg-white rounded-3xl p-6 shadow-xs border border-slate-100 space-y-3">
      <div class="flex items-center gap-2 border-b border-slate-100 pb-3">
        <span class="text-xl">💡</span>
        <h2 class="text-lg font-bold text-slate-800">趣味小课堂</h2>
      </div>
      <div class="p-4 rounded-2xl bg-[${cardColor}]/35 border border-dashed border-[${accentColor}] text-slate-700 leading-relaxed text-sm md:text-base space-y-3">
        <p class="font-bold text-[${textColor}]">【我的重点秘籍】</p>
        <p>${explanation}</p>
        <p class="text-slate-500 text-xs md:text-sm mt-3">建议在随堂草稿小本子上画一画、摆一摆，把冷冰冰抽象的算式或名词变成美味的水果、图形，不仅更好玩还很容易得出正确答案噢！</p>
      </div>
    </div>

    <!-- Playground Practice -->
    <div class="bg-white rounded-3xl p-6 shadow-xs border border-slate-100 space-y-6">
      <div class="flex items-center justify-between border-b border-slate-100 pb-3 animate-fade-in">
        <div class="flex items-center gap-2">
          <span class="text-xl">✏️</span>
          <h2 class="text-lg font-bold text-slate-800">趣味金牌闯关</h2>
        </div>
        <span class="text-xs bg-amber-100 text-amber-800 px-3 py-1 rounded-full font-bold">精选2题 🏅</span>
      </div>

      <!-- Q1 -->
      <div class="space-y-3">
        <p class="font-bold text-slate-800 text-sm md:text-base flex items-start gap-1">
          <span class="bg-[${accentColor}] text-white text-xs w-5 h-5 rounded-full flex items-center justify-center shrink-0">1</span>
          <span>${puzzleText}</span>
        </p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3" id="q1-box">
          ${choices[0].map((choice, i) => `
            <button onclick="checkAnswer(1, ${i}, ${correctAnswers[0]})" id="q1-btn-${i}" class="w-full text-left p-3.5 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 transition-all text-sm text-slate-700 cursor-pointer flex items-center justify-between font-medium">
              <span>${choice}</span>
              <span id="q1-indicator-${i}" class="text-lg"></span>
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Q2 -->
      <div class="space-y-3 pt-4 border-t border-slate-100">
        <p class="font-bold text-slate-800 text-sm md:text-base flex items-start gap-1">
          <span class="bg-[${accentColor}] text-white text-xs w-5 h-5 rounded-full flex items-center justify-center shrink-0">2</span>
          <span>与该概念紧密关联的基础数学属性是哪个？</span>
        </p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3" id="q2-box">
          ${choices[1].map((choice, i) => `
            <button onclick="checkAnswer(2, ${i}, ${correctAnswers[1]})" id="q2-btn-${i}" class="w-full text-left p-3.5 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 transition-all text-sm text-slate-700 cursor-pointer flex items-center justify-between font-medium">
              <span>${choice}</span>
              <span id="q2-indicator-${i}" class="text-lg"></span>
            </button>
          `).join('')}
        </div>
      </div>
    </div>
  </div>

  <script>
    const score = { q1: false, q2: false };
    
    function checkAnswer(questionNum, choiceIndex, correctIndex) {
      const isCorrect = choiceIndex === correctIndex;
      const key = 'q' + questionNum;
      
      if (isCorrect) score[key] = true;
      
      // styles reset
      for (let i = 0; i < 4; i++) {
        const btn = document.getElementById(key + '-btn-' + i);
        const indicator = document.getElementById(key + '-indicator-' + i);
        if (btn) {
          btn.className = "w-full text-left p-3.5 rounded-2xl border border-slate-100 bg-slate-50/50 transition-all text-sm text-slate-700 font-medium";
          indicator.innerText = "";
        }
      }
      
      const currentBtn = document.getElementById(key + '-btn-' + choiceIndex);
      const currentIndicator = document.getElementById(key + '-indicator-' + choiceIndex);
      
      if (isCorrect) {
        currentBtn.className = "w-full text-left p-3.5 rounded-2xl border-2 border-emerald-500 bg-emerald-50 text-emerald-800 font-bold transition-all text-sm flex items-center justify-between shadow-xs";
        currentIndicator.innerHTML = "🎉 正确";
        
        if (score.q1 && score.q2) {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
        }
      } else {
        currentBtn.className = "w-full text-left p-3.5 rounded-2xl border-2 border-rose-500 bg-rose-50 text-rose-800 font-bold transition-all text-sm flex items-center justify-between shadow-xs";
        currentIndicator.innerHTML = "❌ 放松再做做";
      }
    }
  </script>
</body>
</html>`;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Render playful html lessons dynamically for any math capability
  app.get("/knowledge/:name.html", (req, res) => {
    try {
      const decodedName = decodeURIComponent(req.params.name);
      const htmlContent = generateKnowledgeHtml(decodedName);
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.send(htmlContent);
    } catch (e) {
      console.error("Failed to decode or generate lesson HTML content", e);
      res.status(500).send("<h3>页面加载失败。请重试</h3>");
    }
  });

  // Vite setups
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
