"use strict";
const AoC2026_03 = {
    processInput: function(input = document.body.innerText) {
        return input.split("\n").filter(x => x !== "").map(x => x.split(""));
    },
    part1: function(input = this.processInput()) {
        let maxRows = input.length;
        let maxCols = input[0].length;
        let out = 0;
        for (let x0 = 0; x0 < maxRows; x0++) {
            for (let y0 = 0; y0 < maxCols; y0++) {
                if (input[x0][y0] === "#") {
                    // Here, just iterate over squares of each size.
                    for (let i = 1; i <= Math.min(maxRows - x0 - 1, maxCols - y0 - 1); i++) {
                        if (input[x0 + i][y0] === "#" && input[x0][y0 + i] === "#" && input[x0 + i][y0 + i] === "#") {
                            out++;
                        }
                    }
                }
            }
        }
        return out;
    },
    part2: function(input = this.processInput()) {
        let maxRows = input.length;
        let maxCols = input[0].length;
        let out = 0;
        for (let x0 = 0; x0 < maxRows; x0++) {
            for (let y0 = 0; y0 < maxCols; y0++) {
                if (input[x0][y0] === "#") {
                    // Here, we must iterate over horizontal and vertical extent of the principal edge.
                    // j can be 0, but i can never be 0 so that the principal vertex is always
                    // the first of the four in lexicographic ordering.
                    for (let i = 1; i <= Math.min(maxRows - x0 - 1, maxCols - y0 - 1); i++) {
                        for (let j = 0; j <= Math.min(maxRows - y0 - i - 1, x0); j++) {
                            if (input[x0 + i][y0 + j] === "#" && input[x0 - j][y0 + i] === "#" && input[x0 + i - j][y0 + i + j] === "#") {
                                out++;
                            }
                        }
                    }
                }
            }
        }
        return out;
    }
}