
const assert = require("assert");
const core = require("../src/core.js");

const items = [
  {id:"A", correct:1},
  {id:"B", correct:0},
  {id:"C", correct:2}
];
assert.equal(core.scoreQuiz(items,{A:1,B:0,C:2}),3);
assert.equal(core.scoreQuiz(items,{A:0,B:0,C:2}),2);
assert.equal(core.percent(3,12),25);
assert.equal(core.percent(0,0),0);

let state={precheck:{P1:0,P2:1,P3:2,P4:3},decisions:{},confidence:{},aiTags:{},posttest:{}};
assert.equal(core.canAdvance("precheck",state),true);
state.precheck={P1:0};
assert.equal(core.canAdvance("precheck",state),false);

state.decisions={d1:1}; state.confidence={d1:"High"};
assert.equal(core.canAdvance("decision1",state),true);
state.confidence={};
assert.equal(core.canAdvance("decision1",state),false);

const claim={accepted:["Overconfident","Requires source verification"]};
assert.equal(core.classifyAI(claim,"Overconfident"),true);
assert.equal(core.classifyAI(claim,"Reasonable"),false);

console.log("All ACVC core tests passed.");
