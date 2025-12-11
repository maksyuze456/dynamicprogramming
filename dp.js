(() => {
    const GRID = {
        cols: 12,
        rows: 5,
        start: { r: 0, c: 0 },
        end: { r: 4, c: 11 },
        walls: [
            [0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0],
            [0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
            [0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1],
            [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
        ]
    };

    class GridPathApp {
        constructor(config) {
            this.config = config;
            this.container = document.getElementById('tableContainer');
            this.fillBtn = document.getElementById('fillBtn');
            this.resetBtn = document.getElementById('resetBtn');
            this.dp = this.createMatrix();
            this.bindEvents();
            this.reset();
        }

        createMatrix(fill = 0) {
            return Array.from({ length: this.config.rows }, () => Array(this.config.cols).fill(fill));
        }

        bindEvents() {
            this.fillBtn.addEventListener('click', () => this.fillValues());
            this.resetBtn.addEventListener('click', () => this.reset());
        }

        reset() {
            this.renderGrid();
            this.logEl.textContent = '';
            this.dp = this.createMatrix();
        }

        renderGrid() {
            const table = document.createElement('table');
            table.className = 'path-grid';

            for (let r = 0; r < this.config.rows; r++) {
                const tr = document.createElement('tr');
                for (let c = 0; c < this.config.cols; c++) {
                    tr.appendChild(this.createCell(r, c));
                }
                table.appendChild(tr);
            }

            this.container.innerHTML = '';
            this.container.appendChild(table);
            this.decorateSpecialCells();
        }

        createCell(r, c) {
            const cell = document.createElement('td');
            cell.dataset.r = r;
            cell.dataset.c = c;
            cell.textContent = '';
            cell.className = this.baseCellClass(r, c);
            return cell;
        }

        decorateSpecialCells() {
            this.ensureOpenCell(this.config.start);
            this.ensureOpenCell(this.config.end);

            const startCell = this.cellAt(this.config.start);
            startCell.className = `${this.baseCellClass(this.config.start.r, this.config.start.c)} cell-start`;
            startCell.innerHTML = '<strong>S</strong>';

            const endCell = this.cellAt(this.config.end);
            endCell.className = `${this.baseCellClass(this.config.end.r, this.config.end.c)} cell-end`;
            endCell.innerHTML = '<strong>E</strong>';
            endCell.title = 'E (mål)';
        }

        ensureOpenCell(pos) {
            if (this.isWall(pos.r, pos.c)) {
                this.config.walls[pos.r][pos.c] = 0;
            }
        }

        fillValues() {
            const dp = this.computeDP();
            let filledCell = 0;

            for (let r = 0; r < this.config.rows; r++) {
                for (let c = 0; c < this.config.cols; c++) {
                    const cell = this.cellAt({ r, c });
                    if (this.isWall(r, c)) {
                        cell.textContent = '';
                        cell.className = 'cell cell-wall';
                        continue;
                    }

                    const val = dp[r][c];
                    if (this.isStart(r, c)) {
                        cell.innerHTML = `<strong>S=${val}</strong>`;
                        cell.className = 'cell cell-open cell-start cell-filled';
                    } else if (this.isEnd(r, c)) {
                        cell.innerHTML = `<strong>E=${val}</strong>`;
                        cell.className = 'cell cell-open cell-end cell-filled';
                    } else {
                        const star = this.shouldHighlight(r, c, dp) ? '*' : '';
                        cell.textContent = `${val}${star}`;
                        cell.className = 'cell cell-open cell-filled';
                    }
                    cell.title = `antal stier til E: ${val}`;
                    filledCell++;
                }
            }

            this.dp = dp;
        }

        computeDP() {
            const dp = this.createMatrix(0);
            const { rows, cols, end } = this.config;
            dp[end.r][end.c] = 1;

            for (let r = rows - 1; r >= 0; r--) {
                for (let c = cols - 1; c >= 0; c--) {
                    if (this.isWall(r, c)) {
                        dp[r][c] = 0;
                        continue;
                    }
                    if (r === end.r && c === end.c) continue;

                    if (r + 1 < rows && !this.isWall(r + 1, c)) {
                        dp[r][c] += dp[r + 1][c];
                    }
                    if (c + 1 < cols && !this.isWall(r, c + 1)) {
                        dp[r][c] += dp[r][c + 1];
                    }
                }
            }
            return dp;
        }

        shouldHighlight(r, c, dp) {
            if (this.isWall(r, c)) return false;
            if (this.isStart(r, c) || this.isEnd(r, c)) return false;
            if (dp[r][c] === 0) return false;
            if (r !== 0 || c <= 3) return false;

            const canGoDown = (r + 1 < this.config.rows && !this.isWall(r + 1, c));
            const canGoRight = (c + 1 < this.config.cols && !this.isWall(r, c + 1));
            const wallToRight = (c + 1 < this.config.cols && this.isWall(r, c + 1));
            return canGoRight || (canGoDown && wallToRight);
        }

        isStart(r, c) {
            return r === this.config.start.r && c === this.config.start.c;
        }

        isEnd(r, c) {
            return r === this.config.end.r && c === this.config.end.c;
        }

        isWall(r, c) {
            return this.config.walls[r][c] === 1;
        }

        cellAt(pos) {
            return this.container.querySelector(`td[data-r='${pos.r}'][data-c='${pos.c}']`);
        }

        baseCellClass(r, c) {
            return this.isWall(r, c) ? 'cell cell-wall' : 'cell cell-open';
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        new GridPathApp(GRID);
    });
})();
