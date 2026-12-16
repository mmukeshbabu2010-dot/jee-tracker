export type SyllabusSubtopic = string;
export type SyllabusTopic = { name: string; subtopics: SyllabusSubtopic[] };
export type SyllabusChapter = { id: string; name: string; note?: string; topics: SyllabusTopic[] };
export type SyllabusSubject = { id: string; name: "Physics" | "Chemistry" | "Mathematics"; chapters: SyllabusChapter[] };

export const SYLLABUS_META = {
  syllabusId: "jee-main-2028-class-11-pcm",
  targetExam: "JEE Main 2028",
  classLevel: "11",
  referenceSyllabus: "JEE Main 2027",
  status: "provisional" as const,
  lastVerified: "2026-12-16",
  note: "Provisional Class 11 PCM mapping based on JEE Main 2027 syllabus. Not the complete JEE Main syllabus (Class 12 excluded). Verify against the official NTA 2028 notification when published.",
};

export const SYLLABUS: SyllabusSubject[] = [
  {
    "id": "physics",
    "name": "Physics",
    "chapters": [
      {
        "id": "P01",
        "name": "Units and Measurements",
        "topics": [
          {
            "name": "Physical quantities and units",
            "subtopics": [
              "Fundamental and derived quantities",
              "SI base units and derived units",
              "Systems of units",
              "Unit conversion"
            ]
          },
          {
            "name": "Measurement and errors",
            "subtopics": [
              "Least count",
              "Accuracy and precision",
              "Significant figures",
              "Absolute, relative and percentage errors",
              "Combination/propagation of errors"
            ]
          },
          {
            "name": "Dimensions",
            "subtopics": [
              "Dimensions and dimensional formulae",
              "Dimensional equations",
              "Principle of homogeneity",
              "Dimensional analysis and its limitations"
            ]
          }
        ]
      },
      {
        "id": "P02",
        "name": "Motion in a Straight Line",
        "topics": [
          {
            "name": "Kinematics",
            "subtopics": [
              "Position, path length and displacement",
              "Distance and displacement",
              "Average and instantaneous speed",
              "Average and instantaneous velocity",
              "Average and instantaneous acceleration",
              "Uniform and non-uniform motion"
            ]
          },
          {
            "name": "Equations of motion",
            "subtopics": [
              "Equations for constant acceleration",
              "Free fall",
              "Motion under gravity"
            ]
          },
          {
            "name": "Motion graphs",
            "subtopics": [
              "Position/displacement-time graphs",
              "Velocity-time graphs",
              "Acceleration-time graphs",
              "Slope and area interpretations"
            ]
          },
          {
            "name": "Relative motion",
            "subtopics": [
              "Relative position and displacement",
              "Relative velocity and acceleration in one dimension"
            ]
          }
        ]
      },
      {
        "id": "P03",
        "name": "Motion in a Plane",
        "topics": [
          {
            "name": "Vectors",
            "subtopics": [
              "Scalars and vectors",
              "Vector representation and components",
              "Unit vectors",
              "Vector addition and subtraction",
              "Resolution of vectors",
              "Resultant vectors"
            ]
          },
          {
            "name": "Two-dimensional kinematics",
            "subtopics": [
              "Position, velocity and acceleration vectors",
              "Relative velocity in a plane"
            ]
          },
          {
            "name": "Projectile motion",
            "subtopics": [
              "Horizontal and oblique projection",
              "Trajectory",
              "Time of flight, maximum height and range",
              "Velocity at an arbitrary time"
            ]
          },
          {
            "name": "Circular motion",
            "subtopics": [
              "Angular displacement, velocity and acceleration",
              "Period and frequency",
              "Linear-angular relations",
              "Uniform circular motion",
              "Centripetal acceleration"
            ]
          }
        ]
      },
      {
        "id": "P04",
        "name": "Laws of Motion",
        "topics": [
          {
            "name": "Newton's laws",
            "subtopics": [
              "Inertia and mass",
              "Newton's first, second and third laws",
              "Momentum and impulse",
              "Force as rate of change of momentum"
            ]
          },
          {
            "name": "Momentum conservation",
            "subtopics": [
              "Conservation of linear momentum",
              "Applications and recoil"
            ]
          },
          {
            "name": "Forces and equilibrium",
            "subtopics": [
              "Free-body diagrams",
              "Resolution of forces",
              "Equilibrium of concurrent forces",
              "Normal reaction and tension"
            ]
          },
          {
            "name": "Friction",
            "subtopics": [
              "Static, limiting and kinetic friction",
              "Coefficient of friction",
              "Laws of friction",
              "Rolling friction",
              "Angle of friction and angle of repose (foundation)"
            ]
          },
          {
            "name": "Dynamics applications",
            "subtopics": [
              "Connected bodies and pulleys",
              "Inclined planes",
              "Apparent weight",
              "Centripetal force",
              "Banking of roads"
            ]
          }
        ]
      },
      {
        "id": "P05",
        "name": "Work, Energy and Power",
        "topics": [
          {
            "name": "Work and energy",
            "subtopics": [
              "Work by constant and variable forces",
              "Positive, negative and zero work",
              "Kinetic and potential energy",
              "Work-energy theorem",
              "Conservative and non-conservative forces",
              "Potential energy curves (foundation)"
            ]
          },
          {
            "name": "Conservation of energy",
            "subtopics": [
              "Conservation of mechanical energy",
              "Spring potential energy",
              "Energy transformations"
            ]
          },
          {
            "name": "Power",
            "subtopics": [
              "Average and instantaneous power",
              "Power delivered by a force"
            ]
          },
          {
            "name": "Collisions",
            "subtopics": [
              "Elastic and inelastic collisions",
              "One- and two-dimensional collisions",
              "Conservation of momentum and energy",
              "Coefficient of restitution (foundation)"
            ]
          }
        ]
      },
      {
        "id": "P06",
        "name": "System of Particles and Rotational Motion",
        "topics": [
          {
            "name": "Centre of mass",
            "subtopics": [
              "Centre of mass of two and multiple particles",
              "Centre of mass of a system",
              "Motion of centre of mass"
            ]
          },
          {
            "name": "Rotational kinematics",
            "subtopics": [
              "Rigid bodies and axis of rotation",
              "Angular displacement, velocity and acceleration",
              "Linear-angular relations"
            ]
          },
          {
            "name": "Torque and angular momentum",
            "subtopics": [
              "Moment of force and torque",
              "Couple",
              "Angular momentum",
              "Conservation of angular momentum"
            ]
          },
          {
            "name": "Moment of inertia",
            "subtopics": [
              "Moment of inertia and radius of gyration",
              "Standard bodies and axes",
              "Parallel-axis theorem",
              "Perpendicular-axis theorem"
            ]
          },
          {
            "name": "Rotational dynamics",
            "subtopics": [
              "Torque and angular acceleration",
              "Rotational kinetic energy",
              "Rolling motion (foundation)",
              "Equilibrium of rigid bodies"
            ]
          }
        ]
      },
      {
        "id": "P07",
        "name": "Gravitation",
        "topics": [
          {
            "name": "Gravitational force",
            "subtopics": [
              "Newton's universal law",
              "Gravitational constant",
              "Superposition of gravitational forces (foundation)"
            ]
          },
          {
            "name": "Gravity",
            "subtopics": [
              "Acceleration due to gravity",
              "Variation with altitude and depth",
              "Mass and weight"
            ]
          },
          {
            "name": "Gravitational potential and energy",
            "subtopics": [
              "Gravitational field and potential",
              "Gravitational potential energy",
              "Escape speed"
            ]
          },
          {
            "name": "Planetary and satellite motion",
            "subtopics": [
              "Kepler's laws",
              "Orbital velocity and time period",
              "Energy of a satellite",
              "Geostationary satellites"
            ]
          }
        ]
      },
      {
        "id": "P08",
        "name": "Mechanical Properties of Solids",
        "topics": [
          {
            "name": "Elasticity",
            "subtopics": [
              "Elasticity and plasticity",
              "Stress and strain",
              "Hooke's law",
              "Stress-strain curve"
            ]
          },
          {
            "name": "Elastic moduli",
            "subtopics": [
              "Young's modulus",
              "Bulk modulus",
              "Shear/modulus of rigidity",
              "Applications of elastic properties"
            ]
          }
        ]
      },
      {
        "id": "P09",
        "name": "Mechanical Properties of Fluids",
        "topics": [
          {
            "name": "Fluid statics",
            "subtopics": [
              "Pressure and pressure variation with depth",
              "Pascal's law and applications",
              "Hydraulic lift and brakes",
              "Buoyancy and Archimedes' principle",
              "Floating and sinking"
            ]
          },
          {
            "name": "Fluid dynamics",
            "subtopics": [
              "Streamline and turbulent flow",
              "Equation of continuity",
              "Bernoulli's principle and applications",
              "Dynamic lift"
            ]
          },
          {
            "name": "Viscosity",
            "subtopics": [
              "Viscous force",
              "Coefficient of viscosity",
              "Stokes' law",
              "Terminal velocity"
            ]
          },
          {
            "name": "Surface tension",
            "subtopics": [
              "Surface tension and surface energy",
              "Angle of contact",
              "Capillarity",
              "Excess pressure in drops and bubbles"
            ]
          }
        ]
      },
      {
        "id": "P10",
        "name": "Thermal Properties of Matter",
        "topics": [
          {
            "name": "Temperature and expansion",
            "subtopics": [
              "Temperature scales and conversion",
              "Thermal equilibrium",
              "Linear, area and volume expansion",
              "Coefficients of expansion"
            ]
          },
          {
            "name": "Calorimetry",
            "subtopics": [
              "Heat capacity and specific heat",
              "Principle of calorimetry",
              "Change of state and latent heat"
            ]
          },
          {
            "name": "Heat transfer",
            "subtopics": [
              "Conduction",
              "Convection",
              "Radiation",
              "Thermal conductivity"
            ]
          }
        ]
      },
      {
        "id": "P11",
        "name": "Thermodynamics",
        "topics": [
          {
            "name": "Basic concepts",
            "subtopics": [
              "System, surroundings and state variables",
              "Thermodynamic equilibrium",
              "Zeroth law",
              "Heat, work and internal energy"
            ]
          },
          {
            "name": "First law",
            "subtopics": [
              "First law of thermodynamics",
              "Sign conventions",
              "Applications to thermodynamic processes"
            ]
          },
          {
            "name": "Thermodynamic processes",
            "subtopics": [
              "Isothermal, adiabatic, isobaric and isochoric processes",
              "Cyclic processes",
              "P–V diagrams"
            ]
          },
          {
            "name": "Second law",
            "subtopics": [
              "Reversible and irreversible processes",
              "Second law of thermodynamics",
              "Heat engines (foundation)"
            ]
          }
        ]
      },
      {
        "id": "P12",
        "name": "Kinetic Theory of Gases",
        "topics": [
          {
            "name": "Gas laws",
            "subtopics": [
              "Boyle's, Charles's and Avogadro's laws",
              "Ideal gas equation"
            ]
          },
          {
            "name": "Kinetic theory",
            "subtopics": [
              "Assumptions of kinetic theory",
              "Pressure and molecular motion",
              "Kinetic interpretation of temperature"
            ]
          },
          {
            "name": "Molecular speeds and energy",
            "subtopics": [
              "RMS, average and most probable speeds",
              "Degrees of freedom",
              "Law of equipartition of energy",
              "Specific heat capacities",
              "Mean free path (foundation)"
            ]
          }
        ]
      },
      {
        "id": "P13",
        "name": "Oscillations",
        "topics": [
          {
            "name": "Periodic motion and SHM",
            "subtopics": [
              "Period, frequency, amplitude and phase",
              "Conditions for simple harmonic motion",
              "Displacement, velocity and acceleration equations",
              "Graphs and phase relations"
            ]
          },
          {
            "name": "Energy in SHM",
            "subtopics": [
              "Kinetic, potential and total energy"
            ]
          },
          {
            "name": "Oscillating systems",
            "subtopics": [
              "Spring-mass system",
              "Simple pendulum",
              "Time period and factors affecting it"
            ]
          }
        ]
      },
      {
        "id": "P14",
        "name": "Waves",
        "topics": [
          {
            "name": "Wave motion",
            "subtopics": [
              "Mechanical waves",
              "Transverse and longitudinal waves",
              "Wavelength, frequency, period and speed",
              "Progressive wave equation"
            ]
          },
          {
            "name": "Wave phenomena",
            "subtopics": [
              "Superposition",
              "Reflection of waves",
              "Standing waves",
              "Nodes and antinodes",
              "Beats and beat frequency"
            ]
          },
          {
            "name": "Sound and air columns",
            "subtopics": [
              "Waves in strings",
              "Open and closed organ pipes",
              "Fundamental frequency and harmonics"
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "chemistry",
    "name": "Chemistry",
    "chapters": [
      {
        "id": "C01",
        "name": "Some Basic Concepts of Chemistry",
        "topics": [
          {
            "name": "Matter and chemical combination",
            "subtopics": [
              "Classification of matter",
              "Elements, compounds and mixtures",
              "Laws of chemical combination",
              "Dalton's atomic theory"
            ]
          },
          {
            "name": "Atomic and molecular masses",
            "subtopics": [
              "Atomic, molecular and formula masses",
              "Mole and Avogadro constant",
              "Molar mass and molar volume"
            ]
          },
          {
            "name": "Stoichiometry",
            "subtopics": [
              "Percentage composition",
              "Empirical and molecular formulae",
              "Balanced chemical equations",
              "Stoichiometric calculations",
              "Limiting and excess reagents",
              "Theoretical and percentage yield"
            ]
          }
        ]
      },
      {
        "id": "C02",
        "name": "Atomic Structure",
        "topics": [
          {
            "name": "Electromagnetic radiation",
            "subtopics": [
              "Wavelength, frequency and wavenumber",
              "Planck's quantum theory",
              "Photoelectric effect"
            ]
          },
          {
            "name": "Atomic models and spectra",
            "subtopics": [
              "Thomson and Rutherford models",
              "Bohr model and its limitations",
              "Hydrogen spectrum and spectral series"
            ]
          },
          {
            "name": "Wave-particle duality",
            "subtopics": [
              "de Broglie relation",
              "Heisenberg uncertainty principle"
            ]
          },
          {
            "name": "Quantum mechanical model",
            "subtopics": [
              "Orbitals and wave functions",
              "Quantum numbers",
              "Shapes and orientations of s and p orbitals; d orbitals (as prescribed)",
              "Nodes and probability distribution (foundation)"
            ]
          },
          {
            "name": "Electronic configuration",
            "subtopics": [
              "Aufbau principle",
              "Pauli exclusion principle",
              "Hund's rule",
              "Electronic configurations and exceptional stability"
            ]
          }
        ]
      },
      {
        "id": "C03",
        "name": "Classification of Elements and Periodicity in Properties",
        "topics": [
          {
            "name": "Periodic table",
            "subtopics": [
              "Modern periodic law",
              "Groups, periods and blocks",
              "Electronic configuration and position"
            ]
          },
          {
            "name": "Periodic properties",
            "subtopics": [
              "Atomic and ionic radii",
              "Ionisation enthalpy",
              "Electron gain enthalpy",
              "Electronegativity",
              "Valency and oxidation states",
              "Periodic trends and important exceptions"
            ]
          }
        ]
      },
      {
        "id": "C04",
        "name": "Chemical Bonding and Molecular Structure",
        "topics": [
          {
            "name": "Ionic and covalent bonding",
            "subtopics": [
              "Lewis symbols and Lewis structures",
              "Octet rule and limitations",
              "Ionic bond and lattice enthalpy",
              "Covalent and coordinate bonds",
              "Bond polarity and dipole moment",
              "Fajan's rule"
            ]
          },
          {
            "name": "Molecular shapes",
            "subtopics": [
              "VSEPR theory",
              "Bond pairs and lone pairs",
              "Molecular geometry and bond angles"
            ]
          },
          {
            "name": "Valence bond theory",
            "subtopics": [
              "Orbital overlap",
              "Sigma and pi bonds",
              "Hybridisation and molecular shapes",
              "Resonance"
            ]
          },
          {
            "name": "Molecular orbital theory",
            "subtopics": [
              "Bonding and antibonding orbitals",
              "Molecular orbital configurations",
              "Bond order",
              "Magnetic behaviour"
            ]
          },
          {
            "name": "Intermolecular interactions",
            "subtopics": [
              "Hydrogen bonding",
              "Metallic bonding (foundation)"
            ]
          }
        ]
      },
      {
        "id": "C05",
        "name": "Chemical Thermodynamics",
        "topics": [
          {
            "name": "Thermodynamic foundations",
            "subtopics": [
              "System, surroundings and types of systems",
              "State functions and path functions",
              "Intensive and extensive properties",
              "Internal energy, heat and work"
            ]
          },
          {
            "name": "First law and enthalpy",
            "subtopics": [
              "First law of thermodynamics",
              "Enthalpy and enthalpy changes",
              "Heat capacity",
              "Enthalpy of formation and combustion",
              "Bond enthalpy and phase transitions",
              "Hess's law"
            ]
          },
          {
            "name": "Entropy and spontaneity",
            "subtopics": [
              "Entropy",
              "Second law",
              "Gibbs energy",
              "Spontaneous and non-spontaneous processes",
              "Relation between Gibbs energy and equilibrium (where prescribed)"
            ]
          }
        ]
      },
      {
        "id": "C06",
        "name": "Equilibrium",
        "topics": [
          {
            "name": "Chemical equilibrium",
            "subtopics": [
              "Reversible reactions and dynamic equilibrium",
              "Law of mass action",
              "Equilibrium constants Kc and Kp",
              "Reaction quotient",
              "Relationship between Kp and Kc"
            ]
          },
          {
            "name": "Equilibrium shifts",
            "subtopics": [
              "Le Chatelier's principle",
              "Effects of concentration, pressure and temperature",
              "Effect of catalyst"
            ]
          },
          {
            "name": "Ionic equilibrium",
            "subtopics": [
              "Strong and weak electrolytes",
              "Ionisation constants",
              "Acid-base theories",
              "pH and pOH",
              "Ionic product of water",
              "Common-ion effect",
              "Buffer solutions",
              "Salt hydrolysis",
              "Solubility product and precipitation"
            ]
          }
        ]
      },
      {
        "id": "C07",
        "name": "Redox Reactions",
        "topics": [
          {
            "name": "Redox concepts",
            "subtopics": [
              "Oxidation and reduction",
              "Oxidising and reducing agents",
              "Oxidation number and rules"
            ]
          },
          {
            "name": "Redox balancing",
            "subtopics": [
              "Oxidation-number method",
              "Ion-electron method",
              "Balancing in acidic and basic media"
            ]
          }
        ]
      },
      {
        "id": "C08",
        "name": "p-Block Elements (Class 11 mapping)",
        "topics": [
          {
            "name": "General introduction",
            "subtopics": [
              "Groups 13 to 18",
              "General electronic configuration",
              "General trends in physical and chemical properties",
              "Periodic trends and first-element behaviour"
            ]
          }
        ]
      },
      {
        "id": "C09",
        "name": "Purification and Characterisation of Organic Compounds",
        "topics": [
          {
            "name": "Purification",
            "subtopics": [
              "Crystallisation",
              "Sublimation",
              "Distillation",
              "Differential extraction",
              "Chromatography and its types"
            ]
          },
          {
            "name": "Qualitative analysis",
            "subtopics": [
              "Detection of nitrogen",
              "Detection of sulphur",
              "Detection of halogens",
              "Detection of phosphorus (where prescribed)"
            ]
          },
          {
            "name": "Quantitative analysis",
            "subtopics": [
              "Estimation of carbon and hydrogen",
              "Estimation of nitrogen",
              "Estimation of halogens, sulphur and phosphorus (where prescribed)",
              "Empirical and molecular formula calculations"
            ]
          }
        ]
      },
      {
        "id": "C10",
        "name": "Some Basic Principles of Organic Chemistry (GOC)",
        "topics": [
          {
            "name": "Fundamentals and classification",
            "subtopics": [
              "Tetravalency and catenation of carbon",
              "Hybridisation and shapes",
              "Classification of organic compounds",
              "Functional groups and homologous series"
            ]
          },
          {
            "name": "Nomenclature and isomerism",
            "subtopics": [
              "IUPAC nomenclature",
              "Common/trivial names",
              "Structural isomerism",
              "Stereoisomerism and geometrical isomerism (foundation)"
            ]
          },
          {
            "name": "Bond fission and intermediates",
            "subtopics": [
              "Homolytic and heterolytic fission",
              "Free radicals",
              "Carbocations",
              "Carbanions",
              "Stability of reaction intermediates"
            ]
          },
          {
            "name": "Electronic effects",
            "subtopics": [
              "Inductive effect",
              "Electromeric effect",
              "Resonance/mesomeric effect",
              "Hyperconjugation",
              "Applications to stability and reactivity"
            ]
          },
          {
            "name": "Reaction mechanisms",
            "subtopics": [
              "Electrophiles and nucleophiles",
              "Substitution reactions",
              "Addition reactions",
              "Elimination reactions",
              "Rearrangement reactions",
              "Basic reaction mechanism notation"
            ]
          }
        ]
      },
      {
        "id": "C11",
        "name": "Hydrocarbons",
        "topics": [
          {
            "name": "Alkanes",
            "subtopics": [
              "Nomenclature and isomerism",
              "Preparation and properties",
              "Conformations of ethane",
              "Free-radical halogenation"
            ]
          },
          {
            "name": "Alkenes",
            "subtopics": [
              "Structure and nomenclature",
              "Geometrical isomerism",
              "Preparation and properties",
              "Electrophilic addition",
              "Markovnikov's rule and peroxide effect",
              "Ozonolysis and polymerisation"
            ]
          },
          {
            "name": "Alkynes",
            "subtopics": [
              "Structure and nomenclature",
              "Preparation and properties",
              "Acidic character",
              "Addition reactions"
            ]
          },
          {
            "name": "Aromatic hydrocarbons",
            "subtopics": [
              "Benzene structure and resonance",
              "Aromaticity (foundation)",
              "Electrophilic substitution",
              "Nitration and halogenation",
              "Friedel–Crafts alkylation and acylation",
              "Directive influence of substituents"
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "mathematics",
    "name": "Mathematics",
    "chapters": [
      {
        "id": "M01",
        "name": "Sets",
        "topics": [
          {
            "name": "Set concepts",
            "subtopics": [
              "Representation of sets",
              "Empty, finite and infinite sets",
              "Equal and equivalent sets",
              "Subsets and power sets",
              "Universal set"
            ]
          },
          {
            "name": "Set operations",
            "subtopics": [
              "Union and intersection",
              "Difference and complement",
              "Disjoint sets",
              "Venn diagrams"
            ]
          },
          {
            "name": "Set algebra",
            "subtopics": [
              "Commutative, associative and distributive laws",
              "Identity and complement laws",
              "De Morgan's laws"
            ]
          }
        ]
      },
      {
        "id": "M02",
        "name": "Relations and Functions",
        "topics": [
          {
            "name": "Cartesian products and relations",
            "subtopics": [
              "Ordered pairs",
              "Cartesian product",
              "Relations",
              "Domain, codomain and range",
              "Reflexive, symmetric and transitive relations",
              "Equivalence relations"
            ]
          },
          {
            "name": "Functions",
            "subtopics": [
              "Domain, codomain and range",
              "One-one and many-one functions",
              "Into and onto functions",
              "Bijective functions",
              "Composite and inverse functions",
              "Graphs of elementary functions"
            ]
          }
        ]
      },
      {
        "id": "M03",
        "name": "Trigonometric Functions",
        "topics": [
          {
            "name": "Angle measurement",
            "subtopics": [
              "Degree and radian measures",
              "Conversion between degrees and radians",
              "Positive, negative and coterminal angles"
            ]
          },
          {
            "name": "Trigonometric ratios and identities",
            "subtopics": [
              "Six trigonometric functions",
              "Signs in quadrants",
              "Fundamental identities",
              "Compound-angle formulae",
              "Multiple- and submultiple-angle formulae",
              "Transformation identities"
            ]
          },
          {
            "name": "Trigonometric functions and equations",
            "subtopics": [
              "Domains and ranges",
              "Periodicity and parity",
              "Graphs of trigonometric functions",
              "General and principal solutions"
            ]
          },
          {
            "name": "Inverse trigonometric functions",
            "subtopics": [
              "Principal value branches",
              "Domains and ranges",
              "Properties and identities"
            ]
          }
        ]
      },
      {
        "id": "M04",
        "name": "Complex Numbers and Quadratic Equations",
        "topics": [
          {
            "name": "Complex numbers",
            "subtopics": [
              "Imaginary unit and standard form",
              "Real and imaginary parts",
              "Equality of complex numbers",
              "Algebra of complex numbers",
              "Conjugate and modulus",
              "Argument and polar form",
              "Argand plane and geometrical interpretation"
            ]
          },
          {
            "name": "Quadratic equations",
            "subtopics": [
              "Roots and discriminant",
              "Nature of roots",
              "Relationship between roots and coefficients",
              "Formation of quadratic equations",
              "Quadratic equations with complex roots"
            ]
          }
        ]
      },
      {
        "id": "M05",
        "name": "Linear Inequalities",
        "topics": [
          {
            "name": "Inequality basics",
            "subtopics": [
              "Properties of inequalities",
              "Linear inequalities in one variable",
              "Solution sets and interval notation"
            ]
          },
          {
            "name": "Graphical interpretation",
            "subtopics": [
              "Number-line representation",
              "Compound inequalities",
              "Basic applications"
            ]
          }
        ]
      },
      {
        "id": "M06",
        "name": "Permutations and Combinations",
        "topics": [
          {
            "name": "Counting principles",
            "subtopics": [
              "Fundamental principle of counting",
              "Factorial notation"
            ]
          },
          {
            "name": "Permutations",
            "subtopics": [
              "Arrangements of distinct objects",
              "Arrangements with restrictions",
              "Permutations when objects are repeated",
              "Circular arrangements (additional practice)"
            ]
          },
          {
            "name": "Combinations",
            "subtopics": [
              "Selection of objects",
              "nCr and its properties",
              "Relation between nPr and nCr",
              "Counting applications"
            ]
          }
        ]
      },
      {
        "id": "M07",
        "name": "Binomial Theorem",
        "topics": [
          {
            "name": "Binomial expansion",
            "subtopics": [
              "Binomial theorem for positive integral index",
              "General term",
              "Middle term",
              "Binomial coefficients",
              "Properties of coefficients"
            ]
          },
          {
            "name": "Applications",
            "subtopics": [
              "Finding a specified term",
              "Finding coefficients",
              "Simple approximations and expansions (foundation)"
            ]
          }
        ]
      },
      {
        "id": "M08",
        "name": "Sequences and Series",
        "topics": [
          {
            "name": "Sequences",
            "subtopics": [
              "Finite and infinite sequences",
              "General term"
            ]
          },
          {
            "name": "Arithmetic progression",
            "subtopics": [
              "Common difference",
              "nth term",
              "Sum of n terms",
              "Arithmetic mean"
            ]
          },
          {
            "name": "Geometric progression",
            "subtopics": [
              "Common ratio",
              "nth term",
              "Sum of n terms",
              "Geometric mean"
            ]
          },
          {
            "name": "Special series",
            "subtopics": [
              "Relationship between AM and GM",
              "Sum of natural numbers",
              "Sum of squares",
              "Sum of cubes"
            ]
          }
        ]
      },
      {
        "id": "M09",
        "name": "Straight Lines",
        "topics": [
          {
            "name": "Coordinate geometry",
            "subtopics": [
              "Cartesian coordinate system",
              "Distance and section formulae",
              "Midpoint and locus"
            ]
          },
          {
            "name": "Slope and equations",
            "subtopics": [
              "Slope and angle of inclination",
              "Slope-intercept form",
              "Point-slope and two-point forms",
              "Intercept and normal forms",
              "General equation of a line"
            ]
          },
          {
            "name": "Pair of lines and distances",
            "subtopics": [
              "Angle between two lines",
              "Parallel and perpendicular conditions",
              "Intersection of lines",
              "Distance of a point from a line",
              "Distance between parallel lines"
            ]
          },
          {
            "name": "Triangle centres",
            "subtopics": [
              "Centroid",
              "Orthocentre",
              "Circumcentre"
            ]
          }
        ]
      },
      {
        "id": "M10",
        "name": "Conic Sections",
        "topics": [
          {
            "name": "General conics",
            "subtopics": [
              "Sections of a cone",
              "Focus, directrix, vertex and eccentricity"
            ]
          },
          {
            "name": "Circle",
            "subtopics": [
              "Standard and general equations",
              "Centre and radius",
              "Circle with diameter endpoints given"
            ]
          },
          {
            "name": "Parabola",
            "subtopics": [
              "Standard equations",
              "Focus and directrix",
              "Vertex, axis and latus rectum",
              "Basic properties"
            ]
          },
          {
            "name": "Ellipse",
            "subtopics": [
              "Standard equation",
              "Foci and vertices",
              "Major and minor axes",
              "Eccentricity and latus rectum"
            ]
          },
          {
            "name": "Hyperbola",
            "subtopics": [
              "Standard equation",
              "Foci and vertices",
              "Transverse and conjugate axes",
              "Eccentricity and asymptotes (foundation)"
            ]
          }
        ]
      },
      {
        "id": "M11",
        "name": "Introduction to Three-Dimensional Geometry",
        "topics": [
          {
            "name": "Coordinate system",
            "subtopics": [
              "Three-dimensional Cartesian coordinates",
              "Coordinate axes and planes",
              "Octants"
            ]
          },
          {
            "name": "Points in space",
            "subtopics": [
              "Coordinates of a point",
              "Distance formula",
              "Section formula",
              "Midpoint formula"
            ]
          }
        ]
      },
      {
        "id": "M12",
        "name": "Limits and Derivatives (Class 11 foundation)",
        "topics": [
          {
            "name": "Limits",
            "subtopics": [
              "Meaning of a limit",
              "Left-hand and right-hand limits",
              "Existence of a limit",
              "Basic limit laws",
              "Limits of elementary functions"
            ]
          },
          {
            "name": "Derivatives",
            "subtopics": [
              "Rate of change",
              "Derivative from first principles",
              "Geometrical meaning and slope",
              "Derivatives of simple algebraic functions",
              "Basic trigonometric derivatives"
            ]
          }
        ]
      },
      {
        "id": "M13",
        "name": "Statistics",
        "topics": [
          {
            "name": "Measures of central tendency",
            "subtopics": [
              "Mean",
              "Median",
              "Mode",
              "Grouped and ungrouped data"
            ]
          },
          {
            "name": "Measures of dispersion",
            "subtopics": [
              "Range",
              "Mean deviation",
              "Variance",
              "Standard deviation",
              "Interpretation and comparison of data"
            ]
          }
        ]
      },
      {
        "id": "M14",
        "name": "Probability (Class 11 foundation)",
        "topics": [
          {
            "name": "Basic probability",
            "subtopics": [
              "Random experiments",
              "Outcomes and sample space",
              "Events and types of events",
              "Probability of an event"
            ]
          },
          {
            "name": "Basic probability rules",
            "subtopics": [
              "Complementary events",
              "Mutually exclusive events",
              "Addition rule",
              "Elementary counting-based probability"
            ]
          }
        ]
      }
    ]
  }
];
