"use strict";
const AoC2025_10 = {
	processInput: function(input = document.body.innerText) {
		let lines = input.split("\n").filter(row => row !== "");
		let out = [];
		for (let line of lines) {
			let splitLine = line.split(" ");
			let endState = splitLine[0].split("").map((onState, position) => (onState === "#") ? (position - 1) : -1).filter(x => x !== -1).join("");
			let buttons = splitLine.slice(1, splitLine.length - 1).map(button => button.replace("(", "").replace(")", "").split(","));
			let joltages = splitLine[splitLine.length - 1].replace("{", "").replace("}", "").split(",");
			out.push({endState, buttons, joltages});
		}
		return out;
	},
	part1: function(input = this.processInput()) {
		/*
		For each machine, we create a list `reachableStates` of light configurations starting at {"": 0}.
		"" denotes the lights that are on (in this case none of them; something like "13" would denote lights 1 and 3, etc).
		0 denotes the minimal number of clicks to reach this configuration.
		We then use this list and the list of buttons to iteratively reach new configurations until we reach the desired configuration.
		*/
		let out = 0;
		for (let machine of input) {
			let reachableStates = {"": 0};
			while (reachableStates[machine.endState] === undefined) {
				let statesToCheck = Object.keys(reachableStates);
				for (let stateToCheck of statesToCheck) {
					for (let button of machine.buttons) {
						let state = stateToCheck.split("");
						for (let toggledLight of button) {
							if (state.includes(toggledLight)) {
								state.splice(state.indexOf(toggledLight), 1);
							} else {
								state.push(toggledLight);
							}
						}
						state.sort();
						reachableStates[state.join("")] = Math.min(reachableStates[state.join("")] ?? Infinity, reachableStates[stateToCheck] + 1);
					}
				}
			}
			out += reachableStates[machine.endState];
		}
		return out;
	},
	/*
	Part 2 does not specify use of the indicator lights, but we will use them anyway to simplify the problem.
	If, for example, we have a joltage array {3, 5, 4, 7}, the indicator lights will read [##.#] at the end of the configuration.
	We find all combinations of single button presses that will set the indicator lights to this state.
	This determines the parity of the amount of times every button can be clicked.
	Then, the remaining button presses needed will contain only even numbers.
	{2, 4, 4, 6} is a possible residue, but there will sometimes be others: the optimal configuration may have a different
	initial residue such as {2, 4, 4, 4}.
	For all possible residues, we then divide them by 2 and repeat this procedure:
	this will tell us the 2's digit of how many digits each button can be pressed in each combination, then the 4's digit, and so on.
	This will give us a set of possible amounts of clicks, which we then take the smallest number in.

	The jolt cache for the `part2PressesNeeded` function is the number of presses needed for each combination of joltages.
	Napkin maths indicates that this shouldn't be needed but I am no mathematician so here we go.

	The button cache shows the combinations of buttons that can be pressed to make all residues even given a combination
	of parities of input joltages. For the 10 light machines this requires 1024 operations to determine so we do not want
	to be doing it again at each iteration.
	*/
	part2PressesNeeded: function(buttons, joltages, joltCache = {}, buttonCache = {}) {
		if (Object.keys(buttonCache).length === 0) {
			for (let permutationId = 0; permutationId < 2 ** buttons.length; permutationId++) {
				let residues = Array(joltages.length).fill(0);
				for (let buttonId = 0; buttonId < buttons.length; buttonId++) {
					let willPress = ((permutationId / 2 ** buttonId) % 2) >= 1;
					if (willPress) {
						for (let light of buttons[buttonId]) {
							residues[light] = 1 - residues[light];
						}
					}
				}
				if (buttonCache[JSON.stringify(residues)] === undefined) {
					buttonCache[JSON.stringify(residues)] = [];
				}
				buttonCache[JSON.stringify(residues)].push(permutationId);
			}
		}
		joltCache = structuredClone(joltCache);
		if (joltCache[JSON.stringify(joltages)] !== undefined) {
			return {presses: joltCache[JSON.stringify(joltages)], joltCache}; 
		} if (joltages.map(x => Math.sign(x)).includes(-1)) { // If any negative joltages occur, this iteration is invalid.
			return {presses: Infinity, joltCache};
		} else if (joltages.reduce((a, b) => a + b) === 0) { // If all joltages are 0, this iteration is complete.
			return {presses: 0, joltCache};
		}
		let out = [];
		for (let permutationId of (buttonCache[JSON.stringify(joltages.map(x => x % 2))] ?? [])) {
			let partialOutput = 0;
			let residualJoltages = structuredClone(joltages);
			for (let buttonId = 0; buttonId < buttons.length; buttonId++) {
				let willPress = ((permutationId / 2 ** buttonId) % 2) >= 1;
				if (willPress) {
					for (let light of buttons[buttonId]) {
						residualJoltages[light]--;
					}
					partialOutput++;
				}
			}
			if (!residualJoltages.map(x => x % 2).includes(1)) { // Recurse only if all residual joltages are even:
				let iteratedResult = this.part2PressesNeeded(buttons, residualJoltages.map(x => x / 2), joltCache, buttonCache);
				joltCache = structuredClone(iteratedResult.joltCache);
				out.push(partialOutput + 2 * iteratedResult.presses);
			}
		}
		out = out.reduce((a, b) => Math.min(a, b), Infinity);
		joltCache[JSON.stringify(joltages)] = out;
		return {presses: out, joltCache: structuredClone(joltCache)};
	},
	part2: function(input = this.processInput()) {
		let out = 0;
		for (let machine of input) {
			out += this.part2PressesNeeded(machine.buttons, machine.joltages).presses;
		}
		return out;
	}
}