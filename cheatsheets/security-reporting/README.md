# Security Assessment Reporting

## Chapter 23: Reporting

### 23.1 Executive Summary

Communicating findings to non-technical leadership.

**Executive Summary Purpose**

Goals of executive summary:

- **Business impact** focus
- **Risk communication** to leadership
- **Resource justification** for remediation
- **Technical translation** to business terms
- **Key messages** highlight critical
- **Actionable guidance** next steps

Summarize for decision-makers.

**Content Structure**

Executive summary elements:

- **Engagement overview** scope and objectives
- **Overall risk rating** organization context
- **Critical findings** most important
- **Business impact** potential consequences
- **Strategic recommendations** high-level
- **Positive observations** what's working

Structure enables quick understanding.

**Risk Communication**

Explaining risk to executives:

- **Financial impact** potential losses
- **Operational disruption** business interruption
- **Regulatory consequences** compliance failures
- **Reputational damage** customer trust
- **Competitive advantage** IP loss
- **Legal liability** breach consequences

Business terms resonate.

**Tone and Language**

Effective executive communication:

- **Avoid jargon** technical terms explained
- **Concise writing** brevity respected
- **Confidence without** arrogance
- **Solutions-focused** not just problems
- **Prioritized messages** most important first
- **Visual aids** charts and graphs

Tone influences response.

### 23.2 Risk Rating Methodologies

Assessing and prioritizing findings.

**Risk Factors**

Risk determination elements:

- **Likelihood** probability of exploitation
- **Impact** consequences if exploited
- **Threat context** actor capabilities
- **Asset value** target importance
- **Control effectiveness** existing mitigations
- **Exposure** accessibility

Multiple factors combined.

**Qualitative Rating**

Descriptive risk levels:

- **Critical** immediate attention
- **High** urgent remediation
- **Medium** planned remediation
- **Low** acceptable risk
- **Informational** no action needed

Qualitative common in reports.

**Quantitative Rating**

Numerical risk scoring:

- **CVSS** Common Vulnerability Scoring System
- **DREAD** Damage, Reproducibility, Exploitability, Affected users, Discoverability
- **OWASP Risk Rating** methodology
- **FAIR** Factor Analysis of Information Risk
- **Annualized Loss** Expectancy (ALE)
- **Monte Carlo** simulations

Quantitative more complex.

**CVSS Scoring**

CVSS components:

- **Base metrics** intrinsic qualities
- **Temporal metrics** time-dependent
- **Environmental metrics** organizational context
- **Vector string** score representation
- **Numerical score** 0-10 scale
- **Severity ratings** None to Critical

CVSS industry standard.

### 23.3 CVSS Scoring

Detailed CVSS application.

**Base Metrics**

CVSS base components:

- **Attack Vector** (AV) network, adjacent, local, physical
- **Attack Complexity** (AC) low, high
- **Privileges Required** (PR) none, low, high
- **User Interaction** (UI) none, required
- **Scope** (S) unchanged, changed
- **Confidentiality** (C) none, low, high
- **Integrity** (I) none, low, high
- **Availability** (A) none, low, high

Each metric affects score.

**Temporal Metrics**

Time-dependent factors:

- **Exploit Code Maturity** (E) availability
- **Remediation Level** (RL) fixes available
- **Report Confidence** (RC) verification

Temporal adjusts base score.

**Environmental Metrics**

Organizational context:

- **Modified Base Metrics** custom values
- **Confidentiality Requirement** (CR)
- **Integrity Requirement** (IR)
- **Availability Requirement** (AR)

Environmental tailors score.

**CVSS Calculation**

Score computation:

- **Base score** from base metrics
- **Temporal score** base * temporal
- **Environmental score** temporal * environmental
- **Vector string** representation (CVSS:3.1/AV:N/AC:L/...)
- **Online calculators** available
- **Interpretation** guidance provided

Calculation standardized.

### 23.4 Remediation Guidance

Providing actionable fixes.

**Remediation Types**

Fix categories:

- **Configuration changes** settings
- **Patch application** updates
- **Code fixes** development
- **Process improvements** procedures
- **Architecture changes** redesign
- **Compensating controls** alternative

Type determines effort.

**Prioritization**

Remediation ordering:

- **Critical first** highest risk
- **Quick wins** easy fixes
- **Dependencies** prerequisite fixes
- **Effort vs impact** cost-benefit
- **Business constraints** operational needs
- **Resource availability** team capacity

Prioritization guides planning.

**Specific Guidance**

Effective recommendations:

- **Step-by-step** actionable instructions
- **Verification steps** confirm fix
- **Testing guidance** safe deployment
- **Rollback procedures** if issues
- **Timeline estimates** effort required
- **References** documentation links

Specificity enables action.

**Compensating Controls**

Alternative mitigations:

- **Monitoring** detect exploitation
- **Network segmentation** limit impact
- **Access restrictions** reduce exposure
- **Application controls** block execution
- **User awareness** training
- **Incident response** preparation

Compensating when fix impossible.

### 23.5 Evidence Documentation

Supporting findings with proof.

**Evidence Types**

Documentation forms:

- **Screenshots** visual proof
- **Command output** terminal logs
- **Tool reports** automated results
- **Code snippets** proof of concept
- **Network captures** packet evidence
- **Timeline logs** sequence of events

Multiple types strengthen findings.

**Screenshot Best Practices**

Effective screenshots:

- **Date/time visible** temporal context
- **Host identification** system name
- **Command context** what was run
- **Redact sensitive** information
- **Annotate highlights** point to evidence
- **Concise cropping** focus on relevant

Screenshots prove exploitation.

**Proof of Concept**

Exploit demonstration:

- **Reproducible steps** clear instructions
- **Minimal impact** safe testing
- **Expected results** what happens
- **Cleanup instructions** revert changes
- **Dependencies** required conditions
- **Limitations** when it works

PoC validates findings.

**Chain of Custody**

Evidence handling:

- **Collection method** how obtained
- **Timestamp** when collected
- **Collector identity** who gathered
- **Storage location** where kept
- **Access logging** who viewed
- **Retention policy** how long kept

Chain maintains integrity.

---


### 24.3 Impact Analysis

Assessing potential business impact.

**Impact Categories**

Types of impact:

- **Data breach** confidentiality loss
- **System disruption** availability loss
- **Financial fraud** monetary loss
- **Intellectual property** theft
- **Regulatory violation** compliance failure
- **Reputational damage** trust erosion

Each category quantified.

**Data Exposure Assessment**

Sensitive data accessed:

- **Data types** PII, financial, health
- **Volume** records exposed
- **Sensitivity** classification level
- **Regulatory implications** GDPR, HIPAA
- **Customer impact** affected individuals
- **Notification requirements** breach reporting

Data exposure primary concern.

**Operational Impact**

Business disruption potential:

- **Critical systems** affected
- **Downtime duration** potential
- **Revenue impact** per hour/day
- **Productivity loss** employee impact
- **Customer impact** service degradation
- **Recovery costs** incident response

Operational impact financial.

**Strategic Impact**

Long-term consequences:

- **Competitive position** IP loss
- **Market perception** trust erosion
- **Partner relationships** confidence loss
- **Regulatory scrutiny** increased oversight
- **Legal liability** lawsuits
- **Insurance implications** premium increases

Strategic hardest to quantify.

### 24.4 Detection Gaps

Identifying monitoring deficiencies.

**Gap Categories**

Detection weaknesses:

- **Logging gaps** missing telemetry
- **Alert failures** rules not triggering
- **Coverage gaps** techniques undetected
- **Correlation misses** related events
- **Response delays** slow investigation
- **Tool limitations** capability gaps

Categorization aids remediation.

**ATT&CK Mapping**

Gap visualization:

- **Techniques used** in operation
- **Techniques detected** triggered alerts
- **Detection rate** percentage
- **Coverage heat map** visual gaps
- **Trend analysis** over time
- **Comparison** to industry

ATT&CK provides framework.

**Root Cause Analysis**

Why gaps exist:

- **Configuration issues** settings
- **Missing tools** capability
- **Insufficient coverage** scope
- **Alert tuning** thresholds
- **Log retention** duration
- **Skill gaps** analyst expertise

Root cause determines fix.

**Improvement Recommendations**

Closing gaps:

- **Log source addition** new telemetry
- **Rule creation** new alerts
- **Tool acquisition** new capabilities
- **Training** analyst development
- **Process changes** workflow
- **Architecture improvements** redesign

Recommendations actionable.

### 24.5 Purple Team Collaboration

Working with defenders for improvement.

**Purple Team Objectives**

Collaboration goals:

- **Knowledge transfer** from red to blue
- **Detection validation** testing alerts
- **Response improvement** faster reaction
- **Control enhancement** better prevention
- **Skill development** team growth
- **Relationship building** trust

Objectives align teams.

**Exercise Structure**

Purple team format:

- **Joint planning** shared objectives
- **Controlled execution** with observation
- **Real-time feedback** immediate insights
- **After-action review** discussion
- **Action items** improvements
- **Follow-up testing** validation

Structure enables learning.

**Information Sharing**

What to share:

- **TTPs used** in operation
- **Indicators** observable artifacts
- **Detection opportunities** what to monitor
- **Attack paths** how access gained
- **Tool capabilities** what's possible
- **Operator mindset** thought process

Sharing improves defense.

**Continuous Improvement**

Ongoing process:

- **Regular exercises** schedule
- **Metrics tracking** progress
- **Gap remediation** closing holes
- **New technique testing** emerging threats
- **Team rotation** perspective sharing
- **Industry collaboration** external learning

Improvement never ends.

---
