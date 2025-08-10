 /* quiz-data.js
   Generated question dataset:
   - 5 domains (CSE, ECE, MECH, IT, EE)
   - 10 subdomains per domain
   - 25 questions per subdomain
   Total questions = 5 * 10 * 25 = 1250

   Each question object: { question: string, options: [4 strings], answer: 0..3 }
   Deterministic generator (seeded) so output is repeatable.
*/

(function () {
  // Simple seeded RNG for deterministic generation
  function mulberry32(a) {
    return function() {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  const rand = mulberry32(0xC0FFEE); // fixed seed for reproducibility
  function rndInt(max) { return Math.floor(rand() * max); }
  function pick(arr) { return arr[rndInt(arr.length)]; }
  function shuffleArr(arr) {
    // deterministic shuffle using rand
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // Domain -> subdomains map (5 domains x 10 subdomains)
  const DOMAIN_MAP = {
    "CSE": [
      "Web Development", "Cyber Security", "Cloud Computing", "Algorithms", "Data Structures",
      "Databases", "Operating Systems", "Machine Learning", "Programming Languages", "Software Engineering"
    ],
    "ECE": [
      "Signals & Systems", "Analog Electronics", "Digital Electronics", "Communication Systems",
      "Microprocessors", "VLSI", "Control Systems", "Electromagnetics", "DSP", "Embedded Systems"
    ],
    "MECH": [
      "Thermodynamics", "Fluid Mechanics", "Strength of Materials", "Machine Design",
      "Manufacturing", "Heat Transfer", "Dynamics", "Kinematics", "CAD/CAM", "Mechatronics"
    ],
    "IT": [
      "Networking", "DevOps", "Web Services", "Mobile Development", "Security",
      "Database Systems", "UI/UX", "Big Data", "Cloud Services", "Scripting"
    ],
    "EE": [
      "Power Systems", "Control Systems", "Electric Machines", "Power Electronics",
      "Renewable Energy", "Signals", "Measurements", "Instrumentation", "Switchgear", "High Voltage"
    ]
  };

  // Helper templates per subdomain to produce plausible Q/A/distractors
  function templates(domainKey, subdomain) {
    // Lowercase helper
    const sd = subdomain;
    const t = [];

    // Generic fallback templates
    t.push((i) => ({
      question: `${sd}: Which statement is true? (Q${i})`,
      correct: `${sd} principle ${i}`,
      distractors: [`${sd} detail ${i+1}`, `${sd} detail ${i+2}`, `${sd} detail ${i+3}`]
    }));

    // Domain-specific templates for natural variety
    if (domainKey === "CSE") {
      if (sd === "Web Development") {
        t.unshift((i) => ({
          question: `In HTML, which tag should be used for the page title shown in the browser tab? (Q${i})`,
          correct: "<title>",
          distractors: ["<head>", "<header>", "<meta>"]
        }));
        t.push((i) => ({
          question: `Which CSS property sets the text color? (Q${i})`,
          correct: "color",
          distractors: ["font-color", "text-color", "foreground"]
        }));
        t.push((i) => ({
          question: `Which JavaScript method parses a JSON string into an object? (Q${i})`,
          correct: "JSON.parse()",
          distractors: ["JSON.stringify()", "JSON.toObject()", "parseJSON()"]
        }));
      }
      if (sd === "Cyber Security") {
        t.unshift((i) => ({
          question: `What does XSS stand for? (Q${i})`,
          correct: "Cross-Site Scripting",
          distractors: ["XML Server Script", "Cross Server Security", "Cross Site System"]
        }));
        t.push((i) => ({
          question: `Which header mitigates clickjacking? (Q${i})`,
          correct: "X-Frame-Options",
          distractors: ["Content-Type", "Cache-Control", "X-Powered-By"]
        }));
      }
      if (sd === "Cloud Computing") {
        t.unshift((i) => ({
          question: `Which cloud model offers virtualized infrastructure? (Q${i})`,
          correct: "IaaS",
          distractors: ["PaaS", "SaaS", "DaaS"]
        }));
        t.push((i) => ({
          question: `Which provider offers S3 object storage? (Q${i})`,
          correct: "AWS",
          distractors: ["Azure", "GCP", "DigitalOcean"]
        }));
      }
      if (sd === "Algorithms") {
        t.unshift((i) => ({
          question: `Which sorting algorithm guarantees O(n log n) worst-case time? (Q${i})`,
          correct: "Merge sort",
          distractors: ["Quick sort (avg)", "Bubble sort", "Insertion sort"]
        }));
        t.push((i) => ({
          question: `Which structure does Dijkstra use for efficiency? (Q${i})`,
          correct: "Priority queue",
          distractors: ["Stack", "Queue", "Linked list"]
        }));
      }
      if (sd === "Data Structures") {
        t.unshift((i) => ({
          question: `Which data structure follows FIFO? (Q${i})`,
          correct: "Queue",
          distractors: ["Stack", "Tree", "Graph"]
        }));
        t.push((i) => ({
          question: `Which structure is ideal for LIFO behavior? (Q${i})`,
          correct: "Stack",
          distractors: ["Queue", "Heap", "Graph"]
        }));
      }
      if (sd === "Databases") {
        t.unshift((i) => ({
          question: `Which SQL statement retrieves rows from a table? (Q${i})`,
          correct: "SELECT",
          distractors: ["INSERT", "UPDATE", "DELETE"]
        }));
        t.push((i) => ({
          question: `Which normal form eliminates repeating groups? (Q${i})`,
          correct: "1NF",
          distractors: ["2NF", "3NF", "BCNF"]
        }));
      }
      if (sd === "Operating Systems") {
        t.unshift((i) => ({
          question: `Which scheduling algorithm is non-preemptive? (Q${i})`,
          correct: "FCFS",
          distractors: ["Round Robin", "Preemptive SJF", "Priority preemptive"]
        }));
        t.push((i) => ({
          question: `Which feature gives process memory isolation? (Q${i})`,
          correct: "Virtual memory",
          distractors: ["CSS", "SQL", "HTML"]
        }));
      }
      if (sd === "Machine Learning") {
        t.unshift((i) => ({
          question: `Which algorithm is supervised learning? (Q${i})`,
          correct: "Linear Regression",
          distractors: ["K-means", "DBSCAN", "Apriori"]
        }));
        t.push((i) => ({
          question: `Which metric is common for classification tasks? (Q${i})`,
          correct: "Accuracy",
          distractors: ["RMSE", "PSNR", "MSE"]
        }));
      }
      if (sd === "Programming Languages") {
        t.unshift((i) => ({
          question: `Which JS keyword declares a block-scoped variable? (Q${i})`,
          correct: "let",
          distractors: ["var", "const (also)", "def"]
        }));
        t.push((i) => ({
          question: `Which language is commonly used for systems programming? (Q${i})`,
          correct: "C++",
          distractors: ["Python", "HTML", "SQL"]
        }));
      }
      if (sd === "Software Engineering") {
        t.unshift((i) => ({
          question: `What does CI stand for in DevOps? (Q${i})`,
          correct: "Continuous Integration",
          distractors: ["Code Integration", "Constant Integration", "Continuous Improvement"]
        }));
        t.push((i) => ({
          question: `Which model is iterative and risk-driven? (Q${i})`,
          correct: "Spiral model",
          distractors: ["Waterfall", "V-model", "Big Bang"]
        }));
      }
    }

    if (domainKey === "ECE") {
      if (sd === "Signals & Systems") {
        t.unshift((i) => ({
          question: `Nyquist theorem is about what? (Q${i})`,
          correct: "Sampling frequency",
          distractors: ["Amplitude", "Phase", "Gain"]
        }));
      }
      if (sd === "Analog Electronics") {
        t.unshift((i) => ({
          question: `Which component stores charge? (Q${i})`,
          correct: "Capacitor",
          distractors: ["Resistor", "Inductor", "Diode"]
        }));
      }
      if (sd === "Digital Electronics") {
        t.unshift((i) => ({
          question: `Which logic gate outputs 1 only if all inputs are 1? (Q${i})`,
          correct: "AND gate",
          distractors: ["OR gate", "XOR gate", "NAND gate"]
        }));
      }
      if (sd === "Communication Systems") {
        t.unshift((i) => ({
          question: `Which modulation varies amplitude? (Q${i})`,
          correct: "AM",
          distractors: ["FM", "PM", "QAM"]
        }));
      }
      if (sd === "Microprocessors") {
        t.unshift((i) => ({
          question: `Which register typically holds the next instruction address? (Q${i})`,
          correct: "Program Counter",
          distractors: ["Stack Pointer", "Heap Pointer", "Data Register"]
        }));
      }
      if (sd === "VLSI") {
        t.unshift((i) => ({
          question: `Which transistor dominates modern VLSI switching? (Q${i})`,
          correct: "MOSFET",
          distractors: ["BJT", "JFET", "IGBT"]
        }));
      }
      if (sd === "Control Systems") {
        t.unshift((i) => ({
          question: `Which controller uses P, I, D terms? (Q${i})`,
          correct: "PID controller",
          distractors: ["PI controller", "PD controller", "On-off controller"]
        }));
      }
      if (sd === "Electromagnetics") {
        t.unshift((i) => ({
          question: `Maxwell's equations govern which fields? (Q${i})`,
          correct: "Electromagnetic fields",
          distractors: ["Thermal fields", "Quantum states", "Stress fields"]
        }));
      }
      if (sd === "DSP") {
        t.unshift((i) => ({
          question: `Which window reduces spectral leakage? (Q${i})`,
          correct: "Hamming window",
          distractors: ["Rectangular window", "Blackman window", "No window"]
        }));
      }
      if (sd === "Embedded Systems") {
        t.unshift((i) => ({
          question: `What does RTOS emphasize? (Q${i})`,
          correct: "Determinism",
          distractors: ["Appearance", "Color", "Throughput only"]
        }));
      }
    }

    if (domainKey === "MECH") {
      if (sd === "Thermodynamics") {
        t.unshift((i) => ({
          question: `Which law states energy conservation? (Q${i})`,
          correct: "First Law",
          distractors: ["Second Law", "Third Law", "Zeroth Law"]
        }));
      }
      if (sd === "Fluid Mechanics") {
        t.unshift((i) => ({
          question: `Bernoulli's principle relates which two quantities? (Q${i})`,
          correct: "Pressure and velocity",
          distractors: ["Temperature and pressure", "Mass and energy", "Force and area"]
        }));
      }
      if (sd === "Strength of Materials") {
        t.unshift((i) => ({
          question: `Stress is defined as force per unit what? (Q${i})`,
          correct: "Area",
          distractors: ["Volume", "Length", "Mass"]
        }));
      }
      if (sd === "Machine Design") {
        t.unshift((i) => ({
          question: `Which fit allows clearance between shaft and hole? (Q${i})`,
          correct: "Clearance fit",
          distractors: ["Interference fit", "Transition fit", "Shrink fit"]
        }));
      }
      if (sd === "Manufacturing") {
        t.unshift((i) => ({
          question: `Which process removes material by cutting? (Q${i})`,
          correct: "Machining",
          distractors: ["Casting", "Forging", "Welding"]
        }));
      }
      if (sd === "Heat Transfer") {
        t.unshift((i) => ({
          question: `Which mode transfers heat via fluid motion? (Q${i})`,
          correct: "Convection",
          distractors: ["Conduction", "Radiation", "Insulation"]
        }));
      }
      if (sd === "Dynamics") {
        t.unshift((i) => ({
          question: `Newton's second law relates force to what? (Q${i})`,
          correct: "Mass × acceleration",
          distractors: ["Mass + acceleration", "Velocity × time", "Pressure × area"]
        }));
      }
      if (sd === "Kinematics") {
        t.unshift((i) => ({
          question: `Kinematics focuses on motion without considering what? (Q${i})`,
          correct: "Forces",
          distractors: ["Displacement", "Velocity", "Acceleration"]
        }));
      }
      if (sd === "CAD/CAM") {
        t.unshift((i) => ({
          question: `Which file format is commonly used for 3D printing models? (Q${i})`,
          correct: "STL",
          distractors: ["DOCX", "JPEG", "MP4"]
        }));
      }
      if (sd === "Mechatronics") {
        t.unshift((i) => ({
          question: `Which discipline integrates mechanics and electronics? (Q${i})`,
          correct: "Mechatronics",
          distractors: ["Thermodynamics", "Civil", "Chemical"]
        }));
      }
    }

    if (domainKey === "IT") {
      if (sd === "Networking") {
        t.unshift((i) => ({
          question: `Which protocol dynamically assigns IP addresses? (Q${i})`,
          correct: "DHCP",
          distractors: ["DNS", "FTP", "SMTP"]
        }));
      }
      if (sd === "DevOps") {
        t.unshift((i) => ({
          question: `What does CI stand for in CI/CD? (Q${i})`,
          correct: "Continuous Integration",
          distractors: ["Code Integration", "Continuous Improvement", "Constant Integration"]
        }));
      }
      if (sd === "Web Services") {
        t.unshift((i) => ({
          question: `Which data format is commonly used in REST APIs? (Q${i})`,
          correct: "JSON",
          distractors: ["XML", "YAML", "CSV"]
        }));
      }
      if (sd === "Mobile Development") {
        t.unshift((i) => ({
          question: `Which framework is by Google for cross-platform mobile apps? (Q${i})`,
          correct: "Flutter",
          distractors: ["React Native", "Xamarin", "Ionic"]
        }));
      }
      if (sd === "Security") {
        t.unshift((i) => ({
          question: `Which standard is used for delegated authorization? (Q${i})`,
          correct: "OAuth",
          distractors: ["SAML", "LDAP", "FTP"]
        }));
      }
      if (sd === "Database Systems") {
        t.unshift((i) => ({
          question: `Which database is document-oriented? (Q${i})`,
          correct: "MongoDB",
          distractors: ["MySQL", "PostgreSQL", "SQLite"]
        }));
      }
      if (sd === "UI/UX") {
        t.unshift((i) => ({
          question: `What does 'affordance' mean in UI design? (Q${i})`,
          correct: "How UI suggests usage",
          distractors: ["Color scheme", "Database layout", "Server response"]
        }));
      }
      if (sd === "Big Data") {
        t.unshift((i) => ({
          question: `Which project is associated with distributed storage and batch processing? (Q${i})`,
          correct: "Hadoop",
          distractors: ["jQuery", "Bootstrap", "React"]
        }));
      }
      if (sd === "Cloud Services") {
        t.unshift((i) => ({
          question: `Which model delivers software over the internet? (Q${i})`,
          correct: "SaaS",
          distractors: ["IaaS", "PaaS", "DaaS"]
        }));
      }
      if (sd === "Scripting") {
        t.unshift((i) => ({
          question: `Which language is widely used for scripting and automation? (Q${i})`,
          correct: "Python",
          distractors: ["HTML", "CSS", "SQL"]
        }));
      }
    }

    if (domainKey === "EE") {
      if (sd === "Power Systems") {
        t.unshift((i) => ({
          question: `What is the main purpose of a transformer? (Q${i})`,
          correct: "Change voltage levels",
          distractors: ["Store energy", "Convert AC to DC", "Increase frequency"]
        }));
      }
      if (sd === "Control Systems") {
        t.unshift((i) => ({
          question: `Which block measures error and corrects output? (Q${i})`,
          correct: "Controller",
          distractors: ["Actuator", "Sensor", "Plant"]
        }));
      }
      if (sd === "Electric Machines") {
        t.unshift((i) => ({
          question: `Which machine converts electrical energy to mechanical? (Q${i})`,
          correct: "Motor",
          distractors: ["Transformer", "Rectifier", "Battery"]
        }));
      }
      if (sd === "Power Electronics") {
        t.unshift((i) => ({
          question: `Which device converts AC to DC? (Q${i})`,
          correct: "Rectifier",
          distractors: ["Inverter", "Transformer", "Choke"]
        }));
      }
      if (sd === "Renewable Energy") {
        t.unshift((i) => ({
          question: `Which technology uses photovoltaic cells? (Q${i})`,
          correct: "Solar power",
          distractors: ["Wind turbines", "Hydro dams", "Geothermal"]
        }));
      }
      if (sd === "Signals") {
        t.unshift((i) => ({
          question: `Which transform is used for frequency analysis? (Q${i})`,
          correct: "Fourier Transform",
          distractors: ["Laplace Transform", "Z-transform", "Wavelet Transform"]
        }));
      }
      if (sd === "Measurements") {
        t.unshift((i) => ({
          question: `Which instrument measures voltage directly? (Q${i})`,
          correct: "Voltmeter",
          distractors: ["Ammeter", "Ohmmeter", "Wattmeter"]
        }));
      }
      if (sd === "Instrumentation") {
        t.unshift((i) => ({
          question: `Which sensor measures temperature? (Q${i})`,
          correct: "Thermocouple",
          distractors: ["LDR", "Hall sensor", "Gyroscope"]
        }));
      }
      if (sd === "Switchgear") {
        t.unshift((i) => ({
          question: `Which device protects a circuit from overcurrent? (Q${i})`,
          correct: "Circuit breaker",
          distractors: ["Fuse", "Resistor", "Capacitor"]
        }));
      }
      if (sd === "High Voltage") {
        t.unshift((i) => ({
          question: `What causes corona discharge around a conductor? (Q${i})`,
          correct: "High electric field ionizing air",
          distractors: ["Magnetic flux", "Thermal heating", "Acoustic vibration"]
        }));
      }
    }

    return t;
  }

  // Build options and shuffle them, keep track of correct index
  function buildOptions(correct, distractors) {
    const opts = [String(correct), ...distractors.map(String)];
    // ensure unique
    const unique = Array.from(new Set(opts));
    while (unique.length < 4) unique.push(unique[0] + " (alt)");
    const shuffled = shuffleArr(unique.slice(0, 4));
    const answerIndex = shuffled.indexOf(String(correct));
    return { options: shuffled, answer: answerIndex };
  }

  // Generator that produces N questions for a subdomain using its templates
  function generateFor(domainKey, subdomain, N) {
    const tpls = templates(domainKey, subdomain);
    const out = [];
    for (let i = 1; i <= N; i++) {
      // choose a template deterministically by index
      const tpl = tpls[i % tpls.length];
      const base = tpl(i);
      // base should have fields: question, correct, distractors (array)
      const qText = base.question || `${subdomain} question ${i}`;
      const correct = base.correct || `${subdomain} correct ${i}`;
      const distractors = (base.distractors && base.distractors.slice()) || [];
      // fill distractors with plausible variants if fewer than 3
      while (distractors.length < 3) {
        distractors.push(correct + " variant " + (distractors.length + 1));
      }
      const oa = buildOptions(correct, distractors);
      out.push({
        question: qText,
        options: oa.options,
        answer: oa.answer
      });
    }
    return out;
  }

  // Main assembly
  const quizData = {};
  const PER_SUBDOMAIN = 25;

  Object.keys(DOMAIN_MAP).forEach(domainKey => {
    quizData[domainKey] = {};
    DOMAIN_MAP[domainKey].forEach(subdomain => {
      quizData[domainKey][subdomain] = generateFor(domainKey, subdomain, PER_SUBDOMAIN);
    });
  });

  // Expose globally
  window.quizData = quizData;

  // (Optional) small summary in console for developer
  if (typeof console !== "undefined" && console.log) {
    let total = 0;
    Object.keys(quizData).forEach(d => {
      Object.keys(quizData[d]).forEach(s => total += quizData[d][s].length);
    });
    console.log("quiz-data.js loaded — domains:", Object.keys(quizData).length, "subdomains total:", Object.keys(DOMAIN_MAP).reduce((a,k)=>a+DOMAIN_MAP[k].length,0), "questions total:", total);
  }

})();

