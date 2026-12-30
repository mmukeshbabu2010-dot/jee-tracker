export type SyllabusClassLevel = "11" | "12";
export type SyllabusSubtopic = string;
export type SyllabusTopic = { name: string; note?: string; subtopics: SyllabusSubtopic[] };
export type SyllabusBranch = "physical" | "organic" | "inorganic" | "mixed";
export type SyllabusChapter = { id: string; name: string; classLevel: SyllabusClassLevel; branch?: SyllabusBranch; note?: string; topics: SyllabusTopic[] };
export type SyllabusSubject = { id: string; name: "Physics" | "Chemistry" | "Mathematics"; chapters: SyllabusChapter[] };

export const SYLLABUS_META = {
  syllabusId: "jee-main-2028-pcm",
  targetExam: "JEE Main 2028",
  referenceSyllabus: "JEE Main 2027",
  status: "provisional" as const,
  lastVerified: "2026-12-17",
  note: "Provisional class-wise PCM mapping based on the JEE Main 2027 combined syllabus, checked unit by unit against the official NTA JEE (Main) 2027 syllabus PDF on 17 Dec 2026. NTA does not publish a separate class-wise list. Verify against the official NTA 2028 notification when published.",
};

export const SYLLABUS: SyllabusSubject[] = [
  {
    "id": "physics",
    "name": "Physics",
    "chapters": [
      {
        "id": "P01",
        "name": "Units and Measurements",
        "classLevel": "11",
        "topics": [
          {
            "name": "Physical quantities and units",
            "subtopics": [
              "Fundamental and derived quantities",
              "SI base and derived units",
              "Systems of units and unit conversion",
              "Dimensions and dimensional formulae"
            ]
          },
          {
            "name": "Measurement and errors",
            "subtopics": [
              "Least count, accuracy and precision",
              "Significant figures",
              "Absolute, relative and percentage errors",
              "Combination and propagation of errors"
            ]
          },
          {
            "name": "Dimensional analysis",
            "subtopics": [
              "Dimensional equations",
              "Principle of homogeneity",
              "Applications and limitations"
            ]
          }
        ]
      },
      {
        "id": "P02",
        "name": "Motion in a Straight Line",
        "classLevel": "11",
        "topics": [
          {
            "name": "Kinematics",
            "subtopics": [
              "Position, path length and displacement",
              "Distance and displacement",
              "Average and instantaneous speed and velocity",
              "Average and instantaneous acceleration",
              "Uniform and non-uniform motion"
            ]
          },
          {
            "name": "Equations and graphs",
            "subtopics": [
              "Equations of motion for constant acceleration",
              "Free fall and motion under gravity",
              "Position-time, velocity-time and acceleration-time graphs",
              "Slope and area interpretations"
            ]
          }
        ]
      },
      {
        "id": "P03",
        "name": "Motion in a Plane",
        "classLevel": "11",
        "topics": [
          {
            "name": "Vectors",
            "subtopics": [
              "Scalars and vectors",
              "Vector representation and components",
              "Unit vectors",
              "Addition, subtraction and resolution",
              "Resultant vectors"
            ]
          },
          {
            "name": "Two-dimensional motion",
            "subtopics": [
              "Position, velocity and acceleration vectors",
              "Relative velocity in a plane",
              "Horizontal and oblique projectile motion",
              "Trajectory, time of flight, maximum height and range"
            ]
          },
          {
            "name": "Circular motion",
            "subtopics": [
              "Angular displacement, velocity and acceleration",
              "Period and frequency",
              "Linear-angular relations",
              "Uniform circular motion and centripetal acceleration"
            ]
          }
        ]
      },
      {
        "id": "P04",
        "name": "Laws of Motion",
        "classLevel": "11",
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
            "name": "Forces and equilibrium",
            "subtopics": [
              "Free-body diagrams",
              "Resolution of forces",
              "Equilibrium of concurrent forces",
              "Normal reaction and tension"
            ]
          },
          {
            "name": "Friction and applications",
            "subtopics": [
              "Static, limiting and kinetic friction",
              "Coefficient and laws of friction",
              "Rolling friction",
              "Connected bodies, pulleys and inclined planes",
              "Apparent weight",
              "Centripetal force and banking of roads"
            ]
          }
        ]
      },
      {
        "id": "P05",
        "name": "Work, Energy and Power",
        "classLevel": "11",
        "topics": [
          {
            "name": "Work and energy",
            "subtopics": [
              "Work by constant and variable forces",
              "Positive, negative and zero work",
              "Kinetic and potential energy",
              "Work-energy theorem",
              "Conservative and non-conservative forces"
            ]
          },
          {
            "name": "Conservation and power",
            "subtopics": [
              "Conservation of mechanical energy",
              "Motion in a vertical circle",
              "Spring potential energy",
              "Energy transformations",
              "Average and instantaneous power"
            ]
          },
          {
            "name": "Collisions",
            "subtopics": [
              "Elastic and inelastic collisions",
              "One- and two-dimensional collisions",
              "Conservation of momentum and energy"
            ]
          }
        ]
      },
      {
        "id": "P06",
        "name": "System of Particles and Rotational Motion",
        "classLevel": "11",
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
            "name": "Rotational dynamics",
            "subtopics": [
              "Rigid bodies and axis of rotation",
              "Angular displacement, velocity and acceleration",
              "Linear-angular relations",
              "Moment of force and torque",
              "Couple and angular momentum",
              "Conservation of angular momentum"
            ]
          },
          {
            "name": "Moment of inertia",
            "subtopics": [
              "Moment of inertia and radius of gyration",
              "Standard bodies and axes",
              "Parallel- and perpendicular-axis theorems",
              "Rotational kinetic energy",
              "Rolling motion and equilibrium of rigid bodies"
            ]
          }
        ]
      },
      {
        "id": "P07",
        "name": "Gravitation",
        "classLevel": "11",
        "topics": [
          {
            "name": "Gravitational force and field",
            "subtopics": [
              "Newton's universal law of gravitation",
              "Gravitational constant",
              "Acceleration due to gravity",
              "Variation with altitude and depth",
              "Mass and weight"
            ]
          },
          {
            "name": "Potential and satellites",
            "subtopics": [
              "Gravitational field and potential",
              "Gravitational potential energy",
              "Escape speed",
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
        "classLevel": "11",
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
              "Shear modulus",
              "Applications of elastic properties"
            ]
          }
        ]
      },
      {
        "id": "P09",
        "name": "Mechanical Properties of Fluids",
        "classLevel": "11",
        "topics": [
          {
            "name": "Fluid statics",
            "subtopics": [
              "Pressure and variation with depth",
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
            "name": "Viscosity and surface tension",
            "subtopics": [
              "Viscous force and coefficient of viscosity",
              "Stokes' law and terminal velocity",
              "Surface tension and surface energy",
              "Angle of contact and capillarity",
              "Excess pressure in drops and bubbles"
            ]
          }
        ]
      },
      {
        "id": "P10",
        "name": "Thermal Properties of Matter",
        "classLevel": "11",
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
            "name": "Calorimetry and heat transfer",
            "subtopics": [
              "Heat capacity and specific heat",
              "Principle of calorimetry",
              "Change of state and latent heat",
              "Conduction, convection and radiation",
              "Thermal conductivity"
            ]
          }
        ]
      },
      {
        "id": "P11",
        "name": "Thermodynamics",
        "classLevel": "11",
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
            "name": "Laws and processes",
            "subtopics": [
              "First law and sign conventions",
              "Isothermal, adiabatic, isobaric and isochoric processes",
              "Cyclic processes and P-V diagrams",
              "Reversible and irreversible processes",
              "Second law and heat engines (foundation)"
            ]
          }
        ]
      },
      {
        "id": "P12",
        "name": "Kinetic Theory of Gases",
        "classLevel": "11",
        "topics": [
          {
            "name": "Gas laws",
            "subtopics": [
              "Boyle's, Charles's and Avogadro's laws",
              "Ideal gas equation",
              "Assumptions of kinetic theory",
              "Pressure and molecular motion"
            ]
          },
          {
            "name": "Molecular speeds and energy",
            "subtopics": [
              "RMS, average and most probable speeds",
              "Kinetic interpretation of temperature",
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
        "classLevel": "11",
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
            "name": "Energy and systems",
            "subtopics": [
              "Kinetic, potential and total energy in SHM",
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
        "classLevel": "11",
        "topics": [
          {
            "name": "Wave motion",
            "subtopics": [
              "Mechanical, transverse and longitudinal waves",
              "Wavelength, frequency, period and speed",
              "Progressive wave equation",
              "Superposition and reflection"
            ]
          },
          {
            "name": "Standing waves and sound",
            "subtopics": [
              "Standing waves, nodes and antinodes",
              "Beats and beat frequency",
              "Waves in strings",
              "Open and closed organ pipes",
              "Fundamental frequency and harmonics"
            ]
          }
        ]
      },
      {
        "id": "P15",
        "name": "Electrostatics",
        "classLevel": "12",
        "topics": [
          {
            "name": "Electric charges and fields",
            "subtopics": [
              "Electric charge and conservation",
              "Coulomb's law and superposition",
              "Electric field and field lines",
              "Electric dipole and dipole moment",
              "Field due to point charges and dipoles",
              "Torque on an electric dipole in a uniform field",
              "Electric flux and Gauss's law",
              "Applications of Gauss's law: wire, plane sheet and spherical shell"
            ]
          },
          {
            "name": "Potential and capacitance",
            "subtopics": [
              "Electric potential and potential difference",
              "Potential due to charges and dipoles",
              "Equipotential surfaces",
              "Potential energy of charge systems",
              "Conductors, insulators, dielectrics and polarisation",
              "Capacitors and capacitance",
              "Series and parallel combinations",
              "Parallel-plate capacitor",
              "Energy stored in a capacitor"
            ]
          }
        ]
      },
      {
        "id": "P16",
        "name": "Current Electricity",
        "classLevel": "12",
        "topics": [
          {
            "name": "Current and circuits",
            "subtopics": [
              "Electric current and drift velocity",
              "Mobility and its relation to current",
              "Ohm's law",
              "Resistance, resistivity and conductivity",
              "V-I characteristics",
              "Series and parallel combinations of resistors",
              "Electrical energy and power",
              "Temperature dependence of resistance"
            ]
          },
          {
            "name": "Cells and circuit laws",
            "subtopics": [
              "EMF and internal resistance",
              "Cells in series and parallel",
              "Kirchhoff's laws",
              "Wheatstone bridge and metre bridge"
            ]
          }
        ]
      },
      {
        "id": "P17",
        "name": "Magnetic Effects of Current and Magnetism",
        "classLevel": "12",
        "topics": [
          {
            "name": "Magnetic fields and forces",
            "subtopics": [
              "Biot-Savart law",
              "Magnetic field due to current element and circular loop",
              "Ampere's circuital law",
              "Field due to long straight wire and solenoid",
              "Lorentz force on a moving charge",
              "Force on a current-carrying conductor",
              "Force between parallel currents",
              "Torque on a current loop",
              "Moving-coil galvanometer and conversion to ammeter/voltmeter"
            ]
          },
          {
            "name": "Magnetism and matter",
            "subtopics": [
              "Bar magnet as equivalent solenoid",
              "Magnetic field lines and dipole moment",
              "Torque on a magnetic dipole",
              "Dia-, para- and ferromagnetic substances",
              "Temperature effects on magnetic properties"
            ]
          }
        ]
      },
      {
        "id": "P18",
        "name": "Electromagnetic Induction and Alternating Currents",
        "classLevel": "12",
        "topics": [
          {
            "name": "Electromagnetic induction",
            "subtopics": [
              "Magnetic flux",
              "Faraday's laws and Lenz's law",
              "Motional EMF",
              "Self and mutual induction",
              "Eddy currents"
            ]
          },
          {
            "name": "Alternating current",
            "subtopics": [
              "Alternating current and voltage",
              "Peak and RMS values",
              "Reactance and impedance",
              "Series LCR circuit and resonance",
              "Power and power factor",
              "Wattless current",
              "AC generator and transformer"
            ]
          }
        ]
      },
      {
        "id": "P19",
        "name": "Electromagnetic Waves",
        "classLevel": "12",
        "topics": [
          {
            "name": "Electromagnetic waves",
            "subtopics": [
              "Displacement current (concept)",
              "Characteristics and transverse nature",
              "Electromagnetic spectrum",
              "Properties and uses of radio, microwave, infrared, visible, ultraviolet, X-ray and gamma-ray bands"
            ]
          }
        ]
      },
      {
        "id": "P20",
        "name": "Optics",
        "classLevel": "12",
        "topics": [
          {
            "name": "Ray optics",
            "subtopics": [
              "Reflection and refraction",
              "Spherical mirrors and mirror formula",
              "Refraction at plane and spherical surfaces",
              "Thin lenses, lens formula and lens maker's formula",
              "Magnification and power",
              "Combination of thin lenses",
              "Total internal reflection and optical fibres",
              "Refraction through a prism",
              "Microscope and astronomical telescope"
            ]
          },
          {
            "name": "Wave optics",
            "subtopics": [
              "Wavefront and Huygens' principle",
              "Reflection and refraction using wavefronts",
              "Interference and Young's double-slit experiment",
              "Fringe width and coherent sources",
              "Diffraction and central maximum",
              "Polarisation and Brewster's law (where prescribed)"
            ]
          }
        ]
      },
      {
        "id": "P21",
        "name": "Dual Nature of Matter and Radiation",
        "classLevel": "12",
        "topics": [
          {
            "name": "Photoelectric effect",
            "subtopics": [
              "Photoelectric effect and observations",
              "Einstein's photoelectric equation",
              "Work function and threshold frequency",
              "Stopping potential and related graphs"
            ]
          },
          {
            "name": "Matter waves",
            "subtopics": [
              "Wave nature of particles",
              "de Broglie wavelength",
              "Davisson-Germer experiment (concept)"
            ]
          }
        ]
      },
      {
        "id": "P22",
        "name": "Atoms and Nuclei",
        "classLevel": "12",
        "topics": [
          {
            "name": "Atomic physics",
            "subtopics": [
              "Alpha-particle scattering",
              "Rutherford model",
              "Bohr model",
              "Energy levels and hydrogen spectrum"
            ]
          },
          {
            "name": "Nuclear physics",
            "subtopics": [
              "Composition and size of nucleus",
              "Atomic masses and mass defect",
              "Binding energy and binding energy per nucleon",
              "Nuclear fission and fusion",
              "Radioactivity, decay law and half-life (verify exact prescribed scope)"
            ]
          }
        ]
      },
      {
        "id": "P23",
        "name": "Electronic Devices",
        "classLevel": "12",
        "topics": [
          {
            "name": "Semiconductors",
            "subtopics": [
              "Energy bands in conductors, insulators and semiconductors",
              "Intrinsic and extrinsic semiconductors",
              "p-type and n-type semiconductors",
              "p-n junction diode",
              "Forward and reverse bias",
              "Diode I-V characteristics",
              "Rectifier",
              "LED, photodiode and solar cell",
              "Zener diode and voltage regulator",
              "Logic gates (OR, AND, NOT, NAND, NOR)"
            ]
          }
        ]
      },
      {
        "id": "P24",
        "name": "Experimental Skills (Cross-class)",
        "classLevel": "12",
        "topics": [
          {
            "name": "Measurement and instruments",
            "subtopics": [
              "Vernier callipers and screw gauge",
              "Simple pendulum",
              "Metre scale and principle of moments",
              "Young's modulus",
              "Surface tension and viscosity experiments",
              "Speed of sound using a resonance tube"
            ]
          },
          {
            "name": "Electricity, optics and thermal experiments",
            "subtopics": [
              "Resistance and resistivity",
              "Ohm's law",
              "Galvanometer and electrical measurements",
              "Focal length of mirrors and lenses",
              "Prism and refractive index",
              "Calorimetry and cooling",
              "Specific heat and related measurements",
              "Diode and Zener diode characteristic curves",
              "Identification of diode, LED, resistor and capacitor",
              "Angle of deviation vs angle of incidence for a prism"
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
        "classLevel": "11",
        "branch": "physical",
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
              "Mole concept and Avogadro constant",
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
        "classLevel": "11",
        "branch": "physical",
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
            "name": "Wave-particle duality and quantum model",
            "subtopics": [
              "de Broglie relation",
              "Heisenberg uncertainty principle",
              "Orbitals and wave functions",
              "Quantum numbers",
              "Shapes and orientations of s and p orbitals; d orbitals as prescribed",
              "Nodes and probability distribution"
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
        "name": "Classification of Elements and Periodicity",
        "classLevel": "11",
        "branch": "physical",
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
        "classLevel": "11",
        "branch": "physical",
        "topics": [
          {
            "name": "Ionic and covalent bonding",
            "subtopics": [
              "Lewis symbols and structures",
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
              "Bond order and magnetic behaviour",
              "Bond length and bond energy"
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
        "classLevel": "11",
        "branch": "physical",
        "topics": [
          {
            "name": "Thermodynamic foundations",
            "subtopics": [
              "System, surroundings and types of systems",
              "State and path functions",
              "Intensive and extensive properties",
              "Internal energy, heat and work"
            ]
          },
          {
            "name": "First law and enthalpy",
            "subtopics": [
              "First law and sign conventions",
              "Enthalpy and enthalpy changes",
              "Heat capacity",
              "Enthalpy of formation and combustion",
              "Enthalpies of atomization, hydration, ionisation and solution",
              "Bond enthalpy and phase transitions",
              "Hess's law"
            ]
          },
          {
            "name": "Entropy and spontaneity",
            "subtopics": [
              "Entropy and second law",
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
        "classLevel": "11",
        "branch": "physical",
        "topics": [
          {
            "name": "Chemical equilibrium",
            "subtopics": [
              "Reversible reactions and dynamic equilibrium",
              "Law of mass action",
              "Equilibrium constants Kc and Kp",
              "Reaction quotient",
              "Relationship between Kp and Kc",
              "Significance of ΔG and ΔG° in chemical equilibrium"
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
              "Common-ion effect and buffer solutions",
              "Salt hydrolysis",
              "Solubility product and precipitation"
            ]
          }
        ]
      },
      {
        "id": "C07",
        "name": "Redox Reactions",
        "classLevel": "11",
        "branch": "physical",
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
        "name": "p-Block Elements (Class 11 Mapping)",
        "classLevel": "11",
        "branch": "inorganic",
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
        "classLevel": "11",
        "branch": "organic",
        "topics": [
          {
            "name": "Purification",
            "subtopics": [
              "Crystallisation and sublimation",
              "Distillation and differential extraction",
              "Chromatography and its types"
            ]
          },
          {
            "name": "Qualitative analysis",
            "subtopics": [
              "Detection of nitrogen and sulphur",
              "Detection of halogens",
              "Detection of phosphorus, where prescribed"
            ]
          },
          {
            "name": "Quantitative analysis",
            "subtopics": [
              "Estimation of carbon and hydrogen",
              "Estimation of nitrogen",
              "Estimation of halogens, sulphur and phosphorus, where prescribed",
              "Empirical and molecular formula calculations"
            ]
          }
        ]
      },
      {
        "id": "C10",
        "name": "Some Basic Principles of Organic Chemistry (GOC)",
        "classLevel": "11",
        "branch": "organic",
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
              "Common and trivial names",
              "Structural isomerism",
              "Stereoisomerism and geometrical isomerism (foundation)"
            ]
          },
          {
            "name": "Bond fission and intermediates",
            "subtopics": [
              "Homolytic and heterolytic fission",
              "Free radicals, carbocations and carbanions",
              "Stability of reaction intermediates"
            ]
          },
          {
            "name": "Electronic effects",
            "subtopics": [
              "Inductive and electromeric effects",
              "Resonance/mesomeric effect",
              "Hyperconjugation",
              "Applications to stability and reactivity"
            ]
          },
          {
            "name": "Reaction mechanisms",
            "subtopics": [
              "Electrophiles and nucleophiles",
              "Substitution, addition and elimination",
              "Rearrangement reactions",
              "Basic reaction-mechanism notation"
            ]
          }
        ]
      },
      {
        "id": "C11",
        "name": "Hydrocarbons",
        "classLevel": "11",
        "branch": "organic",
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
              "Acidic character and addition reactions"
            ]
          },
          {
            "name": "Aromatic hydrocarbons",
            "subtopics": [
              "Benzene structure and resonance",
              "Aromaticity (foundation)",
              "Electrophilic substitution",
              "Nitration and halogenation",
              "Friedel-Crafts alkylation and acylation",
              "Directive influence of substituents"
            ]
          }
        ]
      },
      {
        "id": "C12",
        "name": "Solutions",
        "classLevel": "12",
        "branch": "physical",
        "topics": [
          {
            "name": "Concentration terms",
            "subtopics": [
              "Mass percentage and volume percentage",
              "Mole fraction",
              "Molarity and molality",
              "Parts per million"
            ]
          },
          {
            "name": "Solubility and vapour pressure",
            "subtopics": [
              "Solubility of solids and gases in liquids",
              "Henry's law",
              "Vapour pressure of liquid solutions",
              "Raoult's law",
              "Ideal and non-ideal solutions",
              "Positive and negative deviations"
            ]
          },
          {
            "name": "Colligative properties",
            "subtopics": [
              "Relative lowering of vapour pressure",
              "Elevation of boiling point",
              "Depression of freezing point",
              "Osmotic pressure",
              "Molecular mass determination",
              "Abnormal molar mass and van't Hoff factor"
            ]
          }
        ]
      },
      {
        "id": "C13",
        "name": "Electrochemistry",
        "classLevel": "12",
        "branch": "physical",
        "topics": [
          {
            "name": "Electrochemical cells",
            "subtopics": [
              "Electrochemical and electrolytic cells",
              "Galvanic cells",
              "Electrode and standard electrode potential",
              "Cell EMF and Nernst equation",
              "Relation between cell potential and Gibbs energy"
            ]
          },
          {
            "name": "Conductance",
            "subtopics": [
              "Conductance and conductivity",
              "Molar conductivity and variation with concentration",
              "Kohlrausch's law",
              "Electrolysis and Faraday's laws"
            ]
          },
          {
            "name": "Batteries and corrosion",
            "subtopics": [
              "Primary and secondary cells",
              "Fuel cells (where prescribed)",
              "Corrosion and prevention"
            ]
          }
        ]
      },
      {
        "id": "C14",
        "name": "Chemical Kinetics",
        "classLevel": "12",
        "branch": "physical",
        "topics": [
          {
            "name": "Reaction rates",
            "subtopics": [
              "Average and instantaneous rates",
              "Factors affecting reaction rate",
              "Rate law and rate constant",
              "Order and molecularity",
              "Units of rate constant"
            ]
          },
          {
            "name": "Integrated rate equations",
            "subtopics": [
              "Zero- and first-order reactions",
              "Half-life",
              "Temperature dependence",
              "Arrhenius equation and activation energy",
              "Collision theory (foundation)"
            ]
          }
        ]
      },
      {
        "id": "C15",
        "name": "d- and f-Block Elements",
        "classLevel": "12",
        "branch": "inorganic",
        "topics": [
          {
            "name": "Transition elements",
            "subtopics": [
              "Position and electronic configuration",
              "General properties and oxidation states",
              "Colour and magnetic properties",
              "Catalytic behaviour and complex formation",
              "Alloy formation and interstitial compounds"
            ]
          },
          {
            "name": "Important compounds and trends",
            "subtopics": [
              "Potassium dichromate",
              "Potassium permanganate",
              "Lanthanoids and lanthanoid contraction",
              "Actinoids and their general properties",
              "Comparison of lanthanoids and actinoids"
            ]
          }
        ]
      },
      {
        "id": "C16",
        "name": "Coordination Compounds",
        "classLevel": "12",
        "branch": "inorganic",
        "topics": [
          {
            "name": "Basic concepts and nomenclature",
            "subtopics": [
              "Ligands and coordination number",
              "Denticity and chelation",
              "Coordination sphere and oxidation number",
              "IUPAC nomenclature",
              "Isomerism in coordination compounds"
            ]
          },
          {
            "name": "Bonding and properties",
            "subtopics": [
              "Werner's theory",
              "Valence bond theory",
              "Crystal field theory (as prescribed)",
              "Colour and magnetic properties",
              "Stability and applications"
            ]
          }
        ]
      },
      {
        "id": "C17",
        "name": "Haloalkanes and Haloarenes",
        "classLevel": "12",
        "branch": "organic",
        "topics": [
          {
            "name": "Haloalkanes",
            "subtopics": [
              "Classification and nomenclature",
              "Carbon-halogen bond",
              "Preparation and physical properties",
              "Nucleophilic substitution",
              "SN1 and SN2 mechanisms",
              "Elimination reactions",
              "Uses and environmental effects"
            ]
          },
          {
            "name": "Haloarenes",
            "subtopics": [
              "Structure and reactivity",
              "Electrophilic substitution",
              "Nucleophilic substitution and directing effects",
              "Uses and environmental effects"
            ]
          }
        ]
      },
      {
        "id": "C18",
        "name": "Alcohols, Phenols and Ethers",
        "classLevel": "12",
        "branch": "organic",
        "topics": [
          {
            "name": "Alcohols",
            "subtopics": [
              "Classification and nomenclature",
              "Preparation and physical properties",
              "Chemical reactions",
              "Mechanism of dehydration of alcohols",
              "Primary, secondary and tertiary alcohols",
              "Identification and uses"
            ]
          },
          {
            "name": "Phenols",
            "subtopics": [
              "Preparation and properties",
              "Acidic character",
              "Electrophilic substitution",
              "Important reactions and uses",
              "Reimer-Tiemann reaction"
            ]
          },
          {
            "name": "Ethers",
            "subtopics": [
              "Nomenclature and structure",
              "Preparation and properties",
              "Cleavage of ethers"
            ]
          }
        ]
      },
      {
        "id": "C19",
        "name": "Aldehydes, Ketones and Carboxylic Acids",
        "classLevel": "12",
        "branch": "organic",
        "topics": [
          {
            "name": "Aldehydes and ketones",
            "subtopics": [
              "Nomenclature and structure",
              "Preparation and physical properties",
              "Nucleophilic addition",
              "Oxidation and reduction",
              "Aldol condensation",
              "Grignard reagent",
              "Wolff-Kishner and Clemmensen reductions",
              "Cannizzaro and haloform reactions",
              "Distinguishing tests"
            ]
          },
          {
            "name": "Carboxylic acids",
            "subtopics": [
              "Nomenclature and structure",
              "Preparation and properties",
              "Acidic strength and factors affecting it",
              "Reactions and uses"
            ]
          }
        ]
      },
      {
        "id": "C20",
        "name": "Amines",
        "classLevel": "12",
        "branch": "organic",
        "topics": [
          {
            "name": "Classification and structure",
            "subtopics": [
              "Classification and nomenclature",
              "Structure and basic character",
              "Factors affecting basicity"
            ]
          },
          {
            "name": "Preparation and reactions",
            "subtopics": [
              "Preparation and properties of amines",
              "Reactions of primary, secondary and tertiary amines",
              "Diazonium salts and coupling reactions",
              "Uses"
            ]
          }
        ]
      },
      {
        "id": "C21",
        "name": "Biomolecules",
        "classLevel": "12",
        "branch": "organic",
        "topics": [
          {
            "name": "Carbohydrates",
            "subtopics": [
              "Classification",
              "Glucose and fructose",
              "Disaccharides and polysaccharides"
            ]
          },
          {
            "name": "Proteins and enzymes",
            "subtopics": [
              "Amino acids and peptide bond",
              "Primary and higher-order structure (overview)",
              "Denaturation",
              "Enzymes"
            ]
          },
          {
            "name": "Other biomolecules",
            "subtopics": [
              "Vitamins",
              "Nucleic acids: DNA and RNA",
              "Hormones (overview, where prescribed)"
            ]
          }
        ]
      },
      {
        "id": "C22",
        "name": "Principles Related to Practical Chemistry",
        "classLevel": "12",
        "branch": "mixed",
        "topics": [
          {
            "name": "Detection and analysis",
            "subtopics": [
              "Detection of functional groups",
              "Detection of extra elements in organic compounds",
              "Principles of titrimetric analysis",
              "Salt analysis principles and prescribed ions"
            ]
          },
          {
            "name": "Preparations and experiments",
            "subtopics": [
              "Prescribed inorganic compound preparations",
              "Prescribed organic compound preparations",
              "Principles behind listed practical experiments",
              "Chemical tests and observations explicitly listed by NTA"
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
        "classLevel": "11",
        "topics": [
          {
            "name": "Set concepts",
            "subtopics": [
              "Representation of sets",
              "Empty, finite and infinite sets",
              "Equal and equivalent sets",
              "Subsets, power sets and universal set"
            ]
          },
          {
            "name": "Set operations",
            "subtopics": [
              "Union, intersection, difference and complement",
              "Disjoint sets and Venn diagrams",
              "Commutative, associative and distributive laws",
              "De Morgan's laws"
            ]
          }
        ]
      },
      {
        "id": "M02",
        "name": "Relations and Functions (Foundations)",
        "classLevel": "11",
        "topics": [
          {
            "name": "Cartesian products and relations",
            "subtopics": [
              "Ordered pairs and Cartesian product",
              "Relations and their representation",
              "Domain, codomain and range",
              "Reflexive, symmetric and transitive relations",
              "Equivalence relations (foundation)"
            ]
          },
          {
            "name": "Functions",
            "subtopics": [
              "Domain, codomain and range",
              "One-one, many-one, into and onto functions",
              "Bijective functions",
              "Composition and inverse functions",
              "Graphs of elementary functions"
            ]
          }
        ]
      },
      {
        "id": "M03",
        "name": "Trigonometric Functions",
        "classLevel": "11",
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
            "name": "Ratios and identities",
            "subtopics": [
              "Six trigonometric functions and quadrant signs",
              "Fundamental identities",
              "Compound-angle formulae",
              "Multiple- and submultiple-angle formulae",
              "Transformation identities"
            ]
          },
          {
            "name": "Equations and graphs",
            "subtopics": [
              "Domains, ranges, periodicity and parity",
              "Graphs of trigonometric functions",
              "General and principal solutions",
              "Inverse trigonometric functions: principal branches, domains and ranges (foundation)"
            ]
          }
        ]
      },
      {
        "id": "M04",
        "name": "Complex Numbers and Quadratic Equations",
        "classLevel": "11",
        "topics": [
          {
            "name": "Complex numbers",
            "subtopics": [
              "Imaginary unit and standard form",
              "Real and imaginary parts",
              "Equality and algebra of complex numbers",
              "Conjugate and modulus",
              "Argument and polar form",
              "Argand plane and geometric interpretation"
            ]
          },
          {
            "name": "Quadratic equations",
            "subtopics": [
              "Roots and discriminant",
              "Nature of roots",
              "Relations between roots and coefficients",
              "Formation of quadratic equations",
              "Quadratic equations with complex roots"
            ]
          }
        ]
      },
      {
        "id": "M06",
        "name": "Permutations and Combinations",
        "classLevel": "11",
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
              "Arrangements with repeated objects",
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
        "classLevel": "11",
        "topics": [
          {
            "name": "Binomial expansion",
            "subtopics": [
              "Binomial theorem for positive integral index",
              "General term and middle term",
              "Binomial coefficients",
              "Properties of coefficients"
            ]
          },
          {
            "name": "Applications",
            "subtopics": [
              "Finding a specified term",
              "Finding coefficients",
              "Simple approximations (foundation)"
            ]
          }
        ]
      },
      {
        "id": "M08",
        "name": "Sequences and Series",
        "classLevel": "11",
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
              "Common difference and nth term",
              "Sum of n terms",
              "Arithmetic mean"
            ]
          },
          {
            "name": "Geometric progression",
            "subtopics": [
              "Common ratio and nth term",
              "Sum of n terms",
              "Geometric mean"
            ]
          },
          {
            "name": "Special series",
            "subtopics": [
              "Relationship between AM and GM",
              "Sum of natural numbers, squares and cubes"
            ]
          }
        ]
      },
      {
        "id": "M09",
        "name": "Straight Lines",
        "classLevel": "11",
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
              "Slope-intercept and point-slope forms",
              "Two-point, intercept and normal forms",
              "General equation of a line"
            ]
          },
          {
            "name": "Lines and distances",
            "subtopics": [
              "Angle between two lines",
              "Parallel and perpendicular conditions",
              "Intersection of lines",
              "Conditions for concurrence of three lines",
              "Distance of a point from a line",
              "Distance between parallel lines"
            ]
          },
          {
            "name": "Triangle centres",
            "subtopics": [
              "Centroid, orthocentre and circumcentre"
            ]
          }
        ]
      },
      {
        "id": "M10",
        "name": "Conic Sections",
        "classLevel": "11",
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
              "Circle with diameter endpoints given",
              "Points of intersection of a line and a circle"
            ]
          },
          {
            "name": "Parabola",
            "subtopics": [
              "Standard equations",
              "Focus, directrix, vertex and axis",
              "Latus rectum and basic properties"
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
              "Foci, vertices and axes",
              "Eccentricity and asymptotes (foundation)"
            ]
          }
        ]
      },
      {
        "id": "M11",
        "name": "Introduction to Three-Dimensional Geometry",
        "classLevel": "11",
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
              "Distance, section and midpoint formulae"
            ]
          }
        ]
      },
      {
        "id": "M12",
        "name": "Limits and Derivatives (Class 11 Foundation)",
        "classLevel": "11",
        "topics": [
          {
            "name": "Limits",
            "subtopics": [
              "Meaning and existence of a limit",
              "Left-hand and right-hand limits",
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
        "classLevel": "11",
        "topics": [
          {
            "name": "Central tendency",
            "subtopics": [
              "Mean, median and mode",
              "Grouped and ungrouped data"
            ]
          },
          {
            "name": "Dispersion",
            "subtopics": [
              "Range and mean deviation",
              "Variance and standard deviation",
              "Interpretation and comparison of data"
            ]
          }
        ]
      },
      {
        "id": "M14",
        "name": "Probability (Foundations)",
        "classLevel": "11",
        "topics": [
          {
            "name": "Basic probability",
            "subtopics": [
              "Random experiments, outcomes and sample space",
              "Events and types of events",
              "Probability of an event"
            ]
          },
          {
            "name": "Basic rules",
            "subtopics": [
              "Complementary and mutually exclusive events",
              "Addition rule",
              "Elementary counting-based probability"
            ]
          }
        ]
      },
      {
        "id": "M15",
        "name": "Relations and Functions",
        "classLevel": "12",
        "topics": [
          {
            "name": "Relations",
            "subtopics": [
              "Types of relations",
              "Equivalence relations and equivalence classes (foundation)"
            ]
          },
          {
            "name": "Functions",
            "subtopics": [
              "One-one and onto functions",
              "Composite and invertible functions",
              "Inverse of a function",
              "Domain and range"
            ]
          },
          {
            "name": "Inverse trigonometric functions",
            "subtopics": [
              "Definition and principal value branches",
              "Domains and ranges",
              "Graphs, properties and elementary identities"
            ]
          }
        ]
      },
      {
        "id": "M16",
        "name": "Matrices",
        "classLevel": "12",
        "topics": [
          {
            "name": "Matrix basics",
            "subtopics": [
              "Definition and order",
              "Types and equality of matrices",
              "Zero and identity matrices",
              "Transpose"
            ]
          },
          {
            "name": "Matrix operations",
            "subtopics": [
              "Addition and scalar multiplication",
              "Multiplication of matrices",
              "Properties of matrix multiplication",
              "Symmetric and skew-symmetric matrices"
            ]
          },
          {
            "name": "Invertibility",
            "subtopics": [
              "Invertible matrices",
              "Inverse of a matrix",
              "Elementary transformations (as prescribed)"
            ]
          }
        ]
      },
      {
        "id": "M17",
        "name": "Determinants",
        "classLevel": "12",
        "topics": [
          {
            "name": "Determinant concepts",
            "subtopics": [
              "Determinants of square matrices",
              "Minors and cofactors",
              "Properties of determinants",
              "Area of a triangle using determinants"
            ]
          },
          {
            "name": "Applications",
            "subtopics": [
              "Adjoint and inverse of a matrix",
              "Solving linear equations using matrices",
              "Consistency and uniqueness (where prescribed)"
            ]
          }
        ]
      },
      {
        "id": "M18",
        "name": "Continuity and Differentiability",
        "classLevel": "12",
        "topics": [
          {
            "name": "Limits and continuity",
            "subtopics": [
              "Continuity at a point and on an interval",
              "Algebra of continuous functions",
              "Types of discontinuity (foundation)"
            ]
          },
          {
            "name": "Differentiability",
            "subtopics": [
              "Derivative and rate of change",
              "Differentiability and continuity",
              "Derivatives of composite functions",
              "Chain rule and implicit differentiation",
              "Logarithmic differentiation",
              "Derivatives of inverse trigonometric functions",
              "Second-order derivatives",
              "Rolle's theorem and Lagrange's mean value theorem (where prescribed)"
            ]
          }
        ]
      },
      {
        "id": "M19",
        "name": "Applications of Derivatives",
        "classLevel": "12",
        "topics": [
          {
            "name": "Rate of change",
            "subtopics": [
              "Related rates",
              "Increasing and decreasing functions"
            ]
          },
          {
            "name": "Tangents and normals",
            "subtopics": [
              "Equations of tangents and normals",
              "Approximation using derivatives (foundation)"
            ]
          },
          {
            "name": "Maxima and minima",
            "subtopics": [
              "Local and absolute extrema",
              "First and second derivative tests",
              "Optimisation problems"
            ]
          }
        ]
      },
      {
        "id": "M20",
        "name": "Integral Calculus",
        "classLevel": "12",
        "topics": [
          {
            "name": "Indefinite integration",
            "subtopics": [
              "Integration as inverse of differentiation",
              "Standard integrals",
              "Substitution",
              "Integration by parts",
              "Partial fractions",
              "Trigonometric integrals"
            ]
          },
          {
            "name": "Definite integration",
            "subtopics": [
              "Definite integral as limit of a sum",
              "Properties of definite integrals",
              "Fundamental theorem of calculus",
              "Evaluation using standard methods"
            ]
          },
          {
            "name": "Applications",
            "subtopics": [
              "Area under a curve",
              "Area between curves",
              "Areas bounded by lines and standard curves"
            ]
          }
        ]
      },
      {
        "id": "M21",
        "name": "Differential Equations",
        "classLevel": "12",
        "topics": [
          {
            "name": "Basic concepts",
            "subtopics": [
              "Order and degree",
              "Formation of differential equations",
              "General and particular solutions"
            ]
          },
          {
            "name": "First-order equations",
            "subtopics": [
              "Separation of variables",
              "Homogeneous differential equations",
              "Linear differential equations",
              "Initial-value problems (foundation)"
            ]
          }
        ]
      },
      {
        "id": "M22",
        "name": "Vector Algebra",
        "classLevel": "12",
        "topics": [
          {
            "name": "Vectors",
            "subtopics": [
              "Scalars and vectors",
              "Magnitude, direction and unit vectors",
              "Components and direction cosines",
              "Addition and scalar multiplication"
            ]
          },
          {
            "name": "Products",
            "subtopics": [
              "Scalar (dot) product",
              "Vector (cross) product",
              "Geometrical interpretation",
              "Applications to angles, areas and projections"
            ]
          }
        ]
      },
      {
        "id": "M23",
        "name": "Three-Dimensional Geometry",
        "classLevel": "12",
        "topics": [
          {
            "name": "Lines in space",
            "subtopics": [
              "Direction ratios and direction cosines",
              "Equation of a line in vector and Cartesian forms",
              "Angle between two lines",
              "Shortest distance between skew lines (where prescribed)"
            ]
          },
          {
            "name": "Planes",
            "subtopics": [
              "Equation of a plane and normal vector",
              "Intercepts and distances",
              "Angle between planes",
              "Angle between a line and a plane",
              "Distance of a point from a plane"
            ]
          }
        ]
      },
      {
        "id": "M24",
        "name": "Probability",
        "classLevel": "12",
        "topics": [
          {
            "name": "Conditional probability",
            "subtopics": [
              "Conditional probability",
              "Multiplication theorem",
              "Independent events"
            ]
          },
          {
            "name": "Bayes' theorem and distributions",
            "subtopics": [
              "Bayes' theorem",
              "Random variables (foundation)",
              "Probability distributions",
              "Mean of a random variable (where prescribed)"
            ]
          }
        ]
      }
    ]
  }
];
