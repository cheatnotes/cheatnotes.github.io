# Forensic Response

> [!NOTE]
> Defensive study edition adapted from the supplied material. Examples are excerpts for review.

## Chapter 4 – Incident Response & Evidence Handling

---

### 4.1 First Responder Protocol

First responders are often non-forensic personnel who arrive first at a scene containing digital evidence. Their actions can make or break a case.

**Initial Priorities:**

1. **Safety First:**
   - Ensure scene safety (physical threats)
   - Check for hazardous materials
   - Secure area from unauthorized access

2. **Preserve Life:**
   - Medical emergencies take priority
   - Digital evidence secondary to life safety

3. **Secure Scene:**
   - Establish perimeter
   - Control access
   - Document initial observations

**Digital Evidence Considerations:**

```
ARRIVAL ASSESSMENT:
- What type of incident? (homicide, fraud, intrusion)
- What devices are present? (computers, phones, servers)
- Are devices powered on or off?
- Is network connectivity present?
- Are there multiple users/workstations?
- Is this a live incident requiring response?
```

**Documentation Before Touching:**

```markdown
Photograph entire scene:
- Overall room layout
- Each device position
- Screen contents (if powered on)
- Cable connections
- Surrounding area
- Anyone present

Written notes:
- Date and time of arrival
- Weather conditions (for outdoor scenes)
- Who is present
- Initial observations
- Any odors, sounds, unusual conditions
```

**Critical Mistakes by First Responders:**

1. **Turning off powered-on computers:**
   - Loses volatile data (memory, network connections)
   - May trigger encryption
   - Can corrupt open files

2. **Using suspect's computer to examine files:**
   - Modifies access times
   - May trigger anti-forensics
   - Contaminates evidence

3. **Discussing case near devices:**
   - Voice assistants may record
   - Cameras may capture
   - Microphones may be active

4. **Improper handling of mobile devices:**
   - Network connections may wipe data
   - Fingerprints on screens
   - Battery disconnection critical

---

### 4.2 Live vs Dead Analysis

Understanding when to perform live analysis versus dead analysis is crucial.

**Dead Analysis (Traditional):**
- System powered off
- Storage media removed and imaged
- Analysis performed on image
- No volatile data

**Live Analysis:**
- System running
- Volatile data collected first
- May include memory acquisition
- Changes system state

**Decision Matrix:**

| Scenario | Approach | Rationale |
|----------|----------|-----------|
| Encrypted system running | Live | Can't access data after shutdown |
| Server can't be offline | Live | Business continuity |
| Suspect at keyboard | Live | May contain active sessions |
| Powered-off computer | Dead | Preserve state, no volatile loss |
| Malware investigation | Both | Memory for malware, disk for persistence |
| Network intrusion | Live | Active connections, processes |

**Live Response Order of Volatility:**

```
MOST VOLATILE (collect first)
    ↓
1. CPU registers, cache
2. Routing tables, ARP cache
3. Process table, kernel modules
4. Memory (RAM)
5. Temporary file systems (/tmp)
6. Disk (persistent storage)
7. Remote logs, backups
    ↓
LEAST VOLATILE (collect last)
```

**Live Response Tools:**

Windows:
```powershell
# Built-in commands
systeminfo > systeminfo.txt
ipconfig /all > ipconfig.txt
netstat -ano > netstat.txt
tasklist /v > tasklist.txt
net session > sessions.txt

# Specialized tools (copy to USB)
autorunsc.exe -a -c > autoruns.csv
psloggedon.exe > loggedon.txt
handle.exe -a > handles.txt
```

Linux:
```bash
# Collect system information
uname -a > uname.txt
ps auxf > processes.txt
lsof > open_files.txt
netstat -tupan > connections.txt
arp -a > arp_cache.txt
last > logins.txt
dmesg > kernel_messages.txt
```

---
