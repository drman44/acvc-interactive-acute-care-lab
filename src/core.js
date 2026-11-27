
(function(root){
  function scoreQuiz(items, answers){
    return items.reduce((score, item) => score + (Number(answers[item.id]) === item.correct ? 1 : 0), 0);
  }
  function percent(done, total){
    if(!total) return 0;
    return Math.round((done/total)*100);
  }
  function canAdvance(stage, state){
    if(stage === "precheck") return Object.keys(state.precheck || {}).length >= 4;
    if(stage === "decision1") return Boolean(state.decisions && state.decisions.d1 !== undefined && state.confidence && state.confidence.d1);
    if(stage === "actionset") return state.decisions && state.decisions.action !== undefined;
    if(stage === "decision2") return Boolean(state.decisions && state.decisions.d2 !== undefined && state.confidence && state.confidence.d2);
    if(stage === "acs") return state.decisions && state.decisions.acs !== undefined;
    if(stage === "ai") return state.aiTags && Object.keys(state.aiTags).length >= 4;
    if(stage === "posttest") return Object.keys(state.posttest || {}).length >= 6;
    return true;
  }
  function classifyAI(item, selected){
    return item.accepted.includes(selected);
  }
  const api = { scoreQuiz, percent, canAdvance, classifyAI };
  if(typeof module !== "undefined" && module.exports) module.exports = api;
  root.ACVC_CORE = api;
})(typeof window !== "undefined" ? window : globalThis);
