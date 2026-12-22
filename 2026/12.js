"use strict";

/** It seems that all valid inputs are such that the exit of each room, mundane
 * or expanded, is on the centre of each wall. This greatly simplifies our work.
 */
const AoC2026_12 = {
    processInput: function(input = document.body.innerText) {
        return Object.fromEntries(input.split("\n\n\n").map(function(room) {
            let parts = room.split("\n\n");
            return [parts[0][6], {
                recursive: parts[1].split("\n").map(row => row.split("")),
                mundane: parts[2].split("\n").map(row => row.split(""))
            }];
        }));
    },
    // Takes a `graph` consisting of a map of maps of vertex pairs to distances
    // and a `startVertex`. Returns the shortest distance from the `startVertex`
    // to every vertex in the graph.
    dijkstra: function(graph, startVertex, startValue = 0) {
        let verticesToConsider = [startVertex];
        let verticesChecked = [];
        let out = {};
        out[startVertex] = startValue;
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
    /**
     * Converts a mundane grid to dijkstrable format.
     * @param {string[][]} grid The mundane grid.
     * @returns {Object.<string, Object.<string, number>>}
     */
    mundaneGridToGraph: function(grid) {
        let out = {};
        for (let row = 0; row < grid.length; row++) {
            for (let col = 0; col < grid[0].length; col++) {
                if (grid[row][col] === ".") {
                    let next = {};
                    for (let displacement of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
                        let adj = [row + displacement[0], col + displacement[1]];
                        if (grid[adj[0]]?.[adj[1]] === ".") {
                            next[adj[0] + "," + adj[1]] = 1;
                        }
                    }
                    out[row + "," + col] = next;
                }
            }
        }
        return out;
    },
    /**
     * Finds the shortest distance through each orientation of a mundane room.
     * @param {Object.<string, Object.<string, number>>} graph The graph corresponding to this room in dijkstrable format.
     * @returns {Object.<string, number>}
     */
    mundaneDistances: function(graph) {
        let crit1 = Object.keys(graph).map(x => Number(x.split(",")[0])).reduce((a, b) => Math.max(a, b));
        let crit2 = crit1 / 2;
        let lCoord = crit2 + ",0";
        let rCoord = crit2 + "," + crit1;
        let uCoord = "0," + crit2;
        let dCoord = crit1 + "," + crit2;
        let lStart = this.dijkstra(graph, lCoord, 1);
        let rStart = this.dijkstra(graph, rCoord, 1);
        let uStart = this.dijkstra(graph, uCoord, 1);
        let dStart = this.dijkstra(graph, dCoord, 1);
        return {
            LR: lStart[rCoord],
            LU: lStart[uCoord],
            LD: lStart[dCoord],
            RL: rStart[lCoord],
            RU: rStart[uCoord],
            RD: rStart[dCoord],
            UL: uStart[lCoord],
            UR: uStart[rCoord],
            UD: uStart[dCoord],
            DL: dStart[lCoord],
            DR: dStart[rCoord],
            DU: dStart[uCoord]
        }
    },
    /**
     * Converts a recursive grid to dijkstrable format.
     * Note that all coordinates are doubled in recursive grids, and the distances recorded are distances between edges.
     * @param {string[][]} grid The recursive grid.
     * @param {Object.<string, Object.<string, number>>} distances The distances between the edges for each room in the previous iteration.
     * @returns {Object.<string, Object.<string, number>>}
     */
    recursiveGridToGraph: function(grid, distances) {
        // Each room is a square with side length 2 in this format, with its centre
        // at (1, 1).
        const letterToDisplacement = {L: [1, 0], R: [1, 2], U: [0, 1], D: [2, 1]}
        let out = {};
        for (let row = 0; row < grid.length; row++) {
            for (let col = 0; col < grid[0].length; col++) {
                let dists = distances[grid[row][col]];
                for (let ltr1 in letterToDisplacement) {
                    for (let ltr2 in letterToDisplacement) {
                        if (dists[ltr1 + ltr2] !== undefined) {
                            let r1 = row * 2 + letterToDisplacement[ltr1][0];
                            let c1 = col * 2 + letterToDisplacement[ltr1][1];
                            let r2 = row * 2 + letterToDisplacement[ltr2][0];
                            let c2 = col * 2 + letterToDisplacement[ltr2][1];
                            if (out[r1 + "," + c1] === undefined) {
                                out[r1 + "," + c1] = {};
                            }
                            out[r1 + "," + c1][r2 + "," + c2] = dists[ltr1 + ltr2];
                        }
                    }
                }
            }
        }
        return out;
    },
    /**
     * Finds edge-to-edge distances for a recursive room, given its graph and the
     * distance table for the previous iteration.
     * @param {string[][]} graph The graph of this recursive grid.
     * @returns {Object.<string, Object.<string, number>>}
     */
    recursiveDistances: function(graph) {
        let crit1 = Object.keys(graph).map(x => Number(x.split(",")[0])).reduce((a, b) => Math.max(a, b));
        let crit2 = crit1 / 2;
        let lCoord = crit2 + ",0";
        let rCoord = crit2 + "," + crit1;
        let uCoord = "0," + crit2;
        let dCoord = crit1 + "," + crit2;
        let lStart = this.dijkstra(graph, lCoord);
        let rStart = this.dijkstra(graph, rCoord);
        let uStart = this.dijkstra(graph, uCoord);
        let dStart = this.dijkstra(graph, dCoord);
        return {
            LR: lStart[rCoord],
            LU: lStart[uCoord],
            LD: lStart[dCoord],
            RL: rStart[lCoord],
            RU: rStart[uCoord],
            RD: rStart[dCoord],
            UL: uStart[lCoord],
            UR: uStart[rCoord],
            UD: uStart[dCoord],
            DL: dStart[lCoord],
            DR: dStart[rCoord],
            DU: dStart[uCoord]
        }
    },
    part1: function(input = this.processInput(), iterations = 8) {
        let roomTypes = Object.keys(input);
        let distanceTable = Object.fromEntries(roomTypes.map(id => [id, this.mundaneDistances(this.mundaneGridToGraph(input[id].mundane))]));
        for (let i = 0; i < iterations + 1; i++) {
            distanceTable = Object.fromEntries(roomTypes.map(id => [id, this.recursiveDistances(this.recursiveGridToGraph(input[id].recursive, distanceTable))]));
        }
        return distanceTable.T.LR - 1;
    }
}