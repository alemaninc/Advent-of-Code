"use strict";
const AoC2025_02 = {
	processInput: function(input = document.body.innerText) {
		/*
		We will map each string range to an array range = for example, "7-13, 19-41" becomes [[7, 13], [19, 41]].
		*/
		return input.split(",").map(x => x.split("-").map(y => Number(y)));
	},
	repetitionMultiplier: function(num) {
		let out = 1;
		for (let divisor = 2; divisor < num; divisor++) {
			if ((num % divisor) === 0) {
				out -= this.repetitionMultiplier(divisor);
			}
		}
		return out;
	},
	answer: function(input = this.processInput(), partNum) {
		/*
		For part 1, we will check each possible range by splitting it into numbers that have a given number of digits.
		For example, [719, 44031] would decompose to [[719, 999], [1000, 9999], [10000, 44031]].
		Any ranges with an odd number of digits are discarded as they will never have invalid IDs.
		Ranges (a, b) with an even number of digits (n) will have a highest invalid id of k * floor(b / k) and a lowest invalid id of k * ceil(a / k),
		where k = 10 ** (n / 2) + 1.

		For part 2, we will repeat this algorithm but vary the number of repetitions, r, from 2 to n, over prime numbers.
		Now, we will discard only ranges for which r does not divide n, and use k = (10 ** n - 1) / (10 ** (n / r) - 1).
		To prevent double-counting, we will use a `multiplier` for each number of repetitions equal to 1 - the total multiplier of all other factors of the number.
		For example:
		M(2) = M(3) = M(5) = M(7) = M(11) = 1   (as these are all prime)
		M(4) = 1 - M(2) = 0
		M(6) = 1 - M(2) - M(3) = -1
		M(8) = 1 - M(2) - M(4) = 0
		M(9) = 1 - M(3) = 0
		M(12) = 1 - M(2) - M(3) - M(4) - M(6) = 0
		*/
		let out = 0;
		for (let range of input) {
			let lowestNumDigits = Math.floor(Math.log10(range[0])) + 1;
			let highestNumDigits = Math.floor(Math.log10(range[1])) + 1;
			repetitionLoop: for (let numRepetitions = 2; numRepetitions <= ((partNum === 2) ? highestNumDigits : 2); numRepetitions++) {
				let multiplier = this.repetitionMultiplier(numRepetitions);
				numDigitLoop: for (let numDigits = lowestNumDigits; numDigits <= highestNumDigits; numDigits++) {
					if ((numDigits % numRepetitions) !== 0) {
						continue numDigitLoop;
					}
					let clampedRange = [Math.max(range[0], 10 ** (numDigits - 1)), Math.min(range[1], 10 ** numDigits - 1)];
					let requiredFactor =  (10 ** numDigits - 1) / (10 ** (numDigits / numRepetitions) - 1);
					let lowerScaleFactor = Math.ceil(clampedRange[0] / requiredFactor);
					let upperScaleFactor = Math.floor(clampedRange[1] / requiredFactor);
					for (let scaleFactor = lowerScaleFactor; scaleFactor <= upperScaleFactor; scaleFactor++) {
						out += requiredFactor * scaleFactor * multiplier;
					}
				}
			}
		}
		return out;
	},
	part1: function(input = this.processInput()) {
		return this.answer(input, 1);
	},
	part2: function(input = this.processInput()) {
		return this.answer(input, 2);
	}
}