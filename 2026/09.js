"use strict";

const AoC2026_09 = {
    processInput: function(input = document.body.innerText) {
        return input.split("\n").filter(row => row !== "").map(x => x.split(""));
    },
    // Returns an array of all coordinates in an input. Coordinate [r, c] is stored
    // as BigInt(1000r + c) for easy list checking and more concise division by 1000
    // (to convert back into coordinate form).
    coordArray: function(input) {
        return Array(input.length).fill(undefined).map((_, rowNum) => Array(input[0].length).fill(undefined).map((_, colNum) => BigInt(rowNum * 1000 + colNum))).flat(1);
    },
    // Finds the 1-norm distance between two points.
    distance: function(p1, p2) {
        return Math.abs(Number(p1 / 1000n - p2 / 1000n)) + Math.abs(Number(p1 % 1000n - p2 % 1000n));
    },
    // Finds all possible connections of a given cell.
    connectors: function(input, coord, forceBlanks) {
        let row = Number(coord / 1000n);
        let col = Number(coord % 1000n);
        let connectors = []; // This takes displacements as inputs.
        if (col !== 0 && "-FL".includes(input[row][col - 1])) {
            connectors.push(-1n);
        }
        if (col !== input[0].length - 1 && "-7J".includes(input[row][col + 1])) {
            connectors.push(1n);
        }
        if (row !== 0 && "|F7".includes(input[row - 1][col])) {
            connectors.push(-1000n);
        }
        if (row !== input.length - 1 && "|LJ".includes(input[row + 1][col])) {
            connectors.push(1000n);
        }
        // If there are less than two connections at this stage (or we are forcing blanks), we can then
        // add all adjacent damaged traces.
        if (connectors.length < 2 || forceBlanks) {
            if (col !== 0 && input[row][col - 1] === ".") {
                connectors.push(-1n);
            }
            if (col !== input[0].length - 1 && input[row][col + 1] === ".") {
                connectors.push(1n);
            }
            if (row !== 0 && input[row - 1][col] === ".") {
                connectors.push(-1000n);
            }
            if (row !== input.length - 1 && input[row + 1][col] === ".") {
                connectors.push(1000n);
            }
        }
        return connectors;
    },
    // Takes two connectors and returns the relevant trace.
    traceFromConnectors: function(connectors) {
        if (connectors.includes(-1n) && connectors.includes(1n)) {
            return "-";
        } else if (connectors.includes(-1000n) && connectors.includes(1000n)) {
            return "|";
        } else if (connectors.includes(-1n) && connectors.includes(-1000n)) {
            return "J";
        } else if (connectors.includes(-1n) && connectors.includes(1000n)) {
            return "7";
        } else if (connectors.includes(1n) && connectors.includes(-1000n)) {
            return "L";
        } else if (connectors.includes(1n) && connectors.includes(1000n)) {
            return "F";
        }
    },
    simpleRepair: function(input = this.processInput()) {
        // Store all damaged traces that need to be checked.
        let queue = this.coordArray(input).filter(x => input[x / 1000n][x % 1000n] === ".");
        squareLoop: while (queue.length !== 0) {
            let next = queue.shift();
            let row = Number(next / 1000n);
            let col = Number(next % 1000n);
            if (input[row][col] !== ".") {
                continue squareLoop;
            }
            // Find out how many adjacent cells can connect here, treating damaged traces as obstructions to begin.
            //  If there are exactly two connections, we can deduce this trace.
            let connectors = this.connectors(input, next, false);
            if (connectors.length === 2) {
                input[row][col] = this.traceFromConnectors(connectors);
                if (row !== 0 && input[row - 1][col] === ".") {
                    queue.push(BigInt((row - 1) * 1000 + col));
                }
                if (row !== input.length - 1 && input[row + 1][col] === ".") {
                    queue.push(BigInt((row + 1) * 1000 + col));
                }
                if (col !== 0 && input[row][col - 1] === ".") {
                    queue.push(BigInt(row * 1000 + (col - 1)));
                }
                if (col !== input.length - 1 && input[row][col + 1] === ".") {
                    queue.push(BigInt(row * 1000 + (col + 1)));
                }
            }
        }
        return input;
    },
    part1: function(input = this.simpleRepair()) {
        let out = 0;
        for (let row = 0; row < input.length; row++) {
            for (let col = 0; col < input[0].length; col++) {
                out += ({
                    ".": 0,
                    "#": 0,
                    "|": 2,
                    "-": 3,
                    "F": 5,
                    "7": 7,
                    "L": 11,
                    "J": 13
                })[input[row][col]] * (1 + row + col * 1000);
            }
        }
        return out;
    },
    // This will partition all traces on a board into an array of contiguous
    // traces, and records the pair of damaged traces incident at each endpoints.
    partitionTraces: function(input) {
        let toConsider = this.coordArray(input).filter(x => !"#.".includes(input[x / 1000n][x % 1000n]));
        let out = [];
        while (toConsider.length !== 0) {
            let nextPart = [];
            let contents = [toConsider[0]];
            let checked = {};
            while (contents.length !== 0) {
                let nextCheck = contents.shift();
                toConsider.splice(toConsider.indexOf(nextCheck), 1);
                let displacements = ({
                    ".": [],
                    "|": [-1000n, 1000n],
                    "-": [-1n, 1n],
                    "F": [1000n, 1n],
                    "7": [1000n, -1n],
                    "L": [-1000n, 1n],
                    "J": [-1000n, -1n]
                })[input[nextCheck / 1000n][nextCheck % 1000n]];
                for (let displacement of displacements) {
                    let displaced = nextCheck + displacement;
                    if (input[displaced / 1000n][displaced % 1000n] === ".") {
                        nextPart.push(displaced);
                    } else if (checked[displaced] === undefined && !contents.includes(displaced)) {
                        contents.push(displaced);
                    }
                }
                if (checked[nextCheck] === undefined) {
                    checked[nextCheck] = true;
                }
            }
            out.push(nextPart);
        }
        return out;
    },
    part2: function(input = this.processInput()) {
        // We will use partitioned traces to identify contiguous circuits that
        // have incident spaces that are directly adjacent to each other.
        // These spaces cannot directly connect to each other (or else a
        // 'single connected circuit' is impossible), which removes
        // one possibility for how they can be wired. So if either of these
        // spaces only had two wiring possibilities to begin, we can determine
        // the trace it has. We then run the simple repair algorithm again and
        // recurse.
        while (true) {
            input = this.simpleRepair(input);
            let damagedBefore = input.flat().filter(x => x === ".").length;
            if (damagedBefore === 0) { // We have a single connected circuit!
                return AoC2026_09.part1(input); // lol
            }
            let partitions = this.partitionTraces(input);
            loop: for (let partition of partitions) {
                if (this.distance(...partition) === 1) {
                    for (let incident of partition) {
                        let connectors = this.connectors(input, incident, true);
                        // Third connector is the endpoint adjacent to this incident
                        // space. We remove the connector that leads to the other
                        // incident space and wire the remaining two.
                        if (connectors.length === 3) {
                            let reducedConnectors = connectors.filter(x => !partition.includes(incident + x));
                            input[incident / 1000n][incident % 1000n] = this.traceFromConnectors(reducedConnectors);
                            continue loop; // For some reason if we add both traces in an iteration loops form. :/
                        }
                    }
                }
            }
            if (damagedBefore === input.flat().filter(x => x === ".").length) {
                throw "Cannot solve using this method.";
            }
        }
    },
    // Pretty-prints an input.
    prettifyInput: function(input) {
        console.log("\n" + input.map(x => x.join("")
            .replaceAll('.', '·')
            .replaceAll('#', '█')
            .replaceAll('7', '┐')
            .replaceAll('F', '┌')
            .replaceAll('L', '└')
            .replaceAll('J', '┘')
            .replaceAll('-', '─')
            .replaceAll('|', '│')).join("\n"));
    }
}