"use strict";
const AoC2026_04 = {
    processInput: function(input = document.body.innerText) {
        return input.split("\n").filter(x => x !== "");
    },
    part1: function(input = this.processInput()) {
        let out = 0;
        for (let barcode of input) {
            lengthLoop: for (let len = 1; true; len++) {
                // Consider all the positions in the barcode affected by an
                // instruction and verify that there is only one known colour.
                let colours = Array(len);
                for (let pos = 0; pos < barcode.length; pos++) {
                    if (barcode[pos] !== "?") {
                        if (colours[pos % len] !== undefined && barcode[pos] !== colours[pos % len]) {
                            continue lengthLoop;
                        }
                        colours[pos % len] = barcode[pos];
                    }
                }
                out += len;
                break lengthLoop;
            }
        }
        return out;
    },
    part2: function(input = document.body.innerText) {
        return this.part1([input.replaceAll("\n", "")]);
    }
}