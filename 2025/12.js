"use strict";
const AoC2025_12 = {
	/*
	Doing this properly would be a NP-complete problem which is obviously intractable at the grid sizes given.
	However the input given has a useful property which trivialises the whole problem: all possible configurations either
	physically do not have enough space to fit all presents, no matter the configuration, or have enough space that each
	present can take up an entire 3x3 block of space and everything can fit.
	If an input occurs that does not have this property then this solver cannot handle it.
	*/
	processInput: function(input = document.body.innerText) {
		let lines = input.split("\n").filter(line => line !== "");
		let presentSizes = [0, 0, 0, 0, 0, 0];
		for (let presentType = 0; presentType < 6; presentType++) {
			for (let row = presentType * 4 + 1; row < presentType * 4 + 4; row++) {
				for (let col = 0; col < 3; col++) {
					if (lines[row][col] === "#") {
						presentSizes[presentType]++;
					}
				}
			}
		}
		let trees = [];
		for (let lineNum = 24; lineNum < lines.length; lineNum++) {
			let splitLine = lines[lineNum].split(": ");
			let nextGridSize = splitLine[0].split("x").map(x => Number(x));
			let nextPresentAmounts = splitLine[1].split(" ").map(x => Number(x));
			trees.push({gridSize: nextGridSize, presentAmounts: nextPresentAmounts});
		}
		return {presentSizes, trees};
	},
	part1: function(input = this.processInput()) {
		let out = 0;
		for (let tree of input.trees) {
			if (tree.gridSize[0] * tree.gridSize[1] < input.presentSizes.map((x, i) => x * tree.presentAmounts[i]).reduce((a, b) => a + b)) { // Not enough space
				// do nothing
			} else if ((tree.gridSize[0] / 3) * (tree.gridSize[1] / 3) >= tree.presentAmounts.reduce((a, b) => a + b)) {
				out++;
			} else {
				console.log(tree);
				return "Cannot Solve";
			}
		}
		return out;
	}
}