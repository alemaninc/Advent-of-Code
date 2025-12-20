const AoC2025_07 = {
	processInput: function(input = document.body.innerText) {
		return input.split("\n").filter(row => row !== "").map(row => row.split(""));
	},
	part1: function(input = this.processInput()) {
		/*
		For part 1, we create an initial beam at [0, 70].
		We then iterate through every cell in the grid, and create a beam if either:
		(a) the cell above is a beam and this cell is not a splitter, or
		(b) one of the adjacent cells is a splitter.
		*/
		let beams = {}
		beams["0," + ((input[0].length - 1) / 2)] = true;
		for (let rowNum = 0; rowNum < input.length; rowNum++) {
			for (let colNum = 0; colNum < input[rowNum].length; colNum++) {
				if (beams[(rowNum - 1) + "," + colNum] && (input[rowNum][colNum] !== "^")) {
					beams[rowNum + "," + colNum] = true;
				}
				if ((input[rowNum][colNum - 1] === "^") || (input[rowNum][colNum + 1] === "^")) {
					beams[rowNum + "," + colNum] = true;
				}
			}
		}
		/*
		Then, we iterate through every cell again.
		A "split" occurs at every splitter which has a beam above it.
		*/
		let out = 0;
		for (let rowNum = 0; rowNum < input.length; rowNum++) {
			for (let colNum = 0; colNum < input[rowNum].length; colNum++) {
				if ((input[rowNum][colNum] === "^") && beams[(rowNum - 1) + "," + colNum]) {
					out++;
				}
			}
		}
		return out;
	},
	/*
	For part 2, the number of splits depending on any one splitter is 1 + the sum of splits depending on the two splitters its split beam reaches.
	Then our final answer is the number of splits depending on the topmost splitter.
	We use recursion and memoize.
	*/
	splitterUnder: function(coordinates, input = this.processInput()) {
		while (coordinates[0] < input.length) {
			if (input[coordinates[0]][coordinates[1]] === "^") {
				return coordinates;
			}
			coordinates[0]++;
		}
		return undefined;
	},
	childSplitters: function(coordinates, input = this.processInput()) {
		// Find the two splitters that a beam split at a given coordinate reaches (if they exist).
		return [
			this.splitterUnder([coordinates[0], coordinates[1] - 1], input),
			this.splitterUnder([coordinates[0], coordinates[1] + 1], input)
		].filter(x => x !== undefined);
	},
	part2Cache: {},
	splitsDependentOnSplitter(coordinates, input = this.processInput()) {
		if (this.part2Cache[JSON.stringify(coordinates)] !== undefined) {
			return this.part2Cache[JSON.stringify(coordinates)];
		}
		let childSplitters = this.childSplitters(coordinates, input); 
		let out = 2 - childSplitters.length; // For each two possible children, the number of timelines contributed is either the number of timelines from the child splitter if it exists, or 1 if it does not exist.
		for (let child of childSplitters) {
			out += this.splitsDependentOnSplitter(child, input);
		}
		this.part2Cache[JSON.stringify(coordinates)] = out;
		return out;
	},
	part2: function(input = this.processInput()) {
		this.part2Cache = {};
		return this.splitsDependentOnSplitter([2, (input[0].length - 1) / 2], input) + 1;
	}
}