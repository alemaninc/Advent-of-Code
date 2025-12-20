"use strict";
const AoC2025_06 = {
	processInputPart1: function(input = document.body.innerText) {
		/*
		We could do some overcomplicated string manipulation to identify empty columns in the input to make sure we pick up
		all the numbers and operators in the correct alignment with each other.
		However we can simply split each row by spaces and remove all empty strings, and then all the first items will match up,
		all the second items will match up, and so on.
		So we will simply do that.
		*/
		return input.split("\n").filter(row => row !== "").map(row => row.split(" ").filter(col => col !== ""))
	},
	part1: function(input = this.processInputPart1()) {
		let out = 0;
		for (let colNum = 0; colNum < input[0].length; colNum++) {
			let numbers = [];
			for (let rowNum = 0; rowNum < (input.length - 1); rowNum++) {
				numbers.push(Number(input[rowNum][colNum]));
			}
			let reducer;
			if (input[input.length - 1][colNum] === "+") {
				reducer = (a, b) => a + b;
			} else {
				reducer = (a, b) => a * b;
			}
			out += numbers.reduce(reducer);
		}
		return out;
	},
	processInputPart2: function(input = document.body.innerText) {
		/*
		It turns out actually reading the input left to right like the puzzle text suggests makes things a whole lot easier.
		Read each column, going right-to-left, downward. Whenever we encounter a digit, we append it to that column's number.
		Whenever we encounter an operator, we reduce all current numbers using this operator, add this to our output then delete all stored numbers.

		To simplify reading the input this way, we will first transpose and reflect it.
		*/
		let originalRows = input.split("\n").filter(row => row !== "");
		let out = [];
		for (let colNum = originalRows[0].length - 1; colNum >= 0; colNum--) {
			out.push("");
			for (let rowNum = 0; rowNum < originalRows.length; rowNum++) {
				out[out.length - 1] += originalRows[rowNum][colNum];
			}
		}
		return out;
	},
	part2: function(input = this.processInputPart2()) {
		let out = 0;
		let currentNumbers = [];
		for (let colNum = 0; colNum < input.length; colNum++) {
			let nextNumber = input[colNum].replaceAll(" ", "").replace("+", "").replace("*", "");
			if (nextNumber !== "") {
				currentNumbers.push(Number(nextNumber));
			}
			if (input[colNum].includes("+")) {
				out += currentNumbers.reduce((a, b) => a + b);
				currentNumbers = [];
			} else if (input[colNum].includes("*")) {
				out += currentNumbers.reduce((a, b) => a * b);
				currentNumbers = [];
			}
		}
		return out;
	}
}