# secure-lab
Practical 11 - Secure Examination Result Entry
# Secure Examination Result Entry System

**Practical 11 – Secure Software Design**

## 1. Case Study: University of Iowa Grade Hacking Incident

This project is based on the University of Iowa Grade Hacking Incident, in which a former student obtained professors' login credentials through a keylogger and used them to access the university's ICON system and change students' grades.

This incident highlights the importance of protecting teacher credentials, controlling access to examination systems, and preventing unauthorized changes to academic records.

## 2. Project Introduction

The Secure Examination Result Entry System is a defensive software project designed in the context of this case study. It demonstrates how secure coding techniques can help protect an examination result system from unauthorized access, invalid marks, and unsafe data handling.

## 3. Main Security Features

- Teacher authorization before entering marks.
- Validation of examination marks.
- Prevention of unauthorized result changes.
- SQL Injection prevention through parameterized queries.
- HTML output encoding to reduce XSS risks.
- Secure error handling.
- Automatic total and grade calculation.

## 4. Marks Distribution

| Examination | Maximum Marks |
|---|---:|
| Sessional | 25 |
| Mid-Term | 25 |
| Final | 50 |
| **Total** | **100** |

## 5. Defensive Coding Techniques

1. Input Validation
2. Input Sanitization
3. Output Encoding
4. Parameterized Queries
5. Secure Error Handling
6. Fail-Safe Defaults
7. Least Privilege

## 6. Tools Used

- JavaScript
- Jest – Unit Testing
- Semgrep – Static Security Analysis
- SonarQube – Code Quality and Security Analysis
- Git and GitHub – Version Control
- GitHub CodeQL – Security Analysis

## 7. Testing and Analysis Results

| Tool / Metric | Result |
|---|---|
| Jest Tests | 35 Passed |
| Statement Coverage | 100% |
| Branch Coverage | 97.72% |
| Function Coverage | 100% |
| Line Coverage | 100% |
| Semgrep | 0 Findings |
| SonarQube Quality Gate | Passed |
| SonarQube Security | A |
| SonarQube Reliability | A |
| SonarQube Maintainability | A |
| GitHub Code Scanning | All Alerts Resolved |

**Note:** SonarQube reported 0.0% coverage because the Jest coverage report was not imported into SonarQube.

## 8. Project Files

- `results.js` – Secure result processing.
- `unsafe.js` – Unsafe implementation for comparison.
- `results.test.js` – Jest test cases.
- `rules.yml` – Semgrep rules.
- `sonar-project.properties` – SonarQube configuration.

## 9. Conclusion

The University of Iowa Grade Hacking Incident demonstrates the risks of compromised credentials and unauthorized access to academic systems. This project applies defensive coding techniques and security testing tools to demonstrate ways of improving the protection, integrity, and reliability of examination result systems.