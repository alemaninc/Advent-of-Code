"use strict";
const AoC2025_11 = {
	/*
	The puzzle input stores a list of the outputs of each server.
	However, for part 1 and probably part 2 we will actually want the inputs to each server instead.
	*/
	processInput: function(input = document.body.innerText) {
		let startingList = Object.fromEntries(input.split("\n").filter(row => row !== "").map(row => [row.substring(0, 3), row.substring(5).split(" ")]));
		let out = {}
		for (let inputDevice of Object.keys(startingList)) {
			for (let outputDevice of startingList[inputDevice]) {
				if (out[outputDevice] === undefined) {
					out[outputDevice] = [];
				}
				out[outputDevice].push(inputDevice);
			}
		}
		return out;
	},
	/*
	Unlike day 7 part 2, where we stored the cache as a global variable, let's try do it properly this time.
	Every iteration of `enumeratePaths` will return the number of paths, and also the updated cache.
	Whenever the function recurses on itself, the cache updates to the cache at the end of the iteration at the end of the recursion.
	Also, whenever a value is about to be returned, the cache logs the paths needed for the current node.
	This approach ensures that there is only one copy of the cache at any given time.
	*/
	enumeratePaths: function(currentNode, targetNode, input = this.processInput(), cache = {}) {
		cache = structuredClone(cache); // prevent mutation in other branches
		if (cache[currentNode] !== undefined) {
			return {numberOfPaths: cache[currentNode], cache};
		}
		let numberOfPaths;
		if (currentNode === targetNode) {
			numberOfPaths = 1;
		} else {
			numberOfPaths = 0;
			for (let inputDevice of (input[currentNode] ?? [])) { // Error handling as "svr" which has no inputs does not appear in the reverse.
				let pathsToInput = this.enumeratePaths(inputDevice, targetNode, input, cache);
				numberOfPaths += pathsToInput.numberOfPaths;
				cache = structuredClone(pathsToInput.cache);
			}
		}
		cache[currentNode] = numberOfPaths;
		return {numberOfPaths, cache};
	},
	part1: function(input = this.processInput()) {
		return this.enumeratePaths("out", "you", input).numberOfPaths;
	},
	part2: function(input = this.processInput()) {
		return this.enumeratePaths("out", "dac", input).numberOfPaths * this.enumeratePaths("dac", "fft", input).numberOfPaths * this.enumeratePaths("fft", "svr", input).numberOfPaths
			+ this.enumeratePaths("out", "fft", input).numberOfPaths * this.enumeratePaths("fft", "dac", input).numberOfPaths * this.enumeratePaths("dac", "svr", input).numberOfPaths;
	}
}