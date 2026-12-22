"use strict";

const AoC2026_10 = {
    processInput: function(input = document.body.innerText) {
        return input.split("\n\n").map(maze => maze.split("\n").filter(row => row !== "").map(row => row.split("")));
    },
    // Takes a `graph` consisting of a map of maps of vertex pairs to distances
    // and a `startVertex`. Returns the shortest distance from the `startVertex`
    // to every vertex in the graph.
    dijkstra: function(graph, startVertex) {
        let verticesToConsider = [startVertex];
        let verticesChecked = [];
        let out = {};
        out[startVertex] = 0;
        while (verticesToConsider.length !== 0) {
            let next = verticesToConsider[0];
            for (let connection in graph[next]) {
                out[connection] = Math.min(out[connection] ?? Infinity, out[next] + graph[next][connection]);
                if (!verticesChecked.includes(connection) && !verticesToConsider.includes(connection)) {
                    verticesToConsider.push(connection);
                }
            }
            verticesChecked.push(verticesToConsider.shift());
        }
        return out;
    },
    // Converts an individual `maze` into a Dijkstrable format.
    mazeToGraph: function(maze) {
        let out = {};
        // Assume borders are always unreachable.
        for (let row = 1; row < maze.length - 1; row++) {
            for (let col = 1; col < maze[0].length - 1; col++) {
                if (maze[row][col] !== "#") {
                    out[row + "," + col] = {};
                    let adjacents = [[row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]];
                    for (let adj of adjacents) {
                        if (maze[adj[0]][adj[1]] !== "#") {
                            out[row + "," + col][adj[0] + "," + adj[1]] = 1;
                        }
                    }
                }
            }
        }
        return out;
    },
    // Simple repeated application of Dijkstra (which is equivalent to BFS here).
    part1: function(input = this.processInput()) {
        let out = 1;
        for (let maze of input) {
            let graph = this.mazeToGraph(maze);
            let botCoords = [];
            let shelterCoords = [];
            let instructionsNeeded = 0;
            for (let row = 1; row < maze.length - 1; row++) {
                for (let col = 1; col < maze[0].length - 1; col++) {
                    if (maze[row][col] === "@") {
                        botCoords.push(row + "," + col);
                    } else if (maze[row][col] === "S") {
                        shelterCoords.push(row + "," + col);
                    }
                }
            }
            for (let bot of botCoords) {
                let dijkstra = this.dijkstra(graph, bot);
                for (let shelter of shelterCoords) {
                    if (dijkstra[shelter] !== undefined) {
                        instructionsNeeded += dijkstra[shelter];
                    }
                }
            }
            out *= instructionsNeeded;
        }
        return out;
    },
    // What if I told you we're going to do BFS again...
    part2: function(input = this.processInput()) {
        let out = 1;
        mazeLoop: for (let maze of input) {
            let botCoords = [];
            let shelterCoords = [];
            for (let row = 1; row < maze.length - 1; row++) {
                for (let col = 1; col < maze[0].length - 1; col++) {
                    if (maze[row][col] === "@") {
                        botCoords.push(row + "," + col);
                    } else if (maze[row][col] === "S") {
                        shelterCoords.push(row + "," + col);
                    }
                }
            }
            // We store 2n-dimensional coordinates (where n is the number of bots)
            // where each pair is the coordinates of one robot. The sample space
            // contains trillions of possible tuples, but the overwhelming majority
            // of them can never appear. So instead of precomputing the whole
            // graph like for normal Dijkstra, we're going to only find the bits
            // we need. (We also aren't going to back-navigate to previously seen
            // configurations.)
            let tuplesSeen = {};
            tuplesSeen[botCoords.join("|")] = true;
            let tuplesToCheck = [botCoords.join("|")];
            // We don't need to store how many instructions are needed to reach
            // each location, as long as we know that the location can be reached
            // in fewer instructions than this.
            let instructionsNeeded = 0;
            while (true) {
                instructionsNeeded++;
                let nextTuplesToCheck = [];
                for (let tuple of tuplesToCheck) {
                    let bots = tuple.split("|");
                    instructionLoop: for (let displacement of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                        let destination = [];
                        for (let botNum = 0; botNum < bots.length; botNum++) {
                            let bot = bots[botNum];
                            let botCoords = bot.split(",").map(x => Number(x));
                            let newCoords = [botCoords[0] + displacement[0], botCoords[1] + displacement[1]];
                            if (maze[newCoords[0]][newCoords[1]] !== "#") {
                                destination.push(newCoords[0] + "," + newCoords[1]);
                            } else {
                                destination.push(bot);
                            }
                        }
                        destination = destination.join("|");
                        if (destination === shelterCoords.join("|")) {
                            out *= instructionsNeeded;
                            continue mazeLoop;
                        } else if (tuplesSeen[destination] === undefined) {
                            tuplesSeen[destination] = true;
                            nextTuplesToCheck.push(destination);
                        }
                    }
                }
                tuplesToCheck = nextTuplesToCheck;
            }
        }
        return out;
    }
}