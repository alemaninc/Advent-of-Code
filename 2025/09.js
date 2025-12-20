"use strict";
const AoC2025_09 = {
	processInput: function(input = document.body.innerText) {
		return input.split("\n").filter(row => row !== "").map(row => row.split(",").map(col => Number(col)));
	},
	part1: function(input = this.processInput()) {
		let out = 0;
		for (let rectId2 = 1; rectId2 < input.length; rectId2++) {
			for (let rectId1 = 0; rectId1 < rectId2; rectId1++) {
				let nextWidth = Math.abs(input[rectId1][0] - input[rectId2][0]) + 1;
				let nextHeight = Math.abs(input[rectId1][1] - input[rectId2][1]) + 1;
				let nextArea = nextHeight * nextWidth;
				if (nextArea > out) {
					out = nextArea;
				}
			}
		}
		return out;
	},
	/*
	For part 2, we will remove 1 layer from the sides of each rectangle, then check for any intersections with the green border.
	It is necessary (although not sufficient) for there to be no intersections, as if the green border passes through this
	"chopped rectangle" then there must be cells on both sides of the border within the rectangle so it is invalid.
	This approach does not in fact cover all cases (namely cases where the chopped rectangle is entirely outside the
	green border and rectangles with a width of 2 or less where the "chopped rectangle" does not exist).
	However any rectangles of this nature are always much smaller than other rectangles so in practice this approach should always work.
	*/
	validPart2Rectangle: function(rectId1, rectId2, input = this.processInput()) {
		// First, find the red vertices that define the original rectangle.
		let redVertex1 = input[rectId1];
		let redVertex2 = input[rectId2];
		/*
		Now, we find a "minimal" and "maximal" vertex: these are the two vertices with respectively the smallest and largest
		coordinates that define our original rectangle. With this, we can then add 1 to each coordinate of the minimal vertex,
		and subtract 1 from each coordinate of the maximal vertex, and this will give our "chopped rectangle".
		*/
		let minimalVertex = [Math.min(redVertex1[0], redVertex2[0]) + 1, Math.min(redVertex1[1], redVertex2[1]) + 1];
		let maximalVertex = [Math.max(redVertex1[0], redVertex2[0]) - 1, Math.max(redVertex1[1], redVertex2[1]) - 1];
		/*
		Overlap between the rectangle and a border exists if and only if there is overlap between both the range of x-coordinates
		of the rectangle and border and the range of y-coordinates of the rectangle and border.
		*/
		for (let edgeStartId = 0; edgeStartId < input.length; edgeStartId++) {
			let edgeVertex1 = input[edgeStartId];
			let edgeVertex2 = input[(edgeStartId + 1) % input.length];
			let minimalEdgeVertex = [Math.min(edgeVertex1[0], edgeVertex2[0]), Math.min(edgeVertex1[1], edgeVertex2[1])];
			let maximalEdgeVertex = [Math.max(edgeVertex1[0], edgeVertex2[0]), Math.max(edgeVertex1[1], edgeVertex2[1])];
			let horizontalOverlap = Math.max(minimalVertex[0], minimalEdgeVertex[0]) <= Math.min(maximalVertex[0], maximalEdgeVertex[0]);
			let verticalOverlap = Math.max(minimalVertex[1], minimalEdgeVertex[1]) <= Math.min(maximalVertex[1], maximalEdgeVertex[1]);
			if (horizontalOverlap && verticalOverlap) {
				return false;
			}
		}
		return true;
	},
	part2: function(input = this.processInput()) {
		let out = 0;
		for (let rectId2 = 1; rectId2 < input.length; rectId2++) {
			rectangleLoop: for (let rectId1 = 0; rectId1 < rectId2; rectId1++) {
				if (!this.validPart2Rectangle(rectId1, rectId2, input)) {
					continue rectangleLoop;
				}
				let nextWidth = Math.abs(input[rectId1][0] - input[rectId2][0]) + 1;
				let nextHeight = Math.abs(input[rectId1][1] - input[rectId2][1]) + 1;
				let nextArea = nextHeight * nextWidth;
				if (nextArea > out) {
					out = nextArea;
				}
			}
		}
		return out;
	}
}