class Game2048 {
    constructor(id, aiId) {
        this.id = id;
        this.aiId = aiId;
        this.board = Array(4).fill().map(() => Array(4).fill(0));
        this.score = 0;
        this.maxTile = 2;
        this.gameOver = false;
        this.won = false;
        this.continueAfterWin = false;
        this.aiMode = false;
        this.aiThinking = false;
        
        this.init();
    }
    
    init() {
        this.createBoard();
        this.addNewTile();
        this.addNewTile();
        this.setupEventListeners();
        this.render();
    }
    
    createBoard() {
        const gameBoard = document.getElementById(`game-board-${this.id}`);
        gameBoard.innerHTML = '';
        
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                const tile = document.createElement('div');
                tile.className = 'tile';
                tile.dataset.row = i;
                tile.dataset.col = j;
                gameBoard.appendChild(tile);
            }
        }
    }
    
    setupEventListeners() {
        // AI按钮事件
        document.getElementById(`ai-btn-${this.id}`).addEventListener('click', () => {
            if (this.aiMode) {
                this.stopAI();
            } else {
                this.startAI();
            }
        });
        
        document.getElementById(`new-game-btn-${this.id}`).addEventListener('click', () => {
            this.newGame();
        });
    }
    
    moveLeft() {
        const oldBoard = JSON.stringify(this.board);
        for (let i = 0; i < 4; i++) {
            const newRow = this.board[i].filter(cell => cell !== 0);
            for (let j = 0; j < newRow.length - 1; j++) {
                if (newRow[j] === newRow[j + 1]) {
                    newRow[j] *= 2;
                    this.score += newRow[j];
                    newRow.splice(j + 1, 1);
                }
            }
            while (newRow.length < 4) {
                newRow.push(0);
            }
            this.board[i] = newRow;
        }
        return oldBoard !== JSON.stringify(this.board);
    }
    
    moveRight() {
        const oldBoard = JSON.stringify(this.board);
        for (let i = 0; i < 4; i++) {
            const newRow = this.board[i].filter(cell => cell !== 0);
            for (let j = newRow.length - 1; j > 0; j--) {
                if (newRow[j] === newRow[j - 1]) {
                    newRow[j] *= 2;
                    this.score += newRow[j];
                    newRow.splice(j - 1, 1);
                    j--;
                }
            }
            while (newRow.length < 4) {
                newRow.unshift(0);
            }
            this.board[i] = newRow;
        }
        return oldBoard !== JSON.stringify(this.board);
    }
    
    moveUp() {
        const oldBoard = JSON.stringify(this.board);
        for (let j = 0; j < 4; j++) {
            const col = this.board.map(row => row[j]);
            const newCol = col.filter(cell => cell !== 0);
            for (let i = 0; i < newCol.length - 1; i++) {
                if (newCol[i] === newCol[i + 1]) {
                    newCol[i] *= 2;
                    this.score += newCol[i];
                    newCol.splice(i + 1, 1);
                }
            }
            while (newCol.length < 4) {
                newCol.push(0);
            }
            for (let i = 0; i < 4; i++) {
                this.board[i][j] = newCol[i];
            }
        }
        return oldBoard !== JSON.stringify(this.board);
    }
    
    moveDown() {
        const oldBoard = JSON.stringify(this.board);
        for (let j = 0; j < 4; j++) {
            const col = this.board.map(row => row[j]);
            const newCol = col.filter(cell => cell !== 0);
            for (let i = newCol.length - 1; i > 0; i--) {
                if (newCol[i] === newCol[i - 1]) {
                    newCol[i] *= 2;
                    this.score += newCol[i];
                    newCol.splice(i - 1, 1);
                    i--;
                }
            }
            while (newCol.length < 4) {
                newCol.unshift(0);
            }
            for (let i = 0; i < 4; i++) {
                this.board[i][j] = newCol[i];
            }
        }
        return oldBoard !== JSON.stringify(this.board);
    }
    

    
    addNewTile() {
        const emptyCells = [];
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (this.board[i][j] === 0) {
                    emptyCells.push({row: i, col: j});
                }
            }
        }
        
        if (emptyCells.length > 0) {
            const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            this.board[randomCell.row][randomCell.col] = Math.random() < 0.9 ? 2 : 4;
        }
    }
    
    render() {
        const tiles = document.querySelectorAll(`#game-board-${this.id} .tile`);
        
        tiles.forEach(tile => {
            const row = parseInt(tile.dataset.row);
            const col = parseInt(tile.dataset.col);
            const value = this.board[row][col];
            
            tile.textContent = value || '';
            tile.dataset.value = value || '';
            
            if (value !== 0) {
                tile.style.display = 'flex';
                if (value > this.maxTile) {
                    this.maxTile = value;
                }
            } else {
                tile.style.display = 'none';
            }
        });
        
        document.getElementById(`score-${this.id}`).textContent = this.score;
        document.getElementById(`max-tile-${this.id}`).textContent = this.maxTile;
    }
    
    checkGameState() {
        // 检查是否达到2048
        if (!this.won) {
            for (let i = 0; i < 4; i++) {
                for (let j = 0; j < 4; j++) {
                    if (this.board[i][j] === 2048) {
                        this.won = true;
                        return 'win';
                    }
                }
            }
        }
        
        // 检查游戏是否结束
        if (this.isGameOver()) {
            this.gameOver = true;
            return 'gameOver';
        }
        
        return 'continue';
    }
    
    isGameOver() {
        // 检查是否有空格
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (this.board[i][j] === 0) {
                    return false;
                }
            }
        }
        
        // 检查是否可以合并
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                const current = this.board[i][j];
                
                // 检查右边
                if (j < 3 && this.board[i][j + 1] === current) {
                    return false;
                }
                
                // 检查下边
                if (i < 3 && this.board[i + 1][j] === current) {
                    return false;
                }
            }
        }
        
        return true;
    }
    
    newGame() {
        this.board = Array(4).fill().map(() => Array(4).fill(0));
        this.score = 0;
        this.maxTile = 2;
        this.gameOver = false;
        this.won = false;
        this.continueAfterWin = false;
        
        this.addNewTile();
        this.addNewTile();
        this.render();
    }
    
    // AI玩家相关方法
    startAI() {
        this.aiMode = true;
        this.aiThinking = true;
        const aiBtn = document.getElementById(`ai-btn-${this.id}`);
        aiBtn.textContent = `停止AI-${this.id}`;
        aiBtn.style.background = '#e74c3c';
        this.aiPlay();
    }
    
    stopAI() {
        this.aiMode = false;
        this.aiThinking = false;
        const aiBtn = document.getElementById(`ai-btn-${this.id}`);
        aiBtn.textContent = `AI-${this.id} 自动玩`;
        aiBtn.style.background = '#3498db';
    }
    
    async aiPlay() {
        if (!this.aiMode || this.gameOver) {
            this.stopAI();
            return;
        }
        
        // 显示AI思考过程
        this.showAIThinking();
        
        // AI-2 思考更快
        const thinkTime = this.id === 2 ? 300 : 600;
        await this.sleep(thinkTime);
        
        // 获取最佳移动方向
        const bestMove = this.getBestMove();
        
        // 显示AI的决策
        this.showAIDecision(bestMove);
        
        // AI-2 决策显示更快
        const decisionTime = this.id === 2 ? 150 : 300;
        await this.sleep(decisionTime);
        
        // 执行移动
        let moved = false;
        console.log(`AI-${this.id} 尝试移动: ${bestMove}`);
        
        switch(bestMove) {
            case 'up':
                moved = this.moveUp();
                break;
            case 'down':
                moved = this.moveDown();
                break;
            case 'left':
                moved = this.moveLeft();
                break;
            case 'right':
                moved = this.moveRight();
                break;
        }
        
        console.log(`AI-${this.id} 移动结果: ${moved ? '成功' : '失败'}`);
        
        if (moved) {
            this.addNewTile();
            this.render();
            const gameState = this.checkGameState();
            
            if (gameState === 'win') {
                this.handleWin();
                return;
            } else if (gameState === 'gameOver') {
                this.handleGameOver();
                return;
            }
            
            // 继续AI游戏 - AI-2 移动间隔更短
            if (this.aiMode && !this.gameOver && !this.won) {
                const nextMoveDelay = this.id === 2 ? 400 : 800;
                setTimeout(() => this.aiPlay(), nextMoveDelay);
            }
        } else {
            // 如果没有有效移动，检查是否真的游戏结束
            if (this.isGameOver()) {
                this.handleGameOver();
            } else {
                // 如果没有有效移动但游戏没有结束，可能是AI卡住了
                console.log(`AI-${this.id} 没有有效移动，停止AI`);
                this.stopAI();
            }
        }
    }
    
    getBestMove() {
        const moves = ['up', 'down', 'left', 'right'];
        let bestScore = -Infinity;
        let bestMove = 'up';
        let moveAnalysis = [];
        
        console.log(`AI-${this.id} 开始评估移动...`);
        
        // 评估每个可能的移动
        for (const move of moves) {
            const analysis = this.evaluateMove(move);
            moveAnalysis.push({
                move: move,
                score: analysis.score,
                details: analysis.details
            });
            
            console.log(`AI-${this.id} ${move} 方向得分: ${analysis.score}`);
            
            if (analysis.score > bestScore) {
                bestScore = analysis.score;
                bestMove = move;
            }
        }
        
        console.log(`AI-${this.id} 选择最佳移动: ${bestMove} (得分: ${bestScore})`);
        
        // 保存分析结果用于显示
        this.lastMoveAnalysis = moveAnalysis;
        
        return bestMove;
    }
    
    evaluateMove(direction) {
        // 创建游戏板的副本
        const boardCopy = JSON.parse(JSON.stringify(this.board));
        
        // 尝试移动
        let moved = false;
        switch(direction) {
            case 'up':
                moved = this.simulateMoveUp(boardCopy);
                break;
            case 'down':
                moved = this.simulateMoveDown(boardCopy);
                break;
            case 'left':
                moved = this.simulateMoveLeft(boardCopy);
                break;
            case 'right':
                moved = this.simulateMoveRight(boardCopy);
                break;
        }
        
        if (!moved) return { score: -Infinity, details: ['无效移动'] };
        
        // 计算启发式分数
        let score = 0;
        let details = [];
        
        try {
            // AI-2 使用增强算法
            if (this.id === 2) {
                score = this.evaluateMoveAdvanced(boardCopy, direction);
                details = this.getAdvancedAnalysisDetails(boardCopy, direction);
            } else {
                // AI-1 使用原始算法
                score = this.evaluateMoveBasic(boardCopy);
                details = this.getBasicAnalysisDetails(boardCopy);
            }
            
            details.push(`总得分: ${score}`);
            
        } catch (error) {
            console.error('AI评估错误:', error);
            details.push(`评估错误: ${error.message}`);
            score = -10000;
        }
        
        return { score: score, details: details };
    }
    
    simulateMoveUp(board) {
        let moved = false;
        for (let j = 0; j < 4; j++) {
            const col = board.map(row => row[j]);
            const newCol = this.simulateMove(col);
            if (JSON.stringify(col) !== JSON.stringify(newCol)) {
                moved = true;
                for (let i = 0; i < 4; i++) {
                    board[i][j] = newCol[i];
                }
            }
        }
        return moved;
    }
    
    simulateMoveDown(board) {
        let moved = false;
        for (let j = 0; j < 4; j++) {
            const col = board.map(row => row[j]);
            const newCol = this.simulateMove(col, true);
            if (JSON.stringify(col) !== JSON.stringify(newCol)) {
                moved = true;
                for (let i = 0; i < 4; i++) {
                    board[i][j] = newCol[i];
                }
            }
        }
        return moved;
    }
    
    simulateMoveLeft(board) {
        let moved = false;
        for (let i = 0; i < 4; i++) {
            const newRow = this.simulateMove(board[i]);
            if (JSON.stringify(board[i]) !== JSON.stringify(newRow)) {
                moved = true;
                board[i] = newRow;
            }
        }
        return moved;
    }
    
    simulateMoveRight(board) {
        let moved = false;
        for (let i = 0; i < 4; i++) {
            const newRow = this.simulateMove(board[i], true);
            if (JSON.stringify(board[i]) !== JSON.stringify(newRow)) {
                moved = true;
                board[i] = newRow;
            }
        }
        return moved;
    }
    
    simulateMove(array, reverse = false) {
        const newArray = array.filter(cell => cell !== 0);
        if (reverse) {
            for (let i = newArray.length - 1; i > 0; i--) {
                if (newArray[i] === newArray[i - 1]) {
                    newArray[i] *= 2;
                    newArray.splice(i - 1, 1);
                    i--;
                }
            }
            while (newArray.length < 4) {
                newArray.unshift(0);
            }
        } else {
            for (let i = 0; i < newArray.length - 1; i++) {
                if (newArray[i] === newArray[i + 1]) {
                    newArray[i] *= 2;
                    newArray.splice(i + 1, 1);
                }
            }
            while (newArray.length < 4) {
                newArray.push(0);
            }
        }
        return newArray;
    }
    
    countEmptyCells(board) {
        let count = 0;
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (board[i][j] === 0) count++;
            }
        }
        return count;
    }
    
    getMaxValue(board) {
        let max = 0;
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (board[i][j] > max) max = board[i][j];
            }
        }
        return max;
    }
    
    getMaxValuePosition(board) {
        let max = 0;
        let position = {row: 0, col: 0};
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (board[i][j] > max) {
                    max = board[i][j];
                    position = {row: i, col: j};
                }
            }
        }
        return position;
    }
    
    isCorner(row, col) {
        return (row === 0 || row === 3) && (col === 0 || col === 3);
    }
    
    calculateMonotonicity(board) {
        let score = 0;
        
        // 检查行的单调性
        for (let i = 0; i < 4; i++) {
            let decreasing = 0, increasing = 0;
            for (let j = 0; j < 3; j++) {
                if (board[i][j] >= board[i][j + 1]) decreasing++;
                if (board[i][j] <= board[i][j + 1]) increasing++;
            }
            score += Math.max(decreasing, increasing);
        }
        
        // 检查列的单调性
        for (let j = 0; j < 4; j++) {
            let decreasing = 0, increasing = 0;
            for (let i = 0; i < 3; i++) {
                if (board[i][j] >= board[i + 1][j]) decreasing++;
                if (board[i][j] <= board[i + 1][j]) increasing++;
            }
            score += Math.max(decreasing, increasing);
        }
        
        return score;
    }
    
    calculateSmoothness(board) {
        let score = 0;
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (board[i][j] !== 0) {
                    if (j < 3 && board[i][j + 1] !== 0) {
                        score -= Math.abs(board[i][j] - board[i][j + 1]);
                    }
                    if (i < 3 && board[i + 1][j] !== 0) {
                        score -= Math.abs(board[i][j] - board[i + 1][j]);
                    }
                }
            }
        }
        return score;
    }
    
    evaluateMergeOpportunities(board) {
        let score = 0;
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (board[i][j] !== 0) {
                    // 检查右边
                    if (j < 3 && board[i][j + 1] === board[i][j]) {
                        score += board[i][j];
                    }
                    // 检查下边
                    if (i < 3 && board[i + 1][j] === board[i][j]) {
                        score += board[i][j];
                    }
                }
            }
        }
        return score;
    }
    
    analyzeTileProbability(board) {
        let score = 0;
        const emptyCells = this.countEmptyCells(board);
        
        // 分析新生成数字的概率
        if (emptyCells > 0) {
            // 90%概率生成2，10%概率生成4
            const expectedValue = 0.9 * 2 + 0.1 * 4;
            score += expectedValue * emptyCells;
            
            // 分析合并后的数字分布
            for (let i = 0; i < 4; i++) {
                for (let j = 0; j < 4; j++) {
                    if (board[i][j] !== 0) {
                        // 评估这个数字在下一步合并的可能性
                        if (j < 3 && board[i][j + 1] === board[i][j]) {
                            score += board[i][j] * 0.8; // 80%概率成功合并
                        }
                        if (i < 3 && board[i + 1][j] === board[i][j]) {
                            score += board[i][j] * 0.8;
                        }
                    }
                }
            }
        }
        
        return score;
    }
    
    evaluateEdgeStrategy(board) {
        let score = 0;
        
        // 评估大数字是否在边缘位置
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (board[i][j] !== 0) {
                    const value = board[i][j];
                    const isEdge = i === 0 || i === 3 || j === 0 || j === 3;
                    
                    if (isEdge && value >= 64) {
                        score += value * 0.5; // 大数字在边缘加分
                    }
                }
            }
        }
        
        return score;
    }
    
    wouldCreateDeadlock(board) {
        // 检查是否会产生死锁（无法移动的情况）
        const emptyCells = this.countEmptyCells(board);
        if (emptyCells > 0) return false;
        
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                const current = board[i][j];
                if (j < 3 && board[i][j + 1] === current) return false;
                if (i < 3 && board[i + 1][j] === current) return false;
            }
        }
        return true;
    }
    
    // AI-2 增强算法 - 超强策略
    evaluateMoveAdvanced(board, direction) {
        let score = 0;
        
        // 1. 超级空格策略（权重更高）
        const emptyCells = this.countEmptyCells(board);
        score += emptyCells * 25; // 比AI-1高67%
        
        // 2. 角落策略增强
        const maxValue = this.getMaxValue(board);
        const maxPosition = this.getMaxValuePosition(board);
        if (this.isCorner(maxPosition.row, maxPosition.col)) {
            score += maxValue * 5; // 比AI-1高67%
        }
        
        // 3. 蛇形路径策略（2048经典策略）
        score += this.evaluateSnakePath(board) * 200;
        
        // 4. 合并链策略
        score += this.evaluateMergeChains(board) * 300;
        
        // 5. 预测性合并
        score += this.predictiveMerge(board) * 400;
        
        // 6. 动态权重调整
        score += this.dynamicWeightAdjustment(board) * 150;
        
        // 7. 避免陷阱策略
        if (this.wouldCreateTrap(board)) {
            score -= 5000; // 比AI-1更严格
        }
        
        // 8. 快速合并策略
        score += this.fastMergeStrategy(board) * 250;
        
        return score;
    }
    
    // AI-1 基础算法
    evaluateMoveBasic(board) {
        let score = 0;
        
        // 1. 空格数量
        const emptyCells = this.countEmptyCells(board);
        score += emptyCells * 15;
        
        // 2. 最大数字位置
        const maxValue = this.getMaxValue(board);
        const maxPosition = this.getMaxValuePosition(board);
        if (this.isCorner(maxPosition.row, maxPosition.col)) {
            score += maxValue * 3;
        }
        
        // 3. 单调性
        score += this.calculateMonotonicity(board) * 80;
        
        // 4. 平滑性
        score += this.calculateSmoothness(board) * 40;
        
        // 5. 合并机会
        score += this.evaluateMergeOpportunities(board) * 120;
        
        // 6. 避免死锁
        if (this.wouldCreateDeadlock(board)) {
            score -= 2000;
        }
        
        // 7. 概率分析
        score += this.analyzeTileProbability(board) * 100;
        
        // 8. 边缘策略
        score += this.evaluateEdgeStrategy(board) * 60;
        
        return score;
    }
    
    // 获取增强分析详情
    getAdvancedAnalysisDetails(board, direction) {
        const details = [];
        
        const emptyCells = this.countEmptyCells(board);
        details.push(`🚀 超级空格策略: ${emptyCells} (得分: +${emptyCells * 25})`);
        
        const maxValue = this.getMaxValue(board);
        const maxPosition = this.getMaxValuePosition(board);
        if (this.isCorner(maxPosition.row, maxPosition.col)) {
            details.push(`🎯 角落策略增强: 最大数字${maxValue}在角落 (得分: +${maxValue * 5})`);
        }
        
        const snakeScore = this.evaluateSnakePath(board) * 200;
        details.push(`🐍 蛇形路径策略: +${snakeScore}`);
        
        const mergeChainScore = this.evaluateMergeChains(board) * 300;
        details.push(`🔗 合并链策略: +${mergeChainScore}`);
        
        const predictiveScore = this.predictiveMerge(board) * 400;
        details.push(`🔮 预测性合并: +${predictiveScore}`);
        
        const dynamicScore = this.dynamicWeightAdjustment(board) * 150;
        details.push(`⚡ 动态权重调整: +${dynamicScore}`);
        
        const fastMergeScore = this.fastMergeStrategy(board) * 250;
        details.push(`⚡ 快速合并策略: +${fastMergeScore}`);
        
        return details;
    }
    
    // 获取基础分析详情
    getBasicAnalysisDetails(board) {
        const details = [];
        
        const emptyCells = this.countEmptyCells(board);
        details.push(`空格数量: ${emptyCells} (得分: +${emptyCells * 15})`);
        
        const maxValue = this.getMaxValue(board);
        const maxPosition = this.getMaxValuePosition(board);
        if (this.isCorner(maxPosition.row, maxPosition.col)) {
            details.push(`最大数字${maxValue}在角落 (得分: +${maxValue * 3})`);
        }
        
        details.push(`单调性: +${this.calculateMonotonicity(board) * 80}`);
        details.push(`平滑性: +${this.calculateSmoothness(board) * 40}`);
        details.push(`合并机会: +${this.evaluateMergeOpportunities(board) * 120}`);
        details.push(`概率分析: +${this.analyzeTileProbability(board) * 100}`);
        details.push(`边缘策略: +${this.evaluateEdgeStrategy(board) * 60}`);
        
        return details;
    }
    
    showAIThinking() {
        const thinkingDiv = document.getElementById(`ai-thinking-${this.id}`);
        
        if (this.id === 2) {
            // AI-2 显示增强分析
            thinkingDiv.innerHTML = `
                <h3>🚀 AI-${this.id} 超级AI正在思考...</h3>
                <div class="thinking-content">
                    <div class="thinking-animation">⚡</div>
                    <p>执行超强算法分析，计算最佳移动...</p>
                    <div class="analysis-details">
                        <p>🚀 超级空格策略分析...</p>
                        <p>🐍 蛇形路径策略评估...</p>
                        <p>🔗 合并链策略计算...</p>
                        <p>🔮 预测性合并分析...</p>
                        <p>⚡ 动态权重调整...</p>
                        <p>🎯 快速合并策略...</p>
                    </div>
                </div>
            `;
        } else {
            // AI-1 显示基础分析
            thinkingDiv.innerHTML = `
                <h3>🤖 AI-${this.id} 正在思考...</h3>
                <div class="thinking-content">
                    <div class="thinking-animation">🧠</div>
                    <p>分析当前局面，计算最佳移动...</p>
                    <div class="analysis-details">
                        <p>🔍 正在评估4个方向的移动...</p>
                        <p>📊 计算启发式分数...</p>
                        <p>🎯 分析合并机会和概率...</p>
                        <p>📈 评估边缘策略...</p>
                    </div>
                </div>
            `;
        }
    }
    
    showAIDecision(direction) {
        const thinkingDiv = document.getElementById(`ai-thinking-${this.id}`);
        const directionEmoji = {
            'up': '⬆️',
            'down': '⬇️',
            'left': '⬅️',
            'right': '➡️'
        };
        
        let analysisHTML = '';
        if (this.lastMoveAnalysis) {
            analysisHTML = '<div class="move-analysis"><h4>📊 移动分析:</h4>';
            this.lastMoveAnalysis.forEach(analysis => {
                const isBest = analysis.move === direction;
                analysisHTML += `
                    <div class="analysis-item ${isBest ? 'best-move' : ''}">
                        <strong>${directionEmoji[analysis.move]} ${directionEmoji[analysis.move]} ${analysis.move.toUpperCase()}:</strong> ${analysis.score}
                        ${isBest ? ' 🏆' : ''}
                    </div>
                `;
            });
            analysisHTML += '</div>';
        }
        
        if (this.id === 2) {
            // AI-2 显示增强决策
            thinkingDiv.innerHTML = `
                <h3>🚀 AI-${this.id} 超级AI决策</h3>
                <div class="thinking-content">
                    <div class="decision">${directionEmoji[direction]} ${direction.toUpperCase()}</div>
                    <p>执行超强策略移动...</p>
                    <div class="ai-status">
                        <p>⚡ 思考速度: 超快</p>
                        <p>🎯 策略等级: 专家</p>
                        <p>🚀 目标: 快速达到2048</p>
                    </div>
                    ${analysisHTML}
                </div>
            `;
        } else {
            // AI-1 显示基础决策
            thinkingDiv.innerHTML = `
                <h3>🤖 AI-${this.id} 决策</h3>
                <div class="thinking-content">
                    <div class="decision">${directionEmoji[direction]} ${direction.toUpperCase()}</div>
                    <p>执行移动...</p>
                    ${analysisHTML}
                </div>
            `;
        }
    }
    
    handleWin() {
        // 通知竞速管理器
        if (window.raceManager) {
            window.raceManager.handleAIWin(this.aiId);
        }
    }
    
    handleGameOver() {
        // 通知竞速管理器
        if (window.raceManager) {
            window.raceManager.handleAIGameOver(this.aiId);
        }
    }
    
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    // AI-2 增强策略方法
    
    // 蛇形路径策略 - 2048经典策略
    evaluateSnakePath(board) {
        let score = 0;
        
        // 检查是否形成蛇形路径（从角落开始，按顺序排列）
        const snakePattern = [
            [0,0], [0,1], [0,2], [0,3],
            [1,3], [1,2], [1,1], [1,0],
            [2,0], [2,1], [2,2], [2,3],
            [3,3], [3,2], [3,1], [3,0]
        ];
        
        let snakeScore = 0;
        for (let i = 0; i < snakePattern.length - 1; i++) {
            const [row1, col1] = snakePattern[i];
            const [row2, col2] = snakePattern[i + 1];
            
            if (board[row1][col1] !== 0 && board[row2][col2] !== 0) {
                if (board[row1][col1] >= board[row2][col2]) {
                    snakeScore += board[row1][col1];
                }
            }
        }
        
        return snakeScore;
    }
    
    // 合并链策略 - 寻找连续的合并机会
    evaluateMergeChains(board) {
        let score = 0;
        
        // 检查行合并链
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 3; j++) {
                if (board[i][j] !== 0 && board[i][j] === board[i][j+1]) {
                    score += board[i][j] * 2;
                    // 检查是否可以继续合并
                    if (j < 2 && board[i][j+1] === board[i][j+2]) {
                        score += board[i][j] * 3;
                    }
                }
            }
        }
        
        // 检查列合并链
        for (let j = 0; j < 4; j++) {
            for (let i = 0; i < 3; i++) {
                if (board[i][j] !== 0 && board[i][j] === board[i+1][j]) {
                    score += board[i][j] * 2;
                    // 检查是否可以继续合并
                    if (i < 2 && board[i+1][j] === board[i+2][j]) {
                        score += board[i][j] * 3;
                    }
                }
            }
        }
        
        return score;
    }
    
    // 预测性合并 - 预测下一步的合并机会
    predictiveMerge(board) {
        let score = 0;
        
        // 模拟新数字的生成，评估合并潜力
        const emptyCells = this.countEmptyCells(board);
        if (emptyCells > 0) {
            // 90%概率生成2，10%概率生成4
            const expectedValue = 0.9 * 2 + 0.1 * 4;
            
            // 检查每个空格周围的合并潜力
            for (let i = 0; i < 4; i++) {
                for (let j = 0; j < 4; j++) {
                    if (board[i][j] === 0) {
                        let mergePotential = 0;
                        
                        // 检查四个方向
                        if (i > 0 && board[i-1][j] !== 0) {
                            mergePotential += board[i-1][j];
                        }
                        if (i < 3 && board[i+1][j] !== 0) {
                            mergePotential += board[i+1][j];
                        }
                        if (j > 0 && board[i][j-1] !== 0) {
                            mergePotential += board[i][j-1];
                        }
                        if (j < 3 && board[i][j+1] !== 0) {
                            mergePotential += board[i][j+1];
                        }
                        
                        score += mergePotential * 0.5;
                    }
                }
            }
        }
        
        return score;
    }
    
    // 动态权重调整 - 根据游戏阶段调整策略
    dynamicWeightAdjustment(board) {
        const maxTile = this.getMaxValue(board);
        let score = 0;
        
        if (maxTile >= 1024) {
            // 后期游戏：更注重保持大数字在角落
            score += 1000;
        } else if (maxTile >= 512) {
            // 中期游戏：平衡发展
            score += 500;
        } else {
            // 早期游戏：快速积累
            score += 200;
        }
        
        return score;
    }
    
    // 避免陷阱策略 - 识别和避免危险局面
    wouldCreateTrap(board) {
        // 检查是否会产生无法合并的局面
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (board[i][j] !== 0) {
                    // 检查是否被小数字包围
                    let trapped = true;
                    if (i > 0 && board[i-1][j] === 0) trapped = false;
                    if (i < 3 && board[i+1][j] === 0) trapped = false;
                    if (j > 0 && board[i][j-1] === 0) trapped = false;
                    if (j < 3 && board[i][j+1] === 0) trapped = false;
                    
                    if (trapped && board[i][j] >= 64) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }
    
    // 快速合并策略 - 优先选择能快速合并的移动
    fastMergeStrategy(board) {
        let score = 0;
        
        // 寻找立即可以合并的数字对
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (board[i][j] !== 0) {
                    // 检查右边
                    if (j < 3 && board[i][j] === board[i][j+1]) {
                        score += board[i][j] * 4; // 高权重
                    }
                    // 检查下边
                    if (i < 3 && board[i][j] === board[i+1][j]) {
                        score += board[i][j] * 4; // 高权重
                    }
                }
            }
        }
        
        return score;
    }
}

// 竞速管理器
class RaceManager {
    constructor() {
        this.game1 = new Game2048(1, 'AI-1');
        this.game2 = new Game2048(2, 'AI-2');
        this.raceActive = false;
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        document.getElementById('start-race-btn').addEventListener('click', () => {
            this.startRace();
        });
        
        document.getElementById('stop-race-btn').addEventListener('click', () => {
            this.stopRace();
        });
        
        document.getElementById('restart-btn').addEventListener('click', () => {
            this.restartRace();
        });
        
        document.getElementById('continue-btn').addEventListener('click', () => {
            this.continueRace();
        });
        
        document.getElementById('new-game-win-btn').addEventListener('click', () => {
            this.restartRace();
        });
    }
    
    startRace() {
        this.raceActive = true;
        document.getElementById('race-status').style.display = 'block';
        document.getElementById('start-race-btn').style.display = 'none';
        document.getElementById('stop-race-btn').style.display = 'inline-block';
        
        // 重置游戏状态
        this.game1.newGame();
        this.game2.newGame();
        
        // 启动两个AI
        setTimeout(() => this.game1.startAI(), 500);
        setTimeout(() => this.game2.startAI(), 1000);
        
        // 开始竞速监控
        this.startRaceMonitoring();
    }
    
    stopRace() {
        this.raceActive = false;
        document.getElementById('race-status').style.display = 'none';
        document.getElementById('start-race-btn').style.display = 'inline-block';
        document.getElementById('stop-race-btn').style.display = 'none';
        
        // 停止两个AI
        this.game1.stopAI();
        this.game2.stopAI();
    }
    
    startRaceMonitoring() {
        const monitorInterval = setInterval(() => {
            if (!this.raceActive) {
                clearInterval(monitorInterval);
                return;
            }
            
            // 更新竞速状态
            this.updateRaceStatus();
            
            // 检查是否有AI达到2048
            if (this.game1.maxTile >= 2048 || this.game2.maxTile >= 2048) {
                this.handleRaceWin();
                clearInterval(monitorInterval);
            }
            
            // 检查是否都游戏结束
            if (this.game1.gameOver && this.game2.gameOver) {
                this.handleRaceEnd();
                clearInterval(monitorInterval);
            }
        }, 1000);
    }
    
    updateRaceStatus() {
        document.getElementById('race-max-1').textContent = this.game1.maxTile;
        document.getElementById('race-max-2').textContent = this.game2.maxTile;
        
        let leader = '-';
        if (this.game1.maxTile > this.game2.maxTile) {
            leader = 'AI-1 🏆';
        } else if (this.game2.maxTile > this.game1.maxTile) {
            leader = 'AI-2 🏆';
        } else {
            leader = '平局 🤝';
        }
        
        document.getElementById('race-leader').textContent = leader;
    }
    
    handleRaceWin() {
        let winner = '';
        if (this.game1.maxTile >= 2048 && this.game2.maxTile >= 2048) {
            winner = this.game1.maxTile > this.game2.maxTile ? 'AI-1' : 'AI-2';
        } else if (this.game1.maxTile >= 2048) {
            winner = 'AI-1';
        } else {
            winner = 'AI-2';
        }
        
        document.getElementById('win-ai').textContent = winner;
        document.getElementById('win-message').style.display = 'flex';
        this.stopRace();
    }
    
    handleRaceEnd() {
        let winner = '';
        if (this.game1.maxTile > this.game2.maxTile) {
            winner = 'AI-1';
        } else if (this.game2.maxTile > this.game1.maxTile) {
            winner = 'AI-2';
        } else {
            winner = '平局';
        }
        
        document.getElementById('final-score-1').textContent = this.game1.score;
        document.getElementById('final-score-2').textContent = this.game2.score;
        document.getElementById('winner').textContent = winner;
        document.getElementById('game-over').style.display = 'flex';
        this.stopRace();
    }
    
    handleAIWin(aiId) {
        // AI达到2048时的处理
        console.log(`${aiId} 达到了2048！`);
    }
    
    handleAIGameOver(aiId) {
        // AI游戏结束时的处理
        console.log(`${aiId} 游戏结束`);
    }
    
    restartRace() {
        document.getElementById('game-over').style.display = 'none';
        document.getElementById('win-message').style.display = 'none';
        
        this.game1.newGame();
        this.game2.newGame();
        
        document.getElementById('race-status').style.display = 'none';
        document.getElementById('start-race-btn').style.display = 'inline-block';
        document.getElementById('stop-race-btn').style.display = 'none';
    }
    
    continueRace() {
        document.getElementById('win-message').style.display = 'none';
        // 继续竞速
    }
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    window.raceManager = new RaceManager();
});
