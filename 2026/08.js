"use strict";

const AoC2026_08 = {
    processInput: function(input = document.body.innerText) {
        let lines = input.split("\n");
        return {
            seed: lines[0].substring(6),
            start: Number(lines[1].substring(16)),
            length: Number(lines[2].substring(17))
        }
    },
    reverseString: function(string) {
        return string.split("").reverse().join("");
    },
    part1: function(input = this.processInput()) {
        let password = input.seed;
        for (let i = 0; password.length < input.start + input.length; i++) {
            password += this.reverseString(password.substring(i, i * 2 + 1));
        }
        return password.substring(input.start - 1, input.start + input.length - 1);
    },
    part2: function(input = this.processInput()) {
        // There is a method that runs in O(sqrt(n)) time that I was going to
        // implement here but even that is too slow. So instead, we will find
        // the letters we need, and only the letters we need.
        let knownLetters = {};
        for (let i = 0; i < input.seed.length; i++) {
            knownLetters[i] = input.seed[i];
        }
        // Add the characters we need to the stack.
        let stack = [];
        for (let i = input.start + 1e14 - 1; i < input.start + input.length + 1e14 - 1; i++) {
            stack.push(i);
        }
        // Find all the necessary characters one by one.
        while (stack.length !== 0) {
            let pos = stack[stack.length - 1];
            // If we already know this letter, remove it from the stack.
            if (knownLetters[pos] !== undefined) {
                stack.pop();
            } else {
                // Find the position of the letter relative to the end of the seed.
                let correctedPos = pos - input.seed.length;
                // 0 => iteration 0, 1-2 => iteration 1, 3-5 => iteration 2, etc.
                // Reverse triangular numbers!
                let iteration = Math.floor(Math.sqrt(0.25 + correctedPos * 2) - 0.5);
                // And now find the position within the iteration.
                //(0)(1)   (2)      (3)
                // 0, 0, 1, 0, 1, 2, 0, 1, 2, 3, etc.
                let posWithinIteration = correctedPos - iteration * (iteration + 1) / 2;
                // The previous letter this is equal to.
                let targetPos = iteration * 2 - posWithinIteration;
                if (knownLetters[targetPos] === undefined) {
                    stack.push(targetPos)
                } else {
                    knownLetters[pos] = knownLetters[targetPos];
                    stack.pop();
                }
            }
        }
        let out = "";
        for (let i = input.start + 1e14 - 1; i < input.start + input.length + 1e14 - 1; i++) {
            out += knownLetters[i];
        }
        return out;
    }
}