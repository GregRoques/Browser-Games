export class InputManager {
    constructor() {
        this.keys = {};
        this.jumpHeld = false;
        this.leftHeld = false;
        this.rightHeld = false;

        // Callbacks (one-shot events)
        this.onJump = null;
        this.onConfirm = null;

        this._boundKeyDown = (e) => this._onKeyDown(e);
        this._boundKeyUp = (e) => this._onKeyUp(e);

        this._touchCallbacks = [];

        // Gamepad state
        this._gamepad = {
            connected: false,
            left: false,
            right: false,
            jump: false,
            _prevButtons: {},
        };
    }

    init() {
        window.addEventListener('keydown', this._boundKeyDown);
        window.addEventListener('keyup', this._boundKeyUp);
        this._initMobileButtons();
        this._initTouchConfirm();
    }

    _initMobileButtons() {
        const btnLeft = document.getElementById('btn-left');
        const btnRight = document.getElementById('btn-right');
        const btnJump = document.getElementById('btn-jump');

        if (btnLeft) {
            btnLeft.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.leftHeld = true;
            }, { passive: false });
            btnLeft.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.leftHeld = false;
            }, { passive: false });
            btnLeft.addEventListener('touchcancel', () => { this.leftHeld = false; });
        }
        if (btnRight) {
            btnRight.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.rightHeld = true;
            }, { passive: false });
            btnRight.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.rightHeld = false;
            }, { passive: false });
            btnRight.addEventListener('touchcancel', () => { this.rightHeld = false; });
        }
        if (btnJump) {
            btnJump.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.jumpHeld = true;
                if (this.onJump) this.onJump();
            }, { passive: false });
            btnJump.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.jumpHeld = false;
            }, { passive: false });
            btnJump.addEventListener('touchcancel', () => { this.jumpHeld = false; });
        }
    }

    _initTouchConfirm() {
        const handler = (e) => {
            if (e.target.closest('.mobile-controls')) return;
            if (e.target.closest('.char-select__btn')) return;
            if (e.target.closest('.ending__btn')) return;
            if (this.onConfirm) this.onConfirm();
        };
        document.addEventListener('touchstart', handler, { passive: true });
        this._touchCallbacks.push(() => document.removeEventListener('touchstart', handler));
    }

    _onKeyDown(e) {
        if (this.keys[e.code]) return;
        this.keys[e.code] = true;

        switch (e.code) {
            case 'KeyZ':
            case 'ArrowLeft':
                this.leftHeld = true;
                break;
            case 'KeyX':
            case 'ArrowRight':
                this.rightHeld = true;
                break;
            case 'Space':
            case 'ArrowUp':
                e.preventDefault();
                this.jumpHeld = true;
                if (this.onJump) this.onJump();
                break;
            case 'Enter':
                if (this.onConfirm) this.onConfirm();
                break;
        }
    }

    _onKeyUp(e) {
        this.keys[e.code] = false;

        switch (e.code) {
            case 'KeyZ':
            case 'ArrowLeft':
                this.leftHeld = false;
                break;
            case 'KeyX':
            case 'ArrowRight':
                this.rightHeld = false;
                break;
            case 'Space':
            case 'ArrowUp':
                this.jumpHeld = false;
                break;
        }
    }

    // ----- Gamepad polling -----

    pollGamepad() {
        const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
        let gp = null;
        for (let i = 0; i < gamepads.length; i++) {
            if (gamepads[i]) { gp = gamepads[i]; break; }
        }

        if (!gp) {
            if (this._gamepad.connected) {
                this._gamepad.connected = false;
                const mc = document.getElementById('mobile-controls');
                if (mc) mc.classList.remove('gamepad-active');
            }
            this._gamepad.left = this._gamepad.right = this._gamepad.jump = false;
            return;
        }

        // Analog stick with deadzone
        const ax0 = Math.abs(gp.axes[0]) > 0.15 ? gp.axes[0] : 0;
        const ax1 = Math.abs(gp.axes[1]) > 0.15 ? gp.axes[1] : 0;

        // D-pad (12=up,13=down,14=left,15=right) + analog stick
        this._gamepad.left  = !!(gp.buttons[14] && gp.buttons[14].pressed) || ax0 < -0.15;
        this._gamepad.right = !!(gp.buttons[15] && gp.buttons[15].pressed) || ax0 > 0.15;

        // Non-standard controller fallback (d-pad on axes 6 & 7)
        if (gp.mapping !== 'standard' && gp.axes.length > 7) {
            if (gp.axes[6] < -0.5) this._gamepad.left = true;
            if (gp.axes[6] > 0.5) this._gamepad.right = true;
        }

        // Jump: face buttons (A/B/X/Y) or D-pad Up or analog up
        const jumpNow = !!(gp.buttons[0] && gp.buttons[0].pressed) ||
                        !!(gp.buttons[1] && gp.buttons[1].pressed) ||
                        !!(gp.buttons[2] && gp.buttons[2].pressed) ||
                        !!(gp.buttons[3] && gp.buttons[3].pressed) ||
                        !!(gp.buttons[12] && gp.buttons[12].pressed) ||
                        ax1 < -0.15;
        const jumpPrev = !!this._gamepad._prevButtons.jump;
        this._gamepad.jump = jumpNow;

        // Edge-detect jump for one-shot callback
        if (jumpNow && !jumpPrev && this.onJump) {
            this.onJump();
        }

        // Start button (9) — edge-detected for confirm
        const startNow = !!(gp.buttons[9] && gp.buttons[9].pressed);
        const startPrev = !!this._gamepad._prevButtons.start;
        if (startNow && !startPrev && this.onConfirm) {
            this.onConfirm();
        }

        // Store previous state for edge detection
        this._gamepad._prevButtons = { jump: jumpNow, start: startNow };

        // Auto-hide mobile controls on first active gamepad use
        if (!this._gamepad.connected) {
            let active = Math.abs(ax0) > 0.5 || Math.abs(ax1) > 0.5;
            for (let i = 0; i < gp.buttons.length && !active; i++) {
                if (gp.buttons[i] && gp.buttons[i].pressed) active = true;
            }
            if (active) {
                this._gamepad.connected = true;
                const mc = document.getElementById('mobile-controls');
                if (mc) mc.classList.add('gamepad-active');
            }
        }
    }

    // ----- Query methods -----

    isJumpHeld() {
        return this.jumpHeld || this._gamepad.jump;
    }

    isLeftHeld() {
        return this.leftHeld || this._gamepad.left;
    }

    isRightHeld() {
        return this.rightHeld || this._gamepad.right;
    }

    showMobileControls() {
        const isMobile = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        const el = document.getElementById('mobile-controls');
        if (el && isMobile) {
            el.hidden = false;
        }
    }

    hideMobileControls() {
        const el = document.getElementById('mobile-controls');
        if (el) el.hidden = true;
    }

    destroy() {
        window.removeEventListener('keydown', this._boundKeyDown);
        window.removeEventListener('keyup', this._boundKeyUp);
        for (const cb of this._touchCallbacks) cb();
    }
}
