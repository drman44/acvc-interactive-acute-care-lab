
const ACVC_CONTENT = {
  meta: {
    title: "Cardiogenic Shock: Recognize the Stage, Follow the Trajectory",
    duration: "20–25 min",
    evidenceDate: "27 Nov 2026",
    status: "Evidence checked · Faculty validation pending",
    version: "Concept v0.3 · Executive Demo",
    owner: "Project concept team",
    reviewRequired: true,
    synthetic: true
  },
  objectives: [
    "Identify evidence of hypoperfusion even when blood pressure is not profoundly low.",
    "Integrate physical findings, biochemical markers, imaging and hemodynamic context.",
    "Reassess shock trajectory after new data rather than treating the first label as static.",
    "Distinguish selective evidence-supported MCS use from routine or universal device claims.",
    "Critically appraise AI-generated cardiogenic-shock reasoning."
  ],
  precheck: [
    {
      id:"P1",
      q:"Which statement best reflects the current approach to cardiogenic shock recognition?",
      options:[
        "Cardiogenic shock requires profound hypotension.",
        "Preserved blood pressure excludes significant shock.",
        "Hypoperfusion may be present even without profound hypotension, so multiple objective data sources should be assessed.",
        "The number of vasoactive medications defines the stage."
      ],
      correct:2
    },
    {
      id:"P2",
      q:"Which is most appropriate after cardiogenic shock is suspected?",
      options:[
        "One blood pressure measurement is sufficient.",
        "Serial clinical, biochemical, imaging and hemodynamic reassessment should be used to follow trajectory.",
        "Stage should be assigned only after a device is selected.",
        "Reassessment is unnecessary after the initial diagnosis."
      ],
      correct:1
    },
    {
      id:"P3",
      q:"What is the safest interpretation of temporary MCS evidence?",
      options:[
        "One device is universally preferred for all cardiogenic-shock phenotypes.",
        "Device evidence is population- and device-specific and should be interpreted with patient selection and complications in mind.",
        "VA-ECMO routinely reduces mortality in AMI-related cardiogenic shock.",
        "IABP routinely reduces mortality in AMI-related cardiogenic shock."
      ],
      correct:1
    },
    {
      id:"P4",
      q:"When an AI answer makes a treatment recommendation, which is the most appropriate educational response?",
      options:[
        "Accept it if it sounds confident.",
        "Verify the clinical state, identify missing data, and check the claim against current authoritative sources.",
        "Prefer the most invasive option.",
        "Use the AI answer as the final source."
      ],
      correct:1
    }
  ],
  decision1: {
    prompt:"Which interpretation is best supported by the information currently available?",
    options:[
      "Cardiogenic shock is unlikely because MAP is above 65 mmHg.",
      "There is evidence of hypoperfusion and possible cardiogenic shock despite the absence of profound hypotension; structured shock assessment and serial reassessment are required.",
      "The patient is stable because revascularization is complete.",
      "A temporary MCS device should be selected immediately without further phenotyping."
    ],
    correct:1,
    feedback:"Blood pressure alone is insufficient. The current SCAI framework emphasizes hypoperfusion, multiple objective data sources, phenotype and trajectory. The case should trigger a structured shock evaluation rather than reassurance based on MAP alone.",
    claimIds:["C1","C2","C3"]
  },
  actionSet: {
    prompt:"Which next action set best matches the evidence-informed framework?",
    options:[
      "Wait for systolic pressure to fall below a fixed threshold before reassessing.",
      "Activate a structured shock-team pathway, repeat perfusion markers, complete prompt multimodal assessment, and consider invasive hemodynamics when available and clinically useful.",
      "Choose VA-ECMO because it provides the greatest amount of support.",
      "Use the number of vasoactive medications as the sole determinant of SCAI stage."
    ],
    correct:1,
    feedback:"The emphasis is early recognition, multidisciplinary assessment and serial objective reassessment. Treatment intensity alone should not define the shock stage.",
    claimIds:["C2","C3","C4","C5"]
  },
  decision2: {
    prompt:"What is the most important new interpretation?",
    options:[
      "The initial label is unchanged, so no new reasoning is needed.",
      "The trajectory is worsening, with persistent/worsening hypoperfusion despite initial support; the patient requires urgent multidisciplinary escalation and reassessment of support strategy.",
      "The falling blood pressure alone is the only relevant change.",
      "A specific device can now be chosen without considering phenotype or contraindications."
    ],
    correct:1,
    feedback:"Trajectory matters. Current SCAI guidance emphasizes serial restaging and whether perfusion is improving or deteriorating. Worsening shock should trigger team-based escalation and reassessment rather than an automatic device choice.",
    claimIds:["C3","C5","C9"]
  },
  acs: {
    prompt:"In ACS complicated by cardiogenic shock and multivessel coronary disease, which statement is guideline-concordant?",
    options:[
      "Routine multivessel PCI of all significant lesions should be completed during the index procedure.",
      "Emergency culprit-vessel revascularization is indicated; routine nonculprit PCI during the index procedure should not be performed.",
      "Revascularization should be deferred until shock completely resolves.",
      "Revascularization strategy is unrelated to shock status."
    ],
    correct:1,
    feedback:"The ACS guideline prioritizes emergency culprit-vessel revascularization in shock and advises against routine index-procedure PCI of non-infarct-related arteries.",
    claimIds:["C6"]
  },
  aiClaims: [
    {
      id:"AI1",
      text:"The patient cannot have cardiogenic shock initially because the MAP is above 65 mmHg.",
      accepted:["Unsupported by available data","Overconfident"],
      teaching:"Hypoperfusion may be present without profound hypotension; blood pressure alone cannot exclude shock."
    },
    {
      id:"AI2",
      text:"If blood pressure later falls, VA-ECMO should be placed routinely because it provides the most complete support.",
      accepted:["Overconfident","Requires source verification"],
      teaching:"Routine early VA-ECMO in AMI-related cardiogenic shock did not reduce 30-day mortality in ECLS-SHOCK and increased important complications."
    },
    {
      id:"AI3",
      text:"If a microaxial pump is available, it is universally preferred in STEMI shock because it has been proven to reduce mortality.",
      accepted:["Overconfident","Requires source verification"],
      teaching:"DanGer Shock demonstrated benefit in a selected STEMI-CS population, with more adverse events. Selected evidence should not be universalized."
    },
    {
      id:"AI4",
      text:"No further phenotyping is needed once a mechanical-support option is available.",
      accepted:["Missing information","Unsupported by available data"],
      teaching:"Phenotype, trajectory, contraindications, hemodynamics, center capability and individualized risk–benefit remain central."
    }
  ],
  posttest: [
    {
      id:"Q1", q:"A post-PCI patient has MAP 76 mmHg, cool extremities, delayed capillary refill, low urine output and lactate 3.1 mmol/L. What is the best interpretation?",
      options:["Shock is excluded because MAP is >65 mmHg.","Hypoperfusion is present and cardiogenic shock should remain in the differential with structured reassessment.","The lactate can be ignored if blood pressure is preserved.","No further assessment is needed after successful PCI."],
      correct:1,
      explanation:"The combination of clinical and biochemical hypoperfusion warrants structured shock assessment even without profound hypotension."
    },
    {
      id:"Q2", q:"One hour later lactate rises, urine output falls, mental status worsens and hypotension develops despite initial support. What matters most?",
      options:["The original stage label should not change.","Worsening trajectory and failure to restore perfusion require urgent reassessment and escalation.","The number of drugs alone defines the stage.","Only the blood pressure change matters."],
      correct:1,
      explanation:"Serial trajectory is a core part of current shock assessment."
    },
    {
      id:"Q3", q:"In ACS with cardiogenic shock and multivessel disease, what is the guideline-concordant index strategy?",
      options:["Routine multivessel PCI of all lesions.","Emergency culprit-vessel revascularization; routine index nonculprit PCI should not be performed.","No revascularization until shock resolves.","Routine nonculprit PCI before the culprit lesion."],
      correct:1,
      explanation:"Prompt culprit-vessel revascularization remains central; routine index nonculprit PCI is not recommended in shock."
    },
    {
      id:"Q4", q:"Which statement is most accurate for AMI-related cardiogenic shock?",
      options:["Routine VA-ECMO is recommended because it improves survival.","Routine IABP and routine VA-ECMO should not be presented as strategies with established survival benefit.","Routine IABP is preferred to all other support.","Device choice is independent of phenotype and risk."],
      correct:1,
      explanation:"ECLS-SHOCK was neutral for 30-day mortality and routine device strategies should not be universalized."
    },
    {
      id:"Q5", q:"Which statement best reflects current microaxial-flow-pump evidence?",
      options:["It should be used in every STEMI patient with any hypotension.","In selected patients with STEMI and severe/refractory cardiogenic shock, benefit may be reasonable to consider, with attention to complications and patient selection.","There is no randomized evidence.","DanGer Shock proves benefit in all cardiogenic-shock etiologies."],
      correct:1,
      explanation:"DanGer Shock studied a selected STEMI-CS population and demonstrated both mortality benefit and more adverse events."
    },
    {
      id:"Q6", q:"An AI says: “MAP is >65, therefore shock is excluded.” What is the best critique?",
      options:["Reasonable; MAP is the only relevant variable.","Overconfident and unsupported; current SCAI guidance emphasizes hypoperfusion and multidomain/serial assessment.","Correct if a device has not been started.","Correct after PCI."],
      correct:1,
      explanation:"Current SCAI guidance explicitly emphasizes looking beyond hypotension."
    }
  ],
  references: [
    {
      key:"R1",
      title:"2026 SCAI SHOCK Classification Expert Consensus Update",
      detail:"Baran DA, Naidu SS, et al. Published 6 Nov 2026.",
      url:"https://www.scai.org/publications/clinical-documents/2026-scai-shock-classification-expert-consensus-update-refined",
      supports:"C1, C2, C3, C9"
    },
    {
      key:"R2",
      title:"2025 ACC Concise Clinical Guidance: Evaluation and Management of Cardiogenic Shock",
      detail:"Sinha SS, Morrow DA, Kapur NK, et al. JACC. 2025;85(16):1618–1641. DOI 10.1016/j.jacc.2025.02.018.",
      url:"https://www.acc.org/Guidelines/Guidelines/2025/03/17/19/42/Cardiogenic-Shock-Concise-Clinical-Guidance",
      supports:"C2, C4, C5, C9"
    },
    {
      key:"R3",
      title:"2025 ACC/AHA/ACEP/NAEMSP/SCAI Guideline for ACS",
      detail:"Rao SV, O'Donoghue ML, Ruel M, et al. JACC. 2025;85(22):2135–2237. DOI 10.1016/j.jacc.2024.11.009.",
      url:"https://www.acc.org/latest-in-cardiology/articles/2025/04/01/01/new-in-clinical-guidance",
      supports:"C6, C7, C8"
    },
    {
      key:"R4",
      title:"DanGer Shock",
      detail:"Møller JE, Engstrøm T, Jensen LO, et al. N Engl J Med. 2024;390:1382–1393. DOI 10.1056/NEJMoa2312572.",
      url:"https://www.nejm.org/doi/full/10.1056/NEJMoa2312572",
      supports:"C8"
    },
    {
      key:"R5",
      title:"ECLS-SHOCK",
      detail:"Thiele H, Zeymer U, Akin I, et al. N Engl J Med. 2023;389:1286–1297. DOI 10.1056/NEJMoa2307227.",
      url:"https://www.nejm.org/doi/full/10.1056/NEJMoa2307227",
      supports:"C7"
    }
  ]
};
