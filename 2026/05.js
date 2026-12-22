"use strict";
const AoC2026_05 = {
    processInput: function(input = document.body.innerText) {
        return input.replace("\n", "").split(" ");
    },
    applyPress: function(num, button) {
        if (/^\[.\]$/g.test(button)) { // [A]
            var result = num * 10 + Number(button[1]);
        } else if (/^\[\*.\]$/g.test(button)) { // [*A]
            var result = num * Number(button[2]);
        } else if ((/^\[\/.\]$/g.test(button))) { // [/A]
            var result = Math.floor(num / Number(button[2]));
        } else if (/^\[.->.\]$/g.test(button)) { // [A->B]
            var result = Number(String(num).replaceAll(button[1], button[4]));
        } else if (button === "[oct]") {
            var result = Number(num.toString(8));
        } else if (button === "[bksp]") {
            var result = Math.floor(num / 10);
        }
        return (result >= 10000) ? num : result;
    },
    toXPresses: function(input = this.processInput(), maxDepth) {
        let out = {0: true};
        // Store a map of all the numbers reachable in 0 button presses. We
        // then iterate on this map X times to find the answer.
        for (let press = 0; press < maxDepth; press++) {
            let rootNums = Object.keys(out); // This must be outside the second loop
            for (let root of rootNums) {
                for (let button of input) {
                    out[this.applyPress(Number(root), button)] = true;
                }
            }
            if (rootNums.length === Object.keys(out).length) { // All numbers found
                break;
            }
        }
        return Object.keys(out).map(x => Number(x)).reduce((a, b) => a + b, 0);
    },
    part1: function(input = this.processInput()) {
        return this.toXPresses(input, 3);
    },
    part2: function(input = this.processInput()) {
        return this.toXPresses(input, Infinity);
    }
}