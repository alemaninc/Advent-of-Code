"use strict";
const AoC2026_01 = {
    processInput: function(input = document.body.innerText) {
		return input.split("\n").filter(x => x !== "").map(x => Number(x));
	},
    // Logic for parts 1 and 2 is almost exactly the same.
    answer: function(input = this.processInput(), compare) {
        // First, make a map of each id to its frequency.
        let freqs = {};
        for (let id of input) {
            freqs[id] = (freqs[id] ?? 0) + 1;
        }
        freqs = Object.entries(freqs);
        // Sorting is O(n^2) but we only need the first three.
        // So just pass through the list 3 times and select the largest
        // (or smallest) freq.
        let out = 1;
        for (let pass = 0; pass < 3; pass++) {
            let pos = 0;
            for (let idNum = 0; idNum < freqs.length; idNum++) {
                if (compare(freqs[pos][1], freqs[idNum][1])) {
                    pos = idNum;
                }
            }
            out *= Number(freqs[pos][0]);
            freqs.splice(pos, 1);
        }
        return out;
    },
    part1: function(input = this.processInput()) {
        return this.answer(input, (acc, next) => next > acc);
    },
    part2: function(input = this.processInput()) {
        return this.answer(input, (acc, next) => next < acc);
    }
}