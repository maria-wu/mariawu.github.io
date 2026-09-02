---
layout: homepage
---

## About Me

I am a bioinformatics scientist working at the intersection of the wet lab and the command line. I am completing an M.S. in Bioinformatics at **Johns Hopkins University** (2026), where I also build single-cell RNA-seq pipelines and interactive analysis tools in [Dr. Joanna Melia's lab](https://www.hopkinsmedicine.org/) at the School of Medicine.

Before that, I spent two years at **Becton Dickinson** developing and validating product-grade molecular assays, including the Respiratory Viral Panel for the BD MAX platform. There I invented a clustering-based algorithm for rapid primer design and validated it at the bench, improving cross-strain sensitivity by at least 20% for the PanCoronavirus assay while reducing reliance on degenerate primers — the computational design and the experimental confirmation were both mine.

I am equally comfortable running the assay and analyzing what comes out of it. My résumé is available [here](assets/files/Maria_Wu_Resume.pdf).

## Research Interests

- **Computational Biology:** single-cell RNA-seq, statistical genomics, differential expression, co-expression networks
- **Microbiome & Metagenomics:** NGS analysis and scalable computational pipelines
- **Assay Development:** multiplexed RT-PCR, oligonucleotide and primer design, biosensors

## Experience

**Bioinformatics Researcher** · Johns Hopkins School of Medicine, Dr. Joanna Melia Lab · Baltimore, MD
<br><em style="font-size:0.9rem;">Sept. 2024 – Present</em>

- Analyze single-cell RNA-seq atlases (Pan-GI Atlas, HuBMAP) covering ~200K cells and 15+ intestinal epithelial cell types to characterize SLC transporter co-expression, using scanpy, AnnData, and Leiden clustering.
- Build statistical pipelines in Python and R: cell-type-specific Spearman correlation networks with permutation-based FDR correction, and pseudobulk DESeq2 differential expression comparing healthy and diseased tissue.
- Develop an interactive React/Vite platform (canvas-based UMAP, Plotly heatmaps, Cytoscape.js network graphs) so collaborators can explore results across 15+ cell types without writing code.
- Integrate proteomic data and transcription factor binding annotations to assign functional context to orphan SLC transporters, generating prioritized hypotheses for experimental follow-up.

**R&D Scientist II, Molecular Assays** · Becton Dickinson (BD) · Sparks Glencoe, MD
<br><em style="font-size:0.9rem;">Aug. 2021 – Aug. 2023</em>

- Developed and validated the Respiratory Viral Panel (RVP) for the BD MAX platform — a multiplexed RT-PCR assay detecting influenza A, influenza B, SARS-CoV-2, and RSV — from oligonucleotide design through manufacturing protocol validation.
- Invented and implemented a clustering algorithm for rapid primer design, then validated it at the bench: cross-strain sensitivity improved by at least 20% for the PanCoronavirus assay while reducing reliance on degenerate primers.
- Diagnosed and resolved a protease contamination failure in RVP, tracing root cause and driving process improvements adopted across multiple assay panels.
- Optimized assay sensitivity for human coronaviruses and contributed to the RVP plus PanCoronavirus panel, extending detection to SARS, MERS, and additional hCoVs.
- Benchmarked alternative computational methods for oligo design against empirical assay performance, uncovering hCoV detection limits not visible *in silico*.

**Biosensor Scientist** · Eccrine Systems, Inc. · Cincinnati, OH
<br><em style="font-size:0.9rem;">Oct. 2018 – Feb. 2020</em>

- Performed label-free affinity characterization of aptamer-functionalized electrochemical sensors: titrated target analyte across a concentration series, measured voltammetric response, and processed the data into concentration-response curves.
- Led project design and execution of electrochemical experiments to develop a low-volume, label-free sweat biosensor for non-invasive monitoring of drug metabolization.
- Coordinated cross-functional collaborations across sensors, manufacturing, physiology, and device integration teams, translating assay results into design decisions.

**Earlier research** — Process Chemistry Intern at *Biogen Idec*; Dean's Research Fellow at *Yale University* (Molecular Biophysics & Biochemistry); Student Researcher at the *University of Pittsburgh* (Computational & Systems Biology) and the *University of Kentucky* (Chemistry).

## Education

- **Johns Hopkins University** — M.S. in Bioinformatics, May 2026 · GPA 4.0 / 4.0
- **Yale University** — B.A. in Chemistry
- **Nanjing University** — Chinese Language Studies

{% include_relative _includes/publications.md %}

{% include_relative _includes/skills.md %}

## Tass

[Tass weight tracker](tass.html)
