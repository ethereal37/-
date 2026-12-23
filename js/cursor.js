var CURSOR;

Math.lerp = (a, b, n) => (1 - n) * a + n * b;

class Cursor {
    constructor() {
        this.pos = { curr: null, prev: null };
        this.create();
        this.init();
        this.render();
    }

    move(left, top) {
        this.cursor.style["left"] = `${left}px`;
        this.cursor.style["top"] = `${top}px`;
    }

    create() {
        if (!this.cursor) {
            this.cursor = document.createElement("div");
            this.cursor.id = "cursor";
            this.cursor.classList.add("hidden");
            document.body.append(this.cursor);
        }

        if (!this.scr) {
            document.body.append((this.scr = document.createElement("style")));
            // 仅作用于普通区域，保留输入框工字光标和链接原生手型
            this.scr.innerHTML = `body { cursor: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' width='8px' height='8px'><circle cx='4' cy='4' r='4' opacity='1.0' fill='rgb(94, 166, 229)'/></svg>") 4 4, auto; }`;
        }
    }

    refresh() {
        this.cursor.classList.remove("hover", "active");
    }

    init() {
        const interactiveSelector = 'a, button, [role="button"], .clickable, input[type="submit"], input[type="button"]';
        document.addEventListener("mouseover", e => {
            if (e.target && e.target.closest && e.target.closest(interactiveSelector)) {
                this.cursor.classList.add("hover");
            }
        });
        document.addEventListener("mouseout", e => {
            if (e.target && e.target.closest && e.target.closest(interactiveSelector)) {
                this.cursor.classList.remove("hover");
            }
        });
        document.addEventListener("mousemove", e => {
            if (this.pos.curr == null) this.move(e.clientX - 8, e.clientY - 8);
            this.pos.curr = { x: e.clientX - 8, y: e.clientY - 8 };
            this.cursor.classList.remove("hidden");
        });
        document.addEventListener("mouseenter", () => this.cursor.classList.remove("hidden"));
        document.addEventListener("mouseleave", () => this.cursor.classList.add("hidden"));
        document.addEventListener("mousedown", () => this.cursor.classList.add("active"));
        document.addEventListener("mouseup", () => this.cursor.classList.remove("active"));
    }

    render() {
        if (this.pos.prev && this.pos.curr) {
            this.pos.prev.x = Math.lerp(this.pos.prev.x, this.pos.curr.x, 0.15);
            this.pos.prev.y = Math.lerp(this.pos.prev.y, this.pos.curr.y, 0.15);
            this.move(this.pos.prev.x, this.pos.prev.y);
        } else if (this.pos.curr) {
            this.pos.prev = { ...this.pos.curr };
        }
        requestAnimationFrame(() => this.render());
    }
}

(() => {
    CURSOR = new Cursor();
})();
