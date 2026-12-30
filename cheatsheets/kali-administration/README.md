# Kali Linux Administration

## Linux fundamentals

### 3.1 Linux File System Hierarchy

Understanding the Linux filesystem is crucial for effective penetration testing and system navigation.

#### 3.1.1 Root Directory Structure

The Linux filesystem follows the Filesystem Hierarchy Standard (FHS), which defines the purpose of each directory:

```
/ (Root)
├── /bin - Essential command binaries
├── /boot - Boot loader files and kernel
├── /dev - Device files
├── /etc - System configuration files
├── /home - User home directories
├── /lib - Essential shared libraries
├── /media - Mount points for removable media
├── /mnt - Temporary mount points
├── /opt - Optional application software
├── /proc - Virtual filesystem for process info
├── /root - Root user home directory
├── /sbin - System administration binaries
├── /srv - Service data
├── /sys - Virtual filesystem for system info
├── /tmp - Temporary files
├── /usr - User binaries and read-only data
└── /var - Variable data files
```

#### 3.1.2 Critical Directories for Security Professionals

**/etc - Configuration Files**:

```bash
# Important configuration files
/etc/passwd      # User account information
/etc/shadow      # Encrypted passwords
/etc/group       # Group definitions
/etc/hosts       # Static hostname lookup
/etc/resolv.conf # DNS configuration
/etc/network/    # Network configuration
/etc/ssh/        # SSH configuration
/etc/sudoers     # Sudo privileges
```

**/var - Variable Data**:

```bash
# Important variable data locations
/var/log/        # System logs
/var/log/auth.log # Authentication logs
/var/log/syslog  # System logs
/var/log/apache2/ # Web server logs
/var/www/        # Web server files
/var/tmp/        # Persistent temporary files
```

**/proc - Process Information**:

```bash
# Process information examples
/proc/cpuinfo    # CPU information
/proc/meminfo    # Memory information
/proc/version    # Kernel version
/proc/net/       # Network information
/proc/[PID]/     # Process-specific information
/proc/self/      # Current process info
```

**/dev - Device Files**:

```bash
# Important device files
/dev/sda         # First SATA/SCSI disk
/dev/sda1        # First partition on first disk
/dev/tty         # Terminal devices
/dev/null        # Data sink (discard data)
/dev/zero        # Zero stream
/dev/random      # Random number generator
```


### 3.5 Package Management (APT & DPKG)

Kali uses Debian's package management system, essential for tool installation and system maintenance.

#### 3.5.1 APT (Advanced Package Tool)

**Repository Configuration**:

```bash
# Sources list
cat /etc/apt/sources.list

# Kali repositories
deb https://http.kali.org/kali kali-rolling main non-free contrib
deb-src https://http.kali.org/kali kali-rolling main non-free contrib

# Add repository (be careful with non-Kali repos!)
echo "deb http://http.kali.org/kali kali-rolling main non-free contrib" | sudo tee /etc/apt/sources.list
```

**Basic APT Commands**:

```bash
# Update package lists
apt update

# Upgrade all packages
apt upgrade
apt full-upgrade  # Handles dependency changes

# Install packages
apt install package-name
apt install -y package-name  # Auto-yes

# Remove packages
apt remove package-name
apt purge package-name  # Remove with configs
apt autoremove  # Remove unused dependencies

# Search packages
apt search keyword
apt show package-name

# List installed
apt list --installed
apt list --upgradable
```

**Advanced APT Usage**:

```bash
# Download without installing
apt download package-name

# Show package dependencies
apt depends package-name
apt rdepends package-name

# Clean cache
apt clean
apt autoclean

# Fix broken dependencies
apt --fix-broken install

# Hold packages (prevent upgrades)
apt hold package-name
apt unhold package-name
```

#### 3.5.2 DPKG (Debian Package Manager)

**Basic DPKG Commands**:

```bash
# Install local .deb file
dpkg -i package.deb

# Remove package
dpkg -r package-name
dpkg -P package-name  # Purge with configs

# List installed
dpkg -l
dpkg -l | grep pattern

# Package information
dpkg -s package-name
dpkg -p package.deb

# List files in package
dpkg -L package-name

# Find package owning file
dpkg -S /path/to/file
```

**Package Reconfiguration**:

```bash
# Reconfigure installed package
dpkg-reconfigure package-name

# Verify package integrity
dpkg --verify package-name
debsums package-name  # Install debsums first
```

#### 3.5.3 Troubleshooting Package Issues

**Common Problems**:

```bash
# Fix interrupted installs
dpkg --configure -a

# Force install (careful!)
dpkg -i --force-all package.deb

# Hold broken package
echo "package-name hold" | dpkg --set-selections

# Clear stuck packages
rm /var/lib/dpkg/info/package-name.*
dpkg --remove --force-remove-reinstreq package-name
```


## Chapter 6 — Advanced Linux Administration

### 6.1 System Hardening

System hardening is the process of securing a Linux system by reducing its attack surface and implementing security best practices. For penetration testers, understanding hardening is crucial both for securing their own Kali systems and for identifying misconfigurations in target environments.

#### 6.1.1 Operating System Hardening Fundamentals

**Principle of Least Privilege**: Every process and user should have only the minimum privileges necessary to function. This fundamental security principle guides all hardening efforts.

**Attack Surface Reduction**: The fewer services, packages, and features running on a system, the fewer potential vulnerabilities exist. Each enabled service represents a potential entry point for attackers.

**Defense in Depth**: Multiple layers of security controls ensure that if one layer fails, others still provide protection. This includes firewalls, file permissions, authentication controls, and monitoring.

#### 6.1.2 Initial System Hardening Steps

**Minimal Installation Philosophy**:

```bash
# During installation, select only necessary packages
# Avoid installing unnecessary metapackages
apt install --no-install-recommends package-name

# Remove unnecessary packages after installation
apt autoremove --purge

# Identify and remove unused services
systemctl list-unit-files --type=service --state=enabled
systemctl disable --now bluetooth.service cups.service avahi-daemon.service
```

**Secure Boot Parameters**:

```bash
# Edit GRUB configuration
cat >> /etc/default/grub << EOF
# Security hardening options
GRUB_CMDLINE_LINUX_DEFAULT="quiet splash slab_nomerge init_on_alloc=1 init_on_free=1 page_alloc.shuffle=1 pti=on randomize_kstack_offset=on spec_store_bypass_disable=on spectre_v2=on"
EOF

update-grub
```

**Filesystem Mount Options**:

```bash
# Secure mount options in /etc/fstab
# /tmp should be mounted with noexec,nosuid,nodev
tmpfs /tmp tmpfs defaults,noexec,nosuid,nodev,size=2G 0 0

# /var/tmp similarly
tmpfs /var/tmp tmpfs defaults,noexec,nosuid,nodev,size=1G 0 0

# /home with nodev,nosuid
/dev/sda5 /home ext4 defaults,nodev,nosuid 0 2

# Apply without reboot
mount -o remount /tmp
mount -o remount /var/tmp
```

**Kernel Hardening with sysctl**:

```bash
# /etc/sysctl.d/99-hardening.conf

# IP Spoofing protection
net.ipv4.conf.all.rp_filter = 1
net.ipv4.conf.default.rp_filter = 1

# Ignore ICMP redirects
net.ipv4.conf.all.accept_redirects = 0
net.ipv6.conf.all.accept_redirects = 0
net.ipv4.conf.all.secure_redirects = 0
net.ipv4.conf.all.send_redirects = 0

# Ignore source routed packets
net.ipv4.conf.all.accept_source_route = 0
net.ipv6.conf.all.accept_source_route = 0

# SYN flood protection
net.ipv4.tcp_syncookies = 1
net.ipv4.tcp_syn_retries = 2
net.ipv4.tcp_synack_retries = 2

# IP forwarding disabling (unless needed)
net.ipv4.ip_forward = 0
net.ipv6.conf.all.forwarding = 0

# Log Martians (spoofed, source-routed, redirects)
net.ipv4.conf.all.log_martians = 1

# Ignore ICMP pings
net.ipv4.icmp_echo_ignore_all = 1
net.ipv4.icmp_ignore_bogus_error_responses = 1

# Apply settings
sysctl -p /etc/sysctl.d/99-hardening.conf
```

#### 6.1.3 User Account Hardening

**Password Policy Configuration**:

```bash
# Install libpam-pwquality
apt install libpam-pwquality

# Configure password quality
cat >> /etc/security/pwquality.conf << EOF
minlen = 14
dcredit = -1
ucredit = -1
ocredit = -1
lcredit = -1
minclass = 4
maxrepeat = 3
gecoscheck = 1
EOF

# Configure password aging in /etc/login.defs
PASS_MAX_DAYS 90
PASS_MIN_DAYS 7
PASS_WARN_AGE 14
```

**Account Lockout Policy**:

```bash
# Configure pam_tally2 for login failures
cat >> /etc/pam.d/common-auth << EOF
auth required pam_tally2.so deny=5 onerr=fail unlock_time=900
EOF

cat >> /etc/pam.d/common-account << EOF
account required pam_tally2.so
EOF
```

**Sudoers Hardening**:

```bash
# Secure sudo configuration
visudo -f /etc/sudoers.d/hardening

# Add these lines:
Defaults    env_reset
Defaults    mail_badpass
Defaults    secure_path="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
Defaults    use_pty
Defaults    logfile="/var/log/sudo.log"
Defaults    log_input,log_output
Defaults    requiretty

# Restrict sudo to specific users and commands
user ALL=(ALL) ALL  # Too permissive - avoid
user ALL=(ALL) /usr/bin/systemctl restart nginx, /usr/bin/journalctl  # Better
```

#### 6.1.4 SSH Hardening

**Comprehensive SSH Hardening**:

```bash
# /etc/ssh/sshd_config hardening
cat >> /etc/ssh/sshd_config << 'EOF'

# Protocol and Port
Protocol 2
Port 2222  # Change from default

# Authentication
PermitRootLogin prohibit-password
PubkeyAuthentication yes
PasswordAuthentication no
PermitEmptyPasswords no
ChallengeResponseAuthentication no
KerberosAuthentication no
GSSAPIAuthentication no
UsePAM yes

# Key types
HostKey /etc/ssh/ssh_host_ed25519_key
HostKey /etc/ssh/ssh_host_rsa_key
HostKey /etc/ssh/ssh_host_ecdsa_key

# Access control
AllowUsers analyst john
AllowGroups sshusers
DenyUsers root bin daemon
DenyGroups guests

# Security settings
LoginGraceTime 30
MaxAuthTries 3
MaxSessions 10
MaxStartups 10:30:60
ClientAliveInterval 300
ClientAliveCountMax 2
PermitUserEnvironment no
PrintMotd no
PrintLastLog yes
Banner /etc/issue.net

# Forwarding
AllowTcpForwarding no
X11Forwarding no
AllowAgentForwarding no
PermitTunnel no

# Logging
SyslogFacility AUTH
LogLevel VERBOSE

# Ciphers and algorithms (strong only)
KexAlgorithms curve25519-sha256@libssh.org,diffie-hellman-group-exchange-sha256
Ciphers chacha20-poly1305@openssh.com,aes256-gcm@openssh.com,aes128-gcm@openssh.com
MACs hmac-sha2-512-etm@openssh.com,hmac-sha2-256-etm@openssh.com
EOF

# Create login banner
cat > /etc/issue.net << EOF
*******************************************************************
NOTICE: This system is for authorized use only. All activities are
monitored and logged. Unauthorized access is prohibited and will be
prosecuted to the fullest extent of the law.
*******************************************************************
EOF

# Restart SSH
systemctl restart sshd
```

#### 6.1.5 Filesystem Integrity and Monitoring

**AIDE (Advanced Intrusion Detection Environment)**:

```bash
# Install AIDE
apt install aide aide-common

# Configure AIDE
cat >> /etc/aide/aide.conf << EOF
# Define rules
DATABASE_OUT=file:/var/lib/aide/aide.db
DATABASE_IN=file:/var/lib/aide/aide.db

# What to check
/bin Content
/sbin Content
/etc Content
/usr/bin Content
/usr/sbin Content
/boot Content
/lib Content
/lib64 Content
/opt Content

# Exclude some directories
!/var/log
!/var/tmp
!/tmp
!/proc
!/sys
!/dev
!/run
!/mnt
!/media
!/home  # Optional - exclude home directories
EOF

# Initialize database
aideinit
mv /var/lib/aide/aide.db.new /var/lib/aide/aide.db

# Check integrity
aide --check

# Add to cron for regular checks
echo "0 5 * * * /usr/bin/aide --check | mail -s 'AIDE Daily Report' root" >> /etc/crontab
```

**File Integrity Monitoring with Tripwire** (alternative):

```bash
# Install Tripwire
apt install tripwire

# Configure during installation
# Set site and local passphrases
twadmin --create-polfile /etc/tripwire/twpol.txt

# Initialize database
tripwire --init

# Check integrity
tripwire --check

# Update database after legitimate changes
tripwire --update --twrfile /var/lib/tripwire/report/$(ls -t /var/lib/tripwire/report/ | head -1)
```

#### 6.1.6 Process Accounting and Auditing

**Process Accounting**:

```bash
# Install process accounting
apt install acct

# Enable accounting
systemctl enable acct
systemctl start acct

# View accounting data
sa          # Summary of commands run
lastcomm    # Last commands executed
lastcomm user    # Commands by specific user
lastcomm command # Usage of specific command
```

**Comprehensive Auditing with auditd**:

```bash
# Install auditd
apt install auditd audispd-plugins

# Configure auditd
cat > /etc/audit/rules.d/hardening.rules << EOF
# Remove existing rules
-D

# Buffer size
-b 8192

# Failure mode
-f 1

# Monitor time changes
-w /etc/localtime -p wa -k time-change
-w /etc/timezone -p wa -k time-change

# Monitor user/group changes
-w /etc/passwd -p wa -k identity
-w /etc/group -p wa -k identity
-w /etc/shadow -p wa -k identity
-w /etc/sudoers -p wa -k identity

# Monitor network configuration
-w /etc/network/ -p wa -k network
-w /etc/hosts -p wa -k network
-w /etc/resolv.conf -p wa -k network

# Monitor system configuration
-w /etc/sysctl.conf -p wa -k sysctl
-w /etc/security/ -p wa -k security

# Monitor login/logout
-w /var/log/lastlog -p wa -k logins
-w /var/run/faillock/ -p wa -k logins

# Monitor process creation
-a always,exit -S execve -k process

# Monitor file access
-a always,exit -F arch=b64 -S open,openat,creat -F exit=-EACCES -k access
-a always,exit -F arch=b64 -S open,openat,creat -F exit=-EPERM -k access

# Monitor module loading
-w /sbin/insmod -p x -k modules
-w /sbin/rmmod -p x -k modules
-w /sbin/modprobe -p x -k modules
-a always,exit -S init_module -S delete_module -k modules

# Mount operations
-a always,exit -F arch=b64 -S mount -S umount2 -k mount

# Record all commands as root
-a exit,always -F arch=b64 -S execve -F euid=0 -k rootcmd
EOF

# Apply rules
augenrules --load
systemctl enable auditd
systemctl restart auditd

# Search audit logs
ausearch -k identity    # Search by key
ausearch -ua 1000       # Search by user ID
ausearch -ts today      # Time-based search
aureport --login        # Login report
aureport --summary      # Summary report
```

#### 6.1.7 Network Service Hardening

**TCP Wrappers** (legacy but still useful):

```bash
# /etc/hosts.allow
sshd: 192.168.1.0/24, 10.0.0.0/8
vsftpd: .example.com

# /etc/hosts.deny
ALL: ALL  # Deny everything not explicitly allowed
```

**Port Knocking** for service protection:

```bash
# Install knockd
apt install knockd

# Configure knockd
cat > /etc/knockd.conf << EOF
[options]
    logfile = /var/log/knockd.log

[openSSH]
    sequence    = 7000,8000,9000
    seq_timeout = 5
    command     = /sbin/iptables -I INPUT -s %IP% -p tcp --dport 22 -j ACCEPT
    tcpflags    = syn

[closeSSH]
    sequence    = 9000,8000,7000
    seq_timeout = 5
    command     = /sbin/iptables -D INPUT -s %IP% -p tcp --dport 22 -j ACCEPT
    tcpflags    = syn
EOF

# Enable and start knockd
systemctl enable knockd
systemctl start knockd
```

#### 6.1.8 Container and Application Hardening

**Docker Security**:

```bash
# Run containers with minimal privileges
docker run --read-only --tmpfs /tmp --cap-drop ALL --cap-add NET_BIND_SERVICE nginx

# Use Docker Bench Security
git clone https://github.com/docker/docker-bench-security.git
cd docker-bench-security
./docker-bench-security.sh

# Scan images for vulnerabilities
docker scan image-name
trivy image image-name
```

**AppArmor Profiles for Applications**:

```bash
# Create custom AppArmor profile for nginx
cat > /etc/apparmor.d/usr.sbin.nginx << EOF
#include <tunables/global>

/usr/sbin/nginx {
    #include <abstractions/base>
    #include <abstractions/nameservice>
    
    capability dac_override,
    capability net_bind_service,
    capability setgid,
    capability setuid,
    
    /etc/nginx/** r,
    /var/log/nginx/** w,
    /var/lib/nginx/** rwk,
    /run/nginx.pid rw,
    /usr/sbin/nginx mr,
    
    deny /etc/shadow r,
    deny /etc/security/** r,
}
EOF

# Load profile
apparmor_parser -r /etc/apparmor.d/usr.sbin.nginx
```

### 6.2 Firewall Configuration (iptables, nftables)

Firewalls are essential for controlling network traffic and protecting systems from unauthorized access.

#### 6.2.1 iptables Fundamentals

**iptables Architecture**:

iptables organizes rules into tables, chains, and rules:

- **Tables**: filter (packet filtering), nat (Network Address Translation), mangle (packet modification), raw (connection tracking)
- **Chains**: PREROUTING, INPUT, FORWARD, OUTPUT, POSTROUTING
- **Rules**: Match criteria + target (ACCEPT, DROP, REJECT, LOG)

**Basic iptables Commands**:

```bash
# List rules
iptables -L -n -v
iptables -t nat -L -n -v

# Flush all rules
iptables -F
iptables -t nat -F
iptables -t mangle -F

# Delete specific rule
iptables -D INPUT 5  # Delete rule 5 in INPUT chain

# Set default policies
iptables -P INPUT DROP
iptables -P FORWARD DROP
iptables -P OUTPUT ACCEPT
```

**Building a Stateful Firewall**:

```bash
#!/bin/bash
# Basic stateful firewall script

# Flush existing rules
iptables -F
iptables -X
iptables -t nat -F
iptables -t mangle -F

# Set default policies
iptables -P INPUT DROP
iptables -P FORWARD DROP
iptables -P OUTPUT ACCEPT

# Allow loopback
iptables -A INPUT -i lo -j ACCEPT
iptables -A OUTPUT -o lo -j ACCEPT

# Allow established connections
iptables -A INPUT -m state --state ESTABLISHED,RELATED -j ACCEPT

# SSH (rate limited)
iptables -A INPUT -p tcp --dport 2222 -m state --state NEW -m recent --set
iptables -A INPUT -p tcp --dport 2222 -m state --state NEW -m recent --update --seconds 60 --hitcount 4 -j DROP
iptables -A INPUT -p tcp --dport 2222 -j ACCEPT

# Web server (if applicable)
iptables -A INPUT -p tcp --dport 80 -j ACCEPT
iptables -A INPUT -p tcp --dport 443 -j ACCEPT

# DNS
iptables -A INPUT -p udp --dport 53 -j ACCEPT
iptables -A INPUT -p tcp --dport 53 -j ACCEPT

# ICMP (limited)
iptables -A INPUT -p icmp --icmp-type echo-request -m limit --limit 1/second -j ACCEPT

# Log dropped packets
iptables -A INPUT -j LOG --log-prefix "IPTABLES-DROP: " --log-level 4

# Save rules
iptables-save > /etc/iptables/rules.v4
```

**Advanced iptables Rules**:

```bash
# Connection limiting
iptables -A INPUT -p tcp --dport 80 -m connlimit --connlimit-above 30 -j REJECT

# String matching (layer 7 filtering)
iptables -A FORWARD -p tcp --dport 80 -m string --string "cmd.exe" --algo bm -j DROP

# Time-based rules
iptables -A INPUT -p tcp --dport 22 -m time --timestart 09:00 --timestop 17:00 --weekdays Mon,Tue,Wed,Thu,Fri -j ACCEPT

# GeoIP blocking (requires xtables-addons)
iptables -A INPUT -m geoip --src-cc CN,RU -j DROP

# Port knocking
iptables -N KNOCKING
iptables -A INPUT -p tcp --dport 7000 -m recent --name KNOCK1 --set -j DROP
iptables -A INPUT -p tcp --dport 8000 -m recent --name KNOCK1 --rcheck -m recent --name KNOCK2 --set -j DROP
iptables -A INPUT -p tcp --dport 9000 -m recent --name KNOCK2 --rcheck -m recent --name SSH -j DROP
iptables -A INPUT -m recent --name SSH --rcheck -p tcp --dport 22 -j ACCEPT
```

#### 6.2.2 nftables (Modern Replacement)

nftables is the modern replacement for iptables, providing a unified framework with simpler syntax and better performance.

**nftables Concepts**:

- **Tables**: Containers for chains (like iptables tables)
- **Chains**: Ordered lists of rules (with types: filter, nat, route)
- **Rules**: Matching criteria and actions
- **Sets**: Groups of elements for efficient matching

**Basic nftables Configuration**:

```bash
# Install nftables
apt install nftables

# Enable nftables
systemctl enable nftables
systemctl start nftables

# Basic ruleset
cat > /etc/nftables.conf << EOF
#!/usr/sbin/nft -f

flush ruleset

table inet filter {
    chain input {
        type filter hook input priority 0; policy drop;
        
        # Allow loopback
        iif lo accept
        
        # Allow established connections
        ct state {established, related} accept
        
        # SSH
        tcp dport 2222 accept
        
        # ICMP (limited)
        icmp type echo-request limit rate 1/second accept
        
        # Log drops
        log prefix "NFTABLES-DROP: " counter drop
    }
    
    chain forward {
        type filter hook forward priority 0; policy drop;
    }
    
    chain output {
        type filter hook output priority 0; policy accept;
    }
}

table inet nat {
    chain prerouting {
        type nat hook prerouting priority 0; policy accept;
    }
    
    chain postrouting {
        type nat hook postrouting priority 100; policy accept;
        oif eth0 masquerade
    }
}
EOF

# Apply rules
nft -f /etc/nftables.conf
```

**Advanced nftables Examples**:

```bash
# Create table with families
nft add table inet firewall
nft add table ip raw

# Add chains
nft add chain inet firewall input { type filter hook input priority 0\; policy drop\; }

# Add sets for efficient matching
nft add set inet firewall whitelist { type ipv4_addr\; elements = { 192.168.1.100, 10.0.0.5 }\; }
nft add set inet firewall blacklist { type ipv4_addr\; flags timeout\; }

# Add rules using sets
nft add rule inet firewall input ip saddr @whitelist accept
nft add rule inet firewall input ip saddr @blacklist drop

# Rate limiting
nft add rule inet firewall input tcp dport 2222 meter ssh-meter { ip saddr limit rate 10/minute } accept

# NAT with nftables
nft add table ip nat
nft add chain ip nat prerouting { type nat hook prerouting priority 0\; }
nft add chain ip nat postrouting { type nat hook postrouting priority 100\; }
nft add rule ip nat postrouting oif eth0 masquerade

# Port forwarding
nft add rule ip nat prerouting tcp dport 8080 redirect to 80
nft add rule ip nat prerouting tcp dport 2222 dnat to 192.168.1.100:22
```

**Converting iptables to nftables**:

```bash
# Convert iptables rules to nftables
iptables-restore-translate -f /etc/iptables/rules.v4

# Automatic migration tool
apt install iptables-nftables-compat
iptables-nftables-convert
```

#### 6.2.3 Firewall Management Tools

**UFW (Uncomplicated Firewall)** - Frontend for iptables:

```bash
# Install UFW
apt install ufw

# Basic configuration
ufw default deny incoming
ufw default allow outgoing

# Allow specific services
ufw allow ssh
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow from 192.168.1.0/24 to any port 3306

# Rate limiting
ufw limit ssh

# Enable logging
ufw logging on

# Enable firewall
ufw enable

# Check status
ufw status verbose

# Advanced rules
ufw allow proto tcp from 10.0.0.0/8 to any port 22
ufw deny proto udp from any to any port 53

# Application profiles
ufw app list
ufw allow 'Nginx Full'
```

**Firewalld** - Dynamic firewall manager:

```bash
# Install firewalld
apt install firewalld

# Basic zones
firewall-cmd --get-default-zone
firewall-cmd --set-default-zone=public

# Service management
firewall-cmd --zone=public --add-service=http --permanent
firewall-cmd --zone=public --add-service=https --permanent
firewall-cmd --zone=public --add-port=8080/tcp --permanent

# Rich rules
firewall-cmd --zone=public --add-rich-rule='rule family="ipv4" source address="192.168.1.0/24" port port="22" protocol="tcp" accept' --permanent

# Reload
firewall-cmd --reload

# List all rules
firewall-cmd --list-all
```

### 6.3 Service Management (systemd)

systemd is the init system and service manager used by Kali Linux and most modern Linux distributions.

#### 6.3.1 systemd Fundamentals

**Systemd Units**:

- **Service units**: `.service` - System services
- **Socket units**: `.socket` - IPC or network sockets
- **Target units**: `.target` - Group of units (like runlevels)
- **Timer units**: `.timer` - Scheduled tasks (cron replacement)
- **Mount units**: `.mount` - Filesystem mount points
- **Path units**: `.path` - File system path monitoring

**Basic systemd Commands**:

```bash
# Service management
systemctl start service-name
systemctl stop service-name
systemctl restart service-name
systemctl reload service-name
systemctl status service-name

# Enable/disable at boot
systemctl enable service-name
systemctl disable service-name
systemctl mask service-name   # Prevent any activation
systemctl unmask service-name

# List units
systemctl list-units
systemctl list-unit-files
systemctl list-dependencies service-name

# System state
systemctl get-default
systemctl set-default multi-user.target
systemctl reboot
systemctl poweroff
systemctl suspend
systemctl hibernate
```

#### 6.3.2 Creating Custom systemd Services

**Basic Service Template**:

```bash
# /etc/systemd/system/custom-service.service
cat > /etc/systemd/system/custom-service.service << EOF
[Unit]
Description=My Custom Service
After=network.target
Wants=network.target

[Service]
Type=simple
User=analyst
Group=analyst
WorkingDirectory=/opt/custom-service
ExecStart=/usr/bin/python3 /opt/custom-service/app.py
ExecReload=/bin/kill -HUP \$MAINPID
Restart=on-failure
RestartSec=10
StandardOutput=journal
StandardError=journal
SyslogIdentifier=custom-service

[Install]
WantedBy=multi-user.target
EOF

# Reload systemd
systemctl daemon-reload

# Enable and start
systemctl enable custom-service
systemctl start custom-service
```

**Service Types**:

```bash
# Simple (default) - main process is ExecStart
Type=simple

# Forking - process forks, parent exits
Type=forking
PIDFile=/run/service.pid

# Oneshot - runs once and exits
Type=oneshot
RemainAfterExit=yes

# Notify - sends notification when ready
Type=notify
NotifyAccess=all

# Idle - delays execution until jobs are done
Type=idle
```

**Environment Variables and Security**:

```bash
cat > /etc/systemd/system/secure-service.service << EOF
[Unit]
Description=Secure Service
After=network.target

[Service]
Type=simple
User=service-user
Group=service-group

# Environment
Environment="PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
EnvironmentFile=/etc/service/config

# Security hardening
PrivateTmp=yes
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectControlGroups=yes
ReadWritePaths=/var/lib/service
ReadOnlyPaths=/
RestrictSUIDSGID=yes
RestrictRealtime=yes
RestrictNamespaces=yes
MemoryDenyWriteExecute=yes
SystemCallFilter=~@privileged @resources

# Execute
ExecStart=/usr/bin/python3 /opt/service/app.py

[Install]
WantedBy=multi-user.target
EOF
```

#### 6.3.3 systemd Timers (Cron Replacement)

**Timer Unit Example**:

```bash
# /etc/systemd/system/backup.service
cat > /etc/systemd/system/backup.service << EOF
[Unit]
Description=Backup Service

[Service]
Type=oneshot
ExecStart=/usr/local/bin/backup-script.sh
User=backup-user
EOF

# /etc/systemd/system/backup.timer
cat > /etc/systemd/system/backup.timer << EOF
[Unit]
Description=Run backup daily
Requires=backup.service

[Timer]
OnCalendar=daily
Persistent=true
RandomizedDelaySec=1800

[Install]
WantedBy=timers.target
EOF

# Enable timer
systemctl enable backup.timer
systemctl start backup.timer
systemctl list-timers
```

**Calendar Event Expressions**:

```bash
# Various timing options
OnCalendar=*-*-* 00:00:00     # Daily at midnight
OnCalendar=Mon *-*-* 09:00:00  # Mondays at 9am
OnCalendar=*-*-01 00:00:00     # First of month
OnCalendar=*:0/15               # Every 15 minutes

# Relative timers
OnBootSec=10min                 # 10 minutes after boot
OnUnitActiveSec=1h               # 1 hour after last activation

# Combined
OnCalendar=Mon..Fri 09:00:00
OnBootSec=5min
RandomizedDelaySec=300
```

#### 6.3.4 systemd Journal

**Journal Management**:

```bash
# View logs
journalctl
journalctl -u service-name
journalctl -u ssh.service -f  # Follow mode
journalctl --since "1 hour ago"
journalctl --since "2024-01-01" --until "2024-01-02"

# Filter by priority
journalctl -p err -b  # Errors since boot
journalctl -p warning

# Output formats
journalctl -o verbose
journalctl -o json
journalctl -o export

# Maintenance
journalctl --vacuum-size=500M  # Reduce log size
journalctl --vacuum-time=7d     # Keep 7 days
journalctl --rotate             # Rotate journals

# Persistent logging
mkdir -p /var/log/journal
systemd-tmpfiles --create --prefix /var/log/journal
```

#### 6.3.5 Advanced systemd Features

**Resource Control**:

```bash
# /etc/systemd/system/resource-limited.service
[Service]
CPUQuota=50%
MemoryMax=500M
TasksMax=100
IOWeight=10

# Apply limits to existing service
systemctl set-property nginx.service CPUQuota=50% MemoryMax=500M
```

**Socket Activation**:

```bash
# /etc/systemd/system/echo.socket
cat > /etc/systemd/system/echo.socket << EOF
[Unit]
Description=Echo Socket

[Socket]
ListenStream=7777
Accept=yes

[Install]
WantedBy=sockets.target
EOF

# /etc/systemd/system/echo@.service
cat > /etc/systemd/system/echo@.service << EOF
[Unit]
Description=Echo Service

[Service]
ExecStart=-/usr/bin/cat
StandardInput=socket
StandardError=journal
EOF

# Enable socket
systemctl enable echo.socket
systemctl start echo.socket
```

**Systemd Targets**:

```bash
# View targets
systemctl list-units --type=target

# Common targets
multi-user.target    # Multi-user, non-graphical
graphical.target     # Graphical interface
rescue.target       # Single-user rescue mode
emergency.target    # Emergency shell

# Create custom target
cat > /etc/systemd/system/custom.target << EOF
[Unit]
Description=My Custom Target
Requires=multi-user.target
After=multi-user.target
AllowIsolate=yes
EOF

# Isolate to target
systemctl isolate custom.target
```

