# Vulnerable Road Users in Australia
## An Interactive Analysis of Road Crash Hospitalisations & Healthcare Burden (2011–2021)

**COS30045 – Data Visualisation | Team H&M | Fall Semester 2026**  
**Swinburne University of Technology**

[![Live Website](https://img.shields.io/badge/Live%20Website-Visit%20Project-blue)](https://vru-australia.vercel.app)

An interactive data visualisation project examining hospitalised road injuries across Australia from 2011 to 2021. The project investigates temporal trends, demographic differences and healthcare burden among vulnerable road users and other road-user groups.

---

## 1. Project Overview

Road traffic injuries remain an important public health and urban planning issue. While vehicle safety systems provide protection for people travelling inside cars, pedestrians, pedal cyclists and motorcyclists have less external physical protection and may experience substantial consequences when involved in road crashes.

This project uses the Australian national hospitalised injury data published by the **Bureau of Infrastructure and Transport Research Economics (BITRE)** to examine the scale and distribution of hospitalised road injuries and their associated healthcare burden.

Rather than presenting isolated statistics, the project uses a guided interactive data story to help users understand who is affected, how patterns have changed over time, and how hospital-care requirements differ across road-user groups.

### Big Idea

**Who carries the greatest burden of road-related hospitalisations in Australia, and which vulnerable road-user groups warrant greater priority in road safety planning?**

### Target Audience

- **Primary audience:** State and Territory road safety policy planners.
- **Secondary audience:** Road safety advocacy organisations.

### Project Deliverables

1. An interactive website built with HTML, CSS and JavaScript using D3.js.
2. A KNIME workflow for the core national data-processing and analytical pipeline.
3. Supplementary Python processing scripts and analytical datasets.
4. A Visualisation Design Book documenting the data, design rationale, implementation and limitations.

---

## 2. Research Questions

The project is organised around three connected research questions.

### RQ1 – Temporal Trends (2011–2021)

How have hospitalised road injury patterns and year-on-year changes evolved across road-user groups?

The analysis examines annual case counts and year-on-year changes while acknowledging documented reporting breaks in Victoria (2012) and New South Wales (2017).

### RQ2 – Demographic Differences

Which age and sex groups experience the greatest burden of hospitalised injuries within each road-user category?

The analysis explores demographic distributions and population-based hospitalisation rates to provide additional context for interpreting differences between groups.

### RQ3 – Healthcare Burden

How does healthcare burden differ between vulnerable road users and other road-user groups?

The analysis compares hospital bed days, average bed days per case and recorded in-hospital fatality measures.

---

## 3. Live Website

**Website:** 

Vercel: https://vru-australia.vercel.app

Mercury: https://mercury.swin.edu.au/cos30045/s104775470/VRU/

The website is organised into five main sections.

| Section | Purpose |
|---|---|
| **Overview** | Introduces the scale of hospitalisations through KPI cards, annual trends, monthly distribution and state-level comparisons. |
| **Demographics** | Explores age and sex distributions, demographic differences and road-user-to-counterparty relationships. |
| **Burden** | Examines healthcare burden through hospital-care duration, age severity, bed-day shares and remoteness comparisons. |
| **Explorer** | Allows users to inspect aggregated outcomes for selected road-user and demographic profiles. |
| **Method** | Explains data sources, processing, definitions, validation information, limitations and design rationale. |

The navigation allows users to move directly between sections. The first three sections address the core research questions, while Explorer supports further investigation and Method provides transparency about the underlying evidence.

---

## 4. Data Sources

The primary source is the **National Hospitalised Injury Data (2011–2021)** published by BITRE.

**Primary data publisher:**  
Bureau of Infrastructure and Transport Research Economics (BITRE), Australian Government.

**Main source:**  
https://www.bitre.gov.au/publications/ongoing/hospitalised-injury

### Primary Dataset

The national hospitalised injury workbook contains 117,919 aggregated records across 13 attributes in its raw worksheet.

The data includes dimensions and measures such as:

- Calendar year and month
- ABS remoteness area
- Cause of injury
- Age group and sex
- Road user and counterparty
- Number of cases
- Bed days
- Recorded in-hospital deaths

Each record represents an aggregated cohort rather than an individual patient.

### Supplementary Data Sources

Additional datasets support the website's extended analytical views:

- BITRE state and territory hospitalised injury publication.
- Australian Bureau of Statistics (ABS) estimated resident population data.
- Australian state and territory geographical boundaries (GeoJSON).
- BITRE hospitalised injury data dictionary.

The supplementary datasets provide additional context for counterparty, remoteness, monthly, age-severity, state-level and population-based analyses.

---

## 5. Data Processing and Analytical Pipeline

The project uses a hybrid **KNIME–Python processing pipeline**.

### 5.1 Core KNIME Workflow

The KNIME workflow handles the main national data preparation and analytical branches.

The core processing stages include:

1. **Initial data examination:** Inspect the raw dataset, column types, record structure and missing values.
2. **Data preparation:** Select relevant attributes and exclude records where the road-user category is `Not applicable` or `Other or unknown`.
3. **Feature engineering:** Assign broad road-user categories, including Vulnerable Road Users (VRUs), car occupants and other road users.
4. **Aggregation and analysis:** Produce the temporal, demographic and healthcare-burden datasets.
5. **Population-based analysis:** Incorporate population data to calculate hospitalisation rates.
6. **Export:** Write the analytical outputs to CSV files for further use by the website.

The cleaned national input used for the core analysis contains 82,954 rows, representing 406,646 hospitalised cases.

### 5.2 Core Analytical Outputs

| Output | Description |
|---|---|
| `q1_temporal_trends.csv` | Annual hospitalisation trends and year-on-year changes. |
| `q2_demographics.csv` | Hospitalised cases by age group, sex and road-user category. |
| `q2_population_based_hospitalisation_rate.csv` | Population-based hospitalisation rate analysis. |
| `q3_healthcare_burden.csv` | Hospitalisation cases, bed days and recorded deaths by road-user category. |

### 5.3 Supplementary Python Processing

Python is used to generate supplementary national aggregations for the website.

The supplementary processing script is maintained in the separate `web` branch at:

`web/scripts/build_extra_datasets.py`

Switch to the `web` branch to access the website source code and this script.

It produces:

| Dataset | Analytical purpose |
|---|---|
| `q4_counterparty.csv` | Examines road-user and counterparty relationships. |
| `q5_remoteness.csv` | Compares hospitalisations across ABS remoteness areas. |
| `q6_month.csv` | Examines monthly hospitalisation patterns. |
| `q8_age_severity.csv` | Supports age-related severity analysis. |

Additional datasets include:

- `q7_state.csv` – State and territory hospitalisation data.
- `q9_state_population.csv` – State-level population data used for population-based comparisons.

The website also uses geographical boundary data stored in `data/geo/`.

### 5.4 Data Validation and Reconciliation

The core national analytical outputs retain the following totals:

| Measure | Total |
|---|---:|
| Hospitalised cases | 406,646 |
| Bed days | 1,981,281 |
| Recorded in-hospital deaths | 2,108 |

The supplementary datasets are used to extend the website's analytical coverage beyond the three core research questions.

---

## 6. Key Findings

The analysis highlights several important patterns in Australian road-user hospitalisations.

### 6.1 Increasing Pedal Cyclist Hospitalisations

Pedal cyclist hospitalisations increased by approximately **50.97% between 2011 and 2021**. The analysis also identifies a 14.12% increase in 2020, while car-driver cases declined by 9.61% in the same year.

### 6.2 Demographic Differences Among Road Users

Older pedestrians aged 65 and above account for approximately 23.1% of pedestrian hospitalisations. The 75+ age group alone represents 3,870 cases.

By comparison, the 40–64 age group records substantial case volumes among motorcyclists and pedal cyclists.

### 6.3 The Healthcare Burden Paradox

Pedestrians recorded fewer hospitalisation cases than car drivers but experienced a greater average hospital-care duration and recorded in-hospital fatality proportion.

| Measure | Pedestrians | Car drivers |
|---|---:|---:|
| Hospitalised cases | 29,093 | 135,733 |
| Average bed days per case | 9.01 | 4.54 |
| Recorded in-hospital fatality rate | 1.93% | 0.49% |

These findings demonstrate why hospitalisation volume alone is insufficient to describe the overall healthcare burden.

---

## 7. Repository Structure

The `main` branch contains the project's academic deliverables, analytical datasets and KNIME workflow. The interactive website source code is maintained separately in the `web` branch.

```text
Vulnerable-Road-Users-Project_COS30045_Team-H-M/
│
├── data/
│   ├── geo/
│   ├── .gitignore
│   ├── ABS_Population_2011_2021.csv
│   ├── First-Nations-hospitalised-injuries-2023.xlsx
│   ├── hospitalisation_injury_publication_sep2023.xlsx
│   ├── hospitalised-injury-data-dictionary-september-2023.pdf
│   ├── q1_temporal_trends.csv
│   ├── q2_demographics.csv
│   ├── q2_population_based_hospitalisation_rate.csv
│   ├── q3_healthcare_burden.csv
│   ├── q4_counterparty.csv
│   ├── q5_remoteness.csv
│   ├── q6_month.csv
│   ├── q7_state.csv
│   ├── q8_age_severity.csv
│   ├── q9_state_population.csv
│   └── state-and-territory-hospitalisation-injury-publication-2023.xlsx
│
├── docs/
│   └── Final Visualisation Design Book and Stand-up presentation files
│
├── knime/
│   ├── Group12_TeamH_M_VRU_Final.knwf
│   └── workflow_preview.png
│
└── README.md
```

### Website Source (`web` branch)

The website is maintained in the separate `web` branch. It contains the front-end source code and supporting development files:

```text
web/
├── css/
├── data/
├── development-notes/
│   └── GENAI_PROMPTS.md
├── js/
├── knime/
├── scripts/
├── README.md
└── index.html
```

The `web` branch is kept separate from `main` so the website implementation and its development notes remain distinct from the academic submission materials and KNIME documentation.

---

## 8. How to Run the Website Locally

The website is a static front-end project maintained in the separate `web` branch. The `main` branch contains the academic submission materials and KNIME workflow, not the website's HTML, CSS and JavaScript source files.

To run the website locally:

1. Clone or download the repository.
2. Open the project directory in a terminal.
3. Switch to the `web` branch:

```bash
git switch web
```

4. Start a local development server:

```bash
python3 -m http.server 8000
```

5. Open the following address in a web browser:

```text
http://localhost:8000
```

Running a local server allows the website to load its local CSV and geographical data resources correctly.

The deployed website is also available at:

https://vru-australia.vercel.app

---

## 9. Reproducing the Data Workflow

The KNIME workflow is provided in:

`knime/Group12_TeamH_M_VRU_Final.knwf`

To inspect the workflow:

1. Open KNIME Analytics Platform.
2. Import the `.knwf` workflow.
3. Review the data-reader configurations.
4. If a source file cannot be located, update its path to the corresponding file in the repository's `data/` directory or the relevant local source-data location.
5. Execute the required nodes in sequence.

The workflow is provided to document the analytical process. Local file-system paths may need to be configured when the project is opened on another computer.

The supplementary Python processing script is maintained in the `scripts/` directory of the separate `web` branch.

---

## 10. Data Limitations and Interpretation

The findings should be interpreted within the scope of the source data.

- **Aggregated records:** The source contains aggregated hospitalisation cohorts, not individual patient records. Hospitalisation cases should not be interpreted as unique individuals.
- **Reporting breaks:** Changes in reporting practices in Victoria (2012) and New South Wales (2017) affect the comparability of the national time series.
- **Suppressed values:** Small-cell values may be suppressed in the published source. The project does not attempt to reconstruct suppressed counts.
- **Recorded deaths:** Blank death values converted to zero during supplementary aggregation indicate the absence of a published count available for summation, not confirmation that no death occurred. Recorded death totals should therefore be interpreted as a lower-bound indicator.
- **State and national differences:** State-level and national datasets have different inclusion and suppression rules. Their totals are not expected to match exactly.
- **No exposure adjustment:** Population-based hospitalisation rates provide population context but do not measure crash risk per kilometre travelled or per trip.
- **Scope of hospital data:** The dataset does not represent every road crash or injury. It does not capture all minor injuries treated only in emergency departments or people who died at the scene without hospital admission.

These limitations are documented to ensure that visual patterns are not interpreted beyond what the underlying data can support.

---

## 11. Team Members and Contributions

**Team H&M**

| Member | Student ID | Main contributions |
|---|---|---|
| Vo Nguyen Minh | 105505636 / SWS01230 | Data processing and KNIME workflow, visualisation design, D3.js implementation. |
| Truong Viet Hung | 104775470 / SWS01012 | Analytical logic, visualisation design and quality assurance leadership. |

Both team members contributed to the development of the final project.

---

## 12. References

- Bureau of Infrastructure and Transport Research Economics (BITRE). *Hospitalised Injury Data*. Australian Government. https://www.bitre.gov.au/publications/ongoing/hospitalised-injury
- Australian Bureau of Statistics (ABS). *Estimated Resident Population and population statistics*. https://www.abs.gov.au/
- Infrastructure and Transport Ministers. (2021). *National Road Safety Strategy 2021–2030*.
- Knaflic, C. N. (2015). *Storytelling with Data: A Data Visualization Guide for Business Professionals*. Wiley.
- Munzner, T. (2014). *Visualization Analysis and Design*. CRC Press.
- Shneiderman, B. (1996). The Eyes Have It: A Task by Data Type Taxonomy for Information Visualizations. *Proceedings of the IEEE Symposium on Visual Languages*.

---

**COS30045 – Data Visualisation | Team H&M**  
Swinburne University of Technology | Fall Semester 2026
