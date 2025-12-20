"use strict";
const AoC2025_01 = {
	processInput: function(input = document.body.innerText) {
		/*
		Instead of considering left and right, we will consider only the displacement caused by a transformation.
		So "R7" becomes 7, "L13" becomes -13, etc.
		*/
		return input.split("\n").filter(x => x !== "").map(x => ((x[0] === "L") ? -1 : 1) * Number(x.substring(1)));
	},
	modulo: function(x, modulus) {
		return x - modulus * Math.floor(x / modulus);
	},
	part1: function(input = this.processInput()) {
		let dial = 50;
		let out = 0;
		for (let rotation of input) {
			dial = this.modulo(dial + rotation, 100);
			if (dial === 0) {
				out++;
			}
		}
		return out;
	},
	part2: function(input = this.processInput()) {
		let dial = 50;
		let out = 0;
		for (let rotation of input) {
			// There are two edge cases when using this method which cause repeated off-by-one errors.
			// Edge case 1: transformations like, "L7" when the dial is 0, actually result in 1 jump but there is no click.
			if ((dial === 0) && (rotation < 0)) {
				out--;
			}
			dial += rotation;
			let jumps = Math.floor(dial / 100);
			out += Math.abs(jumps);
			dial -= jumps * 100;
			// Edge case 2: transformations like, "L14" when the dial is 14, actually result in 0 jumps but there is still a click.
			if ((dial === 0) && (rotation < 0)) {
				out++;
			}
			console.log([rotation, dial, out]);
		}
		return out;
	}
}