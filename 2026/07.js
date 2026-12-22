"use strict";

const AoC2026_07 = {
    // Each line of the input gets turned into a possible computation
    // of it, each computation being represented by: a set of points that need to be
    // known before this point can be computed, and a function that takes in a
    // list of all points known so far (if the dependencies are already known)
    // and returns this point.
    processInputDefinitions: function(input = document.body.innerText) {
        let out = {};
        for (let line of input.split("\n").filter(x => x !== "")) {
            if (/.* is at .*/.test(line)) {
                let line_ = line.split(/ is at |,/);
                out[line_[0]] = {
                    dependencies: [],
                    value: function(cache) {
                        return [Number(line_[1]), Number(line_[2])];
                    }
                }
            } else if (/.* is .* from .*/.test(line)) {
                let line_ = line.split(/ is | from |,/);
                out[line_[0]] = {
                    dependencies: [line_[3]],
                    value: function(cache) {
                        return [cache[line_[3]][0] + Number(line_[1]), cache[line_[3]][1] + Number(line_[2])];
                    }
                }
            } else if (/.* is between .* and .*/.test(line)) {
                let line_ = line.split(/ is between | and /);
                out[line_[0]] = {
                    dependencies: [line_[1], line_[2]],
                    value: function(cache) {
                        return [(cache[line_[1]][0] + cache[line_[2]][0]) / 2, (cache[line_[1]][1] + cache[line_[2]][1]) / 2];
                    }
                }
            }
        }
        return out;
    },
    // Takes in the input, a target and a cache of already known points.
    // Returns a cache including the new point.
    simpleEvaluate: function(input = this.processInputDefinitions(), target = "SHOVEL", cache = {}) {
        let dependenciesToFind = input[target].dependencies.filter(x => cache[x] === undefined);
        // Find each dependency.
        for (let dep of dependenciesToFind) {
            cache = this.simpleEvaluate(input, dep, cache);
        }
        cache[target] = input[target].value(cache);
        return cache;
    },
    // For part 1, we can just transitively find all the dependencies and be done.
    part1: function(input = this.processInputDefinitions()) {
        return this.simpleEvaluate(input, "SHOVEL").SHOVEL.join(",");
    },
    // Each line of the input gets turned into an array representing an equation.
    // For example:
    // "P is at 13,37" becomes [["P", 1], [13, 37]] (P = <13, 37>)
    // "P is +13,+37 from Q" becomes [["P", 1], ["Q", -1], [13, 37]] (P - Q = <13, 37>)
    // "P is between Q and R" becomes [["P", 2], ["Q", -1], ["R", -1], [0, 0]] (2P - Q - R = <0, 0>)
    // We return a map of locations to equations featuring that location.
    processInputEquations: function(input = document.body.innerText) {
        let out = [];
        for (let line of input.split("\n").filter(x => x !== "")) {
            if (/.* is at .*/.test(line)) {
                let line_ = line.split(/ is at |,/);
                var equation = [[line_[0], 1], [Number(line_[1]), Number(line_[2])]];
            } else if (/.* is .* from .*/.test(line)) {
                let line_ = line.split(/ is | from |,/);
                var equation = [[line_[0], 1], [line_[3], -1], [Number(line_[1]), Number(line_[2])]];
            } else if (/.* is between .* and .*/.test(line)) {
                let line_ = line.split(/ is between | and /);
                var equation = [[line_[0], 2], [line_[1], -1], [line_[2], -1], [0, 0]];
            }
            out.push(equation);
            continue; // This code is not relevant
            let variables = equation.slice(0, equation.length - 1).map(x => x[0]);
            for (let variable of variables) {
                if (out[variable] === undefined) {
                    out[variable] = [];
                }
                out[variable].push(equation);
            }
        }
        return out;
    },
    // We will repeatedly iterate over the list of equations and store known
    // locations in `cache`. For each equation:
    // 1. for each variable in the equation that is present in `cache`, eliminate
    //    this variable from the equations.
    // 2. if there are no variables left, this equation can give no further
    //    information, so get rid of it.
    // 3. if there is exactly one variable left, we can determine it and then
    //    get rid of the equation.
    // 4. otherwise, consider all equations that have at least one variable in
    //    common with this equation, and form a new equation without this variable
    //    (or multiple equations if there are multiple shared variables).
    //    Apply steps 1-3 to each resulting equation.
    eliminateKnownVariables: function(equation, cache) {
        for (let termNum = equation.length - 2; termNum >= 0; termNum--) {
            let varName = equation[termNum][0];
            if (cache[varName] !== undefined) {
                equation[equation.length - 1][0] -= equation[termNum][1] * cache[varName][0];
                equation[equation.length - 1][1] -= equation[termNum][1] * cache[varName][1];
                equation.splice(termNum, 1);
            }
        }
        return equation;
    },
    multiplyEquation: function(equation, scalar) {
        // Multiply everything except variable names, which happens to be equivalent
        // to multiplying everything that isn't a number.
        return equation.map(x => x.map(y => (typeof y) === "number" ? (y * scalar) : y));
    },
    eliminateCommonVariable: function(eq1, eq2, varToEliminate) {
        let coeff1 = eq1.filter(x => x[0] === varToEliminate)[0][1];
        let coeff2 = eq2.filter(x => x[0] === varToEliminate)[0][1];
        // Multiply equation 2 by `-coeff1` and equation 1 by `coeff2`:
        let eq3 = this.multiplyEquation(eq1, coeff2);
        let eq4 = this.multiplyEquation(eq2, -coeff1);
        // Subtract equation 4 from equation 3:
        let outCoeffs = {};
        for (let variable of [...eq3.slice(0, eq3.length - 1), ...eq4.slice(0, eq4.length - 1)]) {
            outCoeffs[variable[0]] = (outCoeffs[variable[0]] ?? 0) + variable[1];
        }
        outCoeffs = Object.entries(outCoeffs).filter(x => x[1] !=- 0);
        let outValues = [0, 1].map(i => eq3[eq3.length - 1][i] + eq4[eq4.length - 1][i]);
        return [...outCoeffs, outValues];
    },
    variableHash: function(equation) {
        return equation.slice(0, equation.length - 1).map(x => x[0]).sort().join(",");
    },
    part2: function(input = this.processInputEquations(), target = "X") {
        let cache = {};
        while (cache[target] === undefined && input.length < 100000) {
            let totalKnown = Object.keys(cache).length;
            console.log([totalKnown, input.length]);
            let newEquationsFound = [];
            let variableCombosFound = {};
            loop: for (let eqNum = input.length - 1; eqNum >= 0; eqNum--) {
                input[eqNum] = this.eliminateKnownVariables(input[eqNum], cache);
                let equation = input[eqNum];
                variableCombosFound[this.variableHash(equation)] = true;
                if (equation.length === 1) {
                    input.splice(eqNum, 1);
                } else if (equation.length === 2) {
                    cache[equation[0][0]] = equation[1].map(x => x / equation[0][1]);
                    input.splice(eqNum, 1);
                } else {
                    for (let eqNum2 = input.length - 1; eqNum2 >= 0; eqNum2--) {
                        let equation2 = input[eqNum2];
                        let eq1Vars = equation.slice(0, equation.length - 1).map(x => x[0]);
                        let eq2Vars = equation2.slice(0, equation.length - 1).map(x => x[0]);
                        let commonVars = eq1Vars.filter(x => eq2Vars.includes(x));
                        for (let varToEliminate of commonVars) {
                            let equation3 = this.eliminateCommonVariable(equation, equation2, varToEliminate);
                            if (variableCombosFound[this.variableHash(equation3)] === undefined) {
                                variableCombosFound[this.variableHash(equation3)] = true;
                                newEquationsFound.push(equation3);
                            }
                        }
                    }
                }
            }
            console.log(newEquationsFound.length);
            input.push(...newEquationsFound);
            if (Object.keys(cache).length === totalKnown - 8913) { // Nothing was learned this pass
                console.log(cache);
                throw "Indeterminate";
            }
        }
        return cache[target].join(",");
    }
}