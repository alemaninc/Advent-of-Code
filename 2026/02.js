"use strict";
const AoC2026_02 = {
    processInput: function(input = document.body.innerText) {
        return input.split("").filter(x => x !== "\n");
    },
    modulo: function(x, m) { // Get around "-1 % 5 = -1"
        return x - m * Math.floor(x / m);
    },
    part1: function(input = this.processInput()) {
        let out = 0;
        let currentColor = "r";
        for (let cmd of input) {
            let diff = this.modulo("roygbv".indexOf(cmd) - "roygbv".indexOf(currentColor), 6);
            currentColor = cmd;
            out += (diff === 0) ? 6 : diff;
        }
        return out;
    },
    part2: function(input = this.processInput()) {
        // Store a list of how much of each colour is left, and just take
        // commands from this list until everything is used.
        let freqs = {}
        for (let cmd of input) {
            freqs[cmd] = (freqs[cmd] ?? 0) + 1;
        }
        let out = 0;
        let currentColor = "r";
        cmdLoop: while (true) {
            colourLoop: for (let diff = 6; diff > 0; diff--) {
                let target = "roygbv"[("roygbv".indexOf(currentColor) + diff) % 6];
                if ((freqs[target] ?? 0) > 0) { // Account that a colour may be totally missing
                    freqs[target]--;
                    currentColor = target;
                    out += diff;
                    continue cmdLoop;
                }
            }
            break cmdLoop;
        }
        return out;
    }
}