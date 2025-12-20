"use strict";
const AoC2025_05 = {
	processInput: function(input = document.body.innerText) {
		let parts = input.split("\n\n");
		let ranges = parts[0].split("\n").map(row => row.split("-").map(endpoint => Number(endpoint)));
		let available = parts[1].split("\n").filter(row => row !== "");
		return {ranges, available};
	},
	part1: function(input = this.processInput()) {
		let out = 0;
		availableLoop: for (let id of input.available) {
			for (let range of input.ranges) {
				if ((range[0] <= id) && (id <= range[1])) {
					out++;
					continue availableLoop;
				}
			}
		}
		return out;
	},
	/*
	For part 2, if there are no overlapping ranges in the input, then this is simply the total length of all the intervals.
	However, there are overlapping ranges in the input. So, we will consider each range one at a time.
	If it does not overlap with any checked range, we add it to the checked list.
	However, if there is overlap with any range, instead of adding it to the list, we will merge these two ranges together.
	We will then re-run this merging procedure for the merged range (in case of iterated overlap).
	Once this has been done for all the ranges, there should be no overlapping ranges.
	*/
	mergeRanges: function(range1, range2) {
		// As we already know that the ranges overlap when this is called, we do not need to run any additional checks to verify that this is correct.
		return [Math.min(range1[0], range2[0]), Math.max(range1[1], range2[1])];
	},
	rangesHaveOverlap: function(range1, range2) {
		// Two ranges overlap if and only if the larger startpoint is less than the smaller endpoint.
		return Math.max(range1[0], range2[0]) <= Math.min(range1[1], range2[1]);
	},
	addRangeToNonOverlappingList: function(checkedList, newRange) {
		/*
		If there is no overlap, we return `checkedList`, unchanged, and `successfulMerge` which is set to false.
		- checkedList: with the newRange appended;
		- successfulMerge: false.
		If there is overlap, we return:
		- checkedList: with the overlapping checked range removed;
		- mergedRange: the merge of `newRange` and the overlapping checked range the merged range;
		- successfulMerge: true.
		*/
		for (let checkedID = 0; checkedID < checkedList.length; checkedID++) {
			let checkedRange = checkedList[checkedID];
			if (this.rangesHaveOverlap(checkedRange, newRange)) {
				checkedList.splice(checkedID, 1);
				return {checkedList, mergedRange: this.mergeRanges(checkedRange, newRange), successfulMerge: true};
			}
		}
		checkedList.push(newRange);
		return {checkedList, successfulMerge: false};
	},
	part2: function(input = this.processInput()) {
		let checkedList = [];
		let uncheckedList = input.ranges;
		while (uncheckedList.length > 0) {
			let additionResult = this.addRangeToNonOverlappingList(structuredClone(checkedList), uncheckedList.splice(0, 1)[0]);
			if (additionResult.successfulMerge) {
				checkedList = structuredClone(additionResult.checkedList);
				uncheckedList.push(structuredClone(additionResult.mergedRange));
			} else {
				checkedList = structuredClone(additionResult.checkedList);
			}
		}
		return checkedList.map(range => range[1] - range[0] + 1).reduce((a, b) => a + b);
	}
}