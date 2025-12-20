const AoC2025_08 = {
	processInput: function(input = document.body.innerText) {
		return input.split("\n").filter(row => row !== "").map(row => row.split(",").map(col => Number(col)));
	},
	squareDistance: function(id1, id2, input = this.processInput()) {
		// We will work with squared distances throughout this whole puzzle to avoid radical floating point mess.
		return (input[id1][0] - input[id2][0]) ** 2 + (input[id1][1] - input[id2][1]) ** 2 + (input[id1][2] - input[id2][2]) ** 2
	},
	getAllAccessibleBoxes: function(id, connections) {
		/*
		Given the list of all arcs in the network, find all the boxes accessible from a given box.
		The actual coordinates of the boxes are irrelevant so we do not need to pass them here.
		*/
		let out = {};
		out[id] = true;
		/*
		We will iterate through the list of connections repeatedly. Every time we encounter a arc connected to part of the output, we add the other end to the output.
		If, after a pass, the length of the output does not change, we return.
		*/
		while (true) {
			let previousLength = Object.keys(out).length;
			for (let connectionNum = 0; connectionNum < connections.length; connectionNum++) {
				let connection = connections[connectionNum];
				if (out[connection[0]] && (!out[connection[1]])) {
					out[connection[1]] = true;
				}
				if (out[connection[1]] && (!out[connection[0]])) {
					out[connection[0]] = true;
				}
			}
			if (Object.keys(out).length === previousLength) {
				return Object.keys(out);
			}
		}
	},
	arcsByWeight: function(input = this.processInput()) {
		/*
		Return a list of every possible path between two boxes, sorted in ascending order of square-distance.
		*/
		let out = [];
		for (let id1 = 0; id1 < (input.length - 1); id1++) {
			for (let id2 = id1 + 1; id2 < input.length; id2++) {
				out.push([id1, id2, this.squareDistance(id1, id2, input)]);
			}
		}
		out.sort((a, b) => a[2] > b[2]);
		return out.map(x => x.slice(0, 2));
	},
	part1: function(input = this.processInput()) {
		/*
		After determining the 1000 shortest connections, we will find the unique circuits using the following procedure:
		- Select the box with the smallest id out of boxes that have not been assigned to a circuit.
		- Give this box a circuit id.
		- Give all connected boxes a circuit id.
		- Repeat until all boxes have ids.
		*/
		let connections = this.arcsByWeight(input).slice(0, input.length);
		let boxCircuitIds = {};
		let circuitIdsUsed = 0;
		for (let boxNum = 0; boxNum < input.length; boxNum++) {
			if (boxCircuitIds[boxNum] === undefined) {
				let connectedBoxes = this.getAllAccessibleBoxes(boxNum, connections);
				for (let connectedBox of connectedBoxes) {
					boxCircuitIds[connectedBox] = circuitIdsUsed;
				}
				circuitIdsUsed++;
			}
		}
		/*
		We initially use this array to store the number of boxes in circuit 0 in position 0, the number of boxes in circuit 1 in position 1 and so on.
		Makes for easy sorting later!
		*/
		let boxesPerCircuit = [];
		for (let boxNum = 0; boxNum < input.length; boxNum++) {
			if (boxesPerCircuit[boxCircuitIds[boxNum]] === undefined) {
				boxesPerCircuit[boxCircuitIds[boxNum]] = 0;
			}
			boxesPerCircuit[boxCircuitIds[boxNum]]++;
		}
		boxesPerCircuit.sort((a, b) => a < b);
		return boxesPerCircuit.slice(0, 3).reduce((a, b) => a * b);
	},
	part2: function(input = this.processInput()) {
		/*
		After adding each arc, check if the whole network is connected. If it is, we can return.
		To check this, we simply find all boxes accessible from box 0 and check if there are 1000 boxes in this list.
		*/
		let connections = this.arcsByWeight(input);
		for (let arcNum = input.length; arcNum < connections.length; arcNum++) { // We can add the first 1000 arcs straight away as we know from part 1 they are not enough.
			if (this.getAllAccessibleBoxes(0, connections.slice(0, arcNum)).length === input.length) {
				return input[connections[arcNum - 1][0]][0] * input[connections[arcNum - 1][1]][0];
			}
		}
	}
}