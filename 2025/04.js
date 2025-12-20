const AoC2025_04 = {
	processInput: function(input = document.body.innerText) {
		return input.split("\n").filter(row => row !== "").map(row => row.split(""));
	},
	part1: function(input = this.processInput()) {
		let out = 0;
		for (let rowNum = 0; rowNum < input.length; rowNum++) {
			cellLoop: for (let colNum = 0; colNum < input[rowNum].length; colNum++) {
				if (input[rowNum][colNum] === ".") {
					continue cellLoop;
				}
				let displacements = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
				let adjacentPapers = 0;
				for (let displacement of displacements) {
					if (input[rowNum + displacement[0]]?.[colNum + displacement[1]] === "@") {
						adjacentPapers++;
					}
				}
				if (adjacentPapers < 4) {
					out++;
				}
			}
		}
		return out;
	},
	part2: function(input = this.processInput()) {
		/*
		We will check all cells for removals one by one, then check them all again, and do this until there are no more removals in a cycle.
		We could use an O(n^2) method in which we start with a list of all cells, check them one by one, and every time paper is removed, add its adjacent cells to re-check.
		However for unknown reasons the time taken for this method to finish has such a high constant coefficient that it takes hundreds of times longer than the O(n^3) method of just repeatedly checking all cells until removals stop occurring.
		*/
		let out = 0;
		while (true) {
			let previousOut = out; // We will check this at the end of the cycle to determine whether everything has been removed.
			for (let rowNum = 0; rowNum < input.length; rowNum++) {
				cellLoop: for (let colNum = 0; colNum < input[rowNum].length; colNum++) {
					if (input[rowNum][colNum] === ".") {
						continue cellLoop;
					}
					let displacements = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
					let adjacentPapers = 0;
					for (let displacement of displacements) {
						if (input[rowNum + displacement[0]]?.[colNum + displacement[1]] === "@") {
							adjacentPapers++;
						}
					}
					if (adjacentPapers < 4) {
						input[rowNum][colNum] = ".";
						out++;
					}
				}
			}
			if (out === previousOut) {
				return out;
			}
		}
	}
}