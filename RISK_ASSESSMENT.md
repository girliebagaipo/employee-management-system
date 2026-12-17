# QUALITATIVE RISK ASSESSMENT PLAN
## Employee Management System (EMS)

**Course:** CS 313 – Information Assurance and Security  
**Assessment Method:** Qualitative Risk Assessment  
**Risk Model:** 5×5 Likelihood–Impact Matrix  
**Database:** Supabase PostgreSQL

---

## 1. Introduction and Purpose

This Qualitative Risk Assessment Plan identifies potential security risks affecting the Employee Management System (EMS). The system stores employee information and provides authentication, role-based access, employee record management, and administrative user management.

The purpose of this assessment is to identify important system assets, analyze possible threats and vulnerabilities, evaluate risk severity, and recommend appropriate security controls.

The assessment uses a 5×5 Likelihood–Impact Matrix to prioritize risks and guide security decisions.

## 2. Context and Asset Identification

The following assets are important to the confidentiality, integrity, and availability of the Employee Management System.

| Asset | Description | Security Importance |
|---|---|---|
| `ems-employees` table | Stores employee records, including names, email addresses, and phone numbers. | Protects employee information from unauthorized access or modification. |
| Employee email addresses | Personal employee information stored in the database. | Prevents unauthorized disclosure and misuse. |
| Employee phone numbers | Sensitive personal information stored in encrypted form. | Protects employee privacy. |
| `ems-users` table | Stores application user profiles, roles, and administrator privileges. | Prevents unauthorized privilege changes. |
| Login and Authentication | Handles user login, logout, and authentication sessions. | Prevents unauthorized system access. |
| Role-Based Access Control | Determines which pages and employee information users can access. | Enforces separation of administrative and regular-user privileges. |
| Supabase REST API | Provides application access to database operations. | Protects database operations and information. |
| Phone Encryption Mechanism | Protects phone numbers before database insertion and updates. | Reduces exposure of personal information if database records are accessed without authorization. |
| Employee Management Interface | Allows authorized users to add, view, and update employee records. | Maintains accurate and valid employee information. |

## 3. Threat and Vulnerability Analysis

| Asset | Potential Threat | Vulnerability |
|---|---|---|
| Employee records | Unauthorized disclosure of employee information. | Improper database access permissions or insufficient access restrictions. |
| Email addresses | Exposure or misuse of employee email addresses. | Unauthorized access to employee information. |
| Phone numbers | Disclosure of employee phone numbers. | Improper encryption implementation or exposure of encryption keys. |
| User accounts | Unauthorized account access. | Weak passwords, stolen credentials, or compromised authentication sessions. |
| Administrator privileges | Unauthorized privilege escalation. | Incorrect role assignments or insufficient administrative access restrictions. |
| Supabase REST API | Unauthorized database operations. | Incorrect Row Level Security policies, exposed credentials, or insufficient API protection. |
| Employee input forms | Invalid or malicious data submission. | Inadequate input validation and sanitization. |
| Application availability | Service interruption or excessive requests. | Insufficient monitoring, backup procedures, or availability controls. |

## 4. 5×5 Risk Scoring and Prioritization

### 4.1 Likelihood Scale

| Rating | Classification | Description |
|---|---|---|
| 1 | Rare | Extremely unlikely to occur. |
| 2 | Unlikely | Not expected to occur frequently. |
| 3 | Possible | May occur under certain circumstances. |
| 4 | Likely | Expected to occur in many circumstances. |
| 5 | Almost Certain | Expected to occur frequently or repeatedly. |

### 4.2 Impact Scale

| Rating | Classification | Description |
|---|---|---|
| 1 | Negligible | Minimal operational or security impact. |
| 2 | Minor | Limited disruption or minor information exposure. |
| 3 | Moderate | Noticeable operational disruption or information loss. |
| 4 | Major | Serious privacy, financial, or operational consequences. |
| 5 | Catastrophic | Severe organizational damage or large-scale sensitive information exposure. |

### 4.3 Risk Calculation

Risk Score = Likelihood × Impact

The resulting score ranges from 1 to 25.

### 4.4 Risk Classification and Action Thresholds

| Risk Score | Risk Level | Required Action |
|---|---|---|
| 1–4 | Low | Monitor and accept with appropriate controls. |
| 5–9 | Medium | Plan and implement remediation within 90 days. |
| 10–15 | High | Prioritize remediation within 30 days. |
| 16–25 | Critical | Immediate escalation and remediation. |

### 4.5 Risk Assessment Matrix

| Likelihood / Impact | 1 – Negligible | 2 – Minor | 3 – Moderate | 4 – Major | 5 – Catastrophic |
|---|---:|---:|---:|---:|---:|
| 5 – Almost Certain | 5 Medium | 10 High | 15 High | 20 Critical | 25 Critical |
| 4 – Likely | 4 Low | 8 Medium | 12 High | 16 Critical | 20 Critical |
| 3 – Possible | 3 Low | 6 Medium | 9 Medium | 12 High | 15 High |
| 2 – Unlikely | 2 Low | 4 Low | 6 Medium | 8 Medium | 10 High |
| 1 – Rare | 1 Low | 2 Low | 3 Low | 4 Low | 5 Medium |

### 4.6 Risk Assessment Results

The following ratings are preliminary qualitative estimates based on the identified assets, potential threats, vulnerabilities, and known system controls. They are initial risk estimates, not measured incident probabilities or verified residual-risk scores. The effectiveness of implemented controls must be evaluated before determining the remaining risk. Ratings should be reviewed as actual operating conditions and security evidence become available.

| Asset and Threat Scenario | Likelihood | Impact | Score | Rating and Action | Justification / Rationale |
|---|---:|---:|---:|---|---|
| Employee database – Unauthorized access to employee records | 3 Possible | 5 Catastrophic | 15 | High – Fix within 30 days | Employee information contains personal data. Unauthorized disclosure may result in serious privacy consequences. |
| Phone numbers – Exposure if encryption fails or is bypassed | 3 Possible | 4 Major | 12 | High – Fix within 30 days | Phone numbers are sensitive personal information. Although encryption is implemented, weaknesses in encryption or unauthorized access to encryption keys could expose the information. |
| Authentication – Unauthorized account access | 3 Possible | 5 Catastrophic | 15 | High – Fix within 30 days | Compromised accounts may allow unauthorized access to protected system functions. |
| User management – Unauthorized administrator privileges | 2 Unlikely | 5 Catastrophic | 10 | High – Fix within 30 days | Improper administrator privileges could expose employee records and administrative functions. |
| Supabase REST API – Unauthorized database operations | 3 Possible | 5 Catastrophic | 15 | High – Fix within 30 days | Incorrect access policies or exposed credentials could compromise database security. |
| Employee forms – Invalid or malicious input | 3 Possible | 3 Moderate | 9 | Medium – Fix within 90 days | Inadequate validation may result in inaccurate or harmful data being stored. |
| Application availability – Service disruption | 2 Unlikely | 4 Major | 8 | Medium – Fix within 90 days | Service interruption may prevent authorized users from accessing employee records. |

## 5. Risk Treatment Selection

This risk assessment considers four possible risk treatment strategies.

| Strategy | Description | Example Application |
|---|---|---|
| Mitigate | Reduce likelihood or impact through security controls. | Encrypt phone numbers, enforce role-based access, and validate employee inputs. |
| Transfer | Shift certain financial or operational consequences to another party. | Consider appropriate service agreements or security coverage where applicable. |
| Accept | Acknowledge a risk when its severity is within the organization's acceptable level. | Accept low-level risks while maintaining monitoring and appropriate controls. |
| Avoid | Eliminate the activity or feature that creates the risk. | Remove an unnecessary feature that creates an unacceptable security exposure. |

### Recommended Security Controls

The following controls are relevant to the identified risks:

1. Enforce authentication for protected application pages.
2. Apply role-based access control to distinguish administrator and regular-user privileges.
3. Restrict access to the Users management page to administrators.
4. Hide employee email addresses and phone numbers from non-administrator users.
5. Encrypt phone numbers before database insertion and updates.
6. Apply proper employee form validation.
7. Configure Supabase Row Level Security policies to restrict unauthorized database operations.
8. Protect application credentials and encryption secrets.
9. Regularly review database permissions and application access controls.

## 6. Justification and Defense

### 6.1 Why This Risk Assessment Plan Was Created

This plan was developed to identify and prioritize security risks affecting the Employee Management System. Since the system handles employee personal information, appropriate security controls are necessary to protect confidentiality, integrity, and availability.

The assessment helps the development team understand possible security weaknesses and determine which risks require immediate attention.

### 6.2 Justification for Likelihood Ratings

Likelihood ratings were assigned based on the possibility that a threat could exploit an identified vulnerability. The ratings consider the system's current design, access controls, and potential weaknesses.

The following explanations support the assigned likelihood ratings:

- **Employee database – 3 (Possible):** Unauthorized access may occur if database permissions are incorrectly configured or an authorized account is compromised.
- **Phone numbers – 3 (Possible):** Exposure may occur if the encryption mechanism fails, encryption keys are compromised, or access restrictions are bypassed.
- **Authentication – 3 (Possible):** Account compromise may occur through stolen credentials, weak passwords, or compromised sessions.
- **User management – 2 (Unlikely):** Unauthorized administrator privileges are less likely when administrator access is restricted, but incorrect role assignments remain possible.
- **Supabase REST API – 3 (Possible):** Unauthorized database operations may occur if Row Level Security policies or API access configurations contain weaknesses.
- **Employee forms – 3 (Possible):** Invalid or malicious input may be submitted if validation rules are incomplete or bypassed.
- **Application availability – 2 (Unlikely):** Service disruption is possible but is considered less likely under normal operating conditions.

These ratings are qualitative judgments for the purpose of this academic assessment. They are not based on measured incident frequencies or penetration-testing results.



### 6.3 Justification for Impact Ratings

Impact ratings were assigned based on the possible consequences if a security threat successfully affects the identified asset. The assessment considers employee privacy, data confidentiality, system integrity, and service availability.

The following explanations support the assigned impact ratings:

- **Employee database – 5 (Catastrophic):** Unauthorized access could expose multiple employee records and compromise the confidentiality of personal information.
- **Phone numbers – 4 (Major):** Exposure of employee phone numbers could result in privacy violations and misuse of personal information.
- **Authentication – 5 (Catastrophic):** A compromised account with sufficient privileges could allow unauthorized access to protected system functions and employee records.
- **User management – 5 (Catastrophic):** Unauthorized administrator privileges could allow an attacker to access sensitive records or modify administrative settings.
- **Supabase REST API – 5 (Catastrophic):** Unauthorized database operations could compromise the confidentiality and integrity of stored information.
- **Employee forms – 3 (Moderate):** Invalid or malicious input could result in inaccurate employee records or disrupt normal application operations.
- **Application availability – 4 (Major):** Service disruption could prevent authorized users from accessing employee information and performing their responsibilities.

These ratings represent the potential severity of each incident, not confirmation that the incidents have occurred.

### 6.4 Justification for Prioritization

High and Critical risks receive priority because they may significantly affect employee privacy, database security, and system operations.

The Employee Management System therefore emphasizes:

- Authentication and access control.
- Protection of employee personal information.
- Phone number encryption.
- Database security.
- Proper input validation.

These controls address the most important security concerns identified in the assessment.

## 7. Continuous Monitoring

Risk assessment should not be treated as a one-time activity. The system's security controls and identified risks should be reviewed periodically.

Recommended monitoring activities include:

1. Review administrator and regular-user permissions.
2. Verify that phone numbers remain encrypted in database records.
3. Review Supabase Row Level Security policies.
4. Check for unauthorized account access and suspicious activities.
5. Reassess risks when new features or database fields are introduced.
6. Update risk ratings when vulnerabilities or security incidents are identified.

## 8. Conclusion

The Qualitative Risk Assessment Plan provides a structured approach to identifying, evaluating, and treating security risks in the Employee Management System.

Using the 5×5 Likelihood–Impact Matrix allows the development team to prioritize risks according to their potential severity and determine appropriate security controls.

By implementing authentication, role-based access control, phone encryption, input validation, and database security policies, the system can better protect employee information and support secure employee record management.
