"use strict";

// We will define this here for and then probably copy paste it into all sorts of
// alemaninc applications from here onwards. Fun!
class Matrix {
    // Creates a matrix from a 2D array.
    constructor(matrix) {
        this.matrix = matrix;
    }
    // Creates a zero matrix given its dimensions.
    static zero(rows, cols) {
        return Array.from({length: rows}, () => Array(cols).fill(0));
    }
    // Return the number of rows of the matrix.
    // Matrices are entered top-bottom, left-right.
    get rows() {
        return this.matrix.length;
    }
    // Return the number of columns of the matrix.
    get cols() {
        return (this.rows === 0) ? 0 : this.matrix[0].length;
    }
    // Adds this matrix to another matrix.
    add(mtx) {
        if (this.rows === mtx.rows && this.cols === mtx.cols) {
            return this.matrix.map((row, rowNum) => row.map((col, colNum) => col + mtx[rowNum][colNum]));
        } else {
            throw "Matrix addition must be between conformable matrices.";
        }
    }
    // Multiplies this matrix by a scalar.
    scalarMul(num) {
        return new Matrix(this.matrix.map(row => row.map(col => col * num)));
    }
    // Multiplies this matrix by another matrix.
    rightMul(mtx) {
        if (this.rows !== mtx.rows) {
            throw "Matrix multiplication must be between conformable matrices.";
        }
        let out = Matrix.zero(this.rows, mtx.cols);
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < mtx.cols; col++) {
                for (let i = 0; i < this.cols; i++) {
                    out[row][col] += this.matrix[row][i] * mtx.matrix[i][col];
                }
            }
        }
        return new Matrix(out);
    }
    // Multiplies another matrix by this matrix.
    leftMul(mtx) {
        return mtx.rightMul(this);
    }
    // Returns a minor of the matrix at a given row or column.
    minor(row, col) {
        return new Matrix(this.matrix.filter((_, row_) => row !== row_).map(row_ => row_.filter((_, col_) => col !== col_)))
    }
    // Returns a cofactor of the matrix at a given row or column.
    cofactor(row, col) {
        return this.minor(row, col).determinant * (-1) ** (row + col);
    }
    // Computes the determinant of the matrix using Laplace expansion.
    get determinant() {
        if (this.rows !== this.cols) {
            throw "Determinant must be of a square matrix.";
        }
        if (this.rows === 0) {
            return 1;
        }
        let out = 0;
        for (let i = 0; i < this.rows; i++) {
            out += this.matrix[0][i] * this.cofactor(0, i);
        }
        return out;
    }
    // Inverts the matrix.
    get inverse() {
        if (this.rows !== this.cols) {
            throw "Inverse matrices only exist for square matrices.";
        }
        let det = this.determinant;
        if (det === 0) {
            throw "Inverse matrices only exist for non-singular matrices.";
        }
        let out = Array.from({length: this.rows}, () => Array(this.cols).fill(0));
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                out[row][col] = this.cofactor(col, row) / det;
            }
        }
        return new Matrix(out);
    }
}

const AoC2026_06 = {
    processInput: function(input = document.body.innerText) {
        // Split each line by either - or ,
        return input.split("\n").filter(x => x !== "").map(x => x.split(/[-|,]/));
    },
    // Turns the one-way connection list into a map of connections by light, in Dijkstrable format
    getConnections: function(input = this.processInput()) {
        let out = {};
        for (let line of input) {
            let l1 = line[0];
            for (let l2 of line.slice(1)) {
                if (out[l1] === undefined) {
                    out[l1] = {};
                }
                out[l1][l2] = 1;
                if (out[l2] === undefined) {
                    out[l2] = {};
                }
                out[l2][l1] = 1;
            }
        }
        return out;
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
    part1: function(input = this.getConnections()) {
        // The centre of the square is the unique point that is a distance of
        // `squareWidth - 1` from each of the four vertices. So just find this
        // point using dijkstra.
        let squareWidth = Math.sqrt(Object.keys(input).length);
        let vertices = Object.keys(input).filter(vertex => Object.keys(input[vertex]).length === 2);
        let dijkstras = vertices.map(vertex => this.dijkstra(input, vertex));
        return Object.keys(input).filter(vertex => dijkstras.every(x => x[vertex] === squareWidth - 1));
    },
    part2: function(input = this.getConnections()) {
        // Suppose the four vertices of the square are A, B, C, D, such that AD
        // and BC are diagonals and we have A(0, 0), B(40, 0), C(0, 40) and D(40, 40).

        let vertices = Object.keys(input).filter(vertex => Object.keys(input[vertex]).length === 2);
        let vtxA = vertices[0];
        let dijkstraA = this.dijkstra(input, vtxA);
        let vtxDPos = vertices.map(x => dijkstraA[x] === 80).indexOf(true);
        vertices.splice(vtxDPos, 1)[0];
        let vtxB = vertices[1];
        let dijkstraB = this.dijkstra(input, vtxB);
        let vtxC = vertices[2];
        let dijkstraC = this.dijkstra(input, vtxC);
        
        // Then for any point P(x, y), we have:
        //     x = (d(A, P) + d(C, P) - 40) / 2
        //     y = (d(A, P) + d(B, P) - 40) / 2.

        let squareWidth = Math.sqrt(Object.keys(input).length);
        let p1x = (dijkstraA[1] + dijkstraC[1] - (squareWidth - 1)) / 2;
        let p2x = (dijkstraA[2] + dijkstraC[2] - (squareWidth - 1)) / 2;
        let p3x = (dijkstraA[3] + dijkstraC[3] - (squareWidth - 1)) / 2;
        let p2026x = (dijkstraA[2026] + dijkstraC[2026] - (squareWidth - 1)) / 2;
        let p1y = (dijkstraA[1] + dijkstraB[1] - (squareWidth - 1)) / 2;
        let p2y = (dijkstraA[2] + dijkstraB[2] - (squareWidth - 1)) / 2;
        let p3y = (dijkstraA[3] + dijkstraB[3] - (squareWidth - 1)) / 2;
        let p2026y = (dijkstraA[2026] + dijkstraB[2026] - (squareWidth - 1)) / 2;
        
        // These points are then transformed by
        // | x' | = | a b | | x | + | e |
        // | y' |   | c d | | y |   | f |
        // such that:
        // M P1 = | 47 30 |T
        // M P2 = | 29 59 |T
        // M P3 = | 56 35 |T.
        // So we have:
        // a P1x + b P1y + e = 47
        // c P1x + d P1y + f = 30
        // a P2x + b P2y + e = 29
        // c P2x + d P2y + f = 59
        // a P3x + b P3y + e = 56
        // c P3x + d P3y + f = 35
        // which translates into the matrix equations
        // | P1x P1y 1 | | a |   | 47 |
        // | P2x P2y 1 | | b | = | 29 |
        // | P3x P3y 1 | | e |   | 56 |
        // and 
        // | P1x P1y 1 | | c |   | 30 |
        // | P2x P2y 1 | | d | = | 59 |
        // | P3x P3y 1 | | f |   | 35 |.
        // Continuing from here is trivial.
        let mtx = new Matrix([[p1x, p1y, 1], [p2x, p2y, 1], [p3x, p3y, 1]]).inverse;
        let vct1 = mtx.rightMul(new Matrix([[47], [29], [56]]));
        let vct2 = mtx.rightMul(new Matrix([[30], [59], [35]]));
        let a = vct1.matrix[0][0];
        let b = vct1.matrix[1][0];
        let c = vct2.matrix[0][0];
        let d = vct2.matrix[1][0];
        let e = vct1.matrix[2][0];
        let f = vct2.matrix[2][0];
        return Math.round(a * p2026x + b * p2026y + e) + "," + Math.round(c * p2026x + d * p2026y + f);
    }
}