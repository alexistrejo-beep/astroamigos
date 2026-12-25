// Figuras de constelaciones simplificadas: cada línea une dos ids de BRIGHT_STARS.
export const CONSTELLATIONS = [
  { id: "crux", name: "Cruz del Sur", lines: [["acrux", "gacrux"], ["mimosa", "delta-cru"]] },
  { id: "centaurus", name: "Centauro", lines: [["rigil-kent", "hadar"], ["hadar", "eps-cen"], ["eps-cen", "muhlifain"], ["eps-cen", "zeta-cen"], ["zeta-cen", "eta-cen"], ["zeta-cen", "menkent"]] },
  { id: "orion", name: "Orión", lines: [["betelgeuse", "meissa"], ["meissa", "bellatrix"], ["betelgeuse", "bellatrix"], ["betelgeuse", "alnitak"], ["bellatrix", "mintaka"], ["mintaka", "alnilam"], ["alnilam", "alnitak"], ["alnitak", "saiph"], ["mintaka", "rigel"]] },
  { id: "scorpius", name: "Escorpio", lines: [["acrab", "dschubba"], ["dschubba", "pi-sco"], ["dschubba", "sigma-sco"], ["sigma-sco", "antares"], ["antares", "tau-sco"], ["tau-sco", "larawag"], ["larawag", "mu1-sco"], ["mu1-sco", "zeta2-sco"], ["zeta2-sco", "eta-sco"], ["eta-sco", "sargas"], ["sargas", "iota1-sco"], ["iota1-sco", "kappa-sco"], ["kappa-sco", "shaula"], ["shaula", "lesath"]] },
  { id: "sagittarius", name: "Sagitario (Tetera)", lines: [["alnasl", "kaus-media"], ["kaus-media", "kaus-borealis"], ["kaus-borealis", "phi-sgr"], ["phi-sgr", "nunki"], ["nunki", "tau-sgr"], ["tau-sgr", "ascella"], ["ascella", "phi-sgr"], ["ascella", "kaus-australis"], ["kaus-australis", "alnasl"], ["kaus-australis", "kaus-media"], ["kaus-media", "phi-sgr"]] },
  { id: "canis-major", name: "Can Mayor", lines: [["mirzam", "sirius"], ["sirius", "wezen"], ["wezen", "adhara"], ["wezen", "aludra"]] },
  { id: "carina", name: "Quilla", lines: [["canopus", "avior"], ["avior", "aspidiske"], ["aspidiske", "miaplacidus"]] },
  { id: "tra", name: "Triángulo Austral", lines: [["atria", "beta-tra"], ["beta-tra", "gamma-tra"], ["gamma-tra", "atria"]] },
  { id: "leo", name: "Leo", lines: [["regulus", "eta-leo"], ["eta-leo", "algieba"], ["algieba", "adhafera"], ["adhafera", "rasalas"], ["rasalas", "eps-leo"], ["algieba", "zosma"], ["zosma", "denebola"], ["denebola", "chertan"], ["chertan", "regulus"], ["zosma", "chertan"]] },
  { id: "gemini", name: "Géminis", lines: [["castor", "pollux"], ["pollux", "alhena"]] },
  { id: "ursa-major", name: "Osa Mayor (Carro)", lines: [["dubhe", "merak"], ["merak", "phecda"], ["phecda", "megrez"], ["megrez", "dubhe"], ["megrez", "alioth"], ["alioth", "mizar"], ["mizar", "alkaid"]] },
  { id: "cassiopeia", name: "Casiopea", lines: [["caph", "schedar"], ["schedar", "gamma-cas"], ["gamma-cas", "ruchbah"], ["ruchbah", "segin"]] },
  { id: "cygnus", name: "Cisne", lines: [["deneb", "sadr"], ["sadr", "albireo"], ["gienah-cyg", "sadr"], ["sadr", "delta-cyg"]] },
  { id: "pegasus", name: "Cuadrado de Pegaso", lines: [["markab", "scheat"], ["scheat", "alpheratz"], ["alpheratz", "algenib"], ["algenib", "markab"]] },
  { id: "aquila", name: "Águila", lines: [["tarazed", "altair"], ["altair", "alshain"]] },
  { id: "taurus", name: "Tauro", lines: [["aldebaran", "elnath"]] },
];
