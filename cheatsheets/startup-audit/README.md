# Startup Auditing

> [!NOTE]
> Defensive edition adapted from the supplied security material.

## Linux schedules and services

```bash
crontab -l
ls -la /etc/cron.*/
systemctl list-units --type=service
```

The first command shows the current user's schedule. The second inspects system scheduling directories. The last lists loaded service units. Compare these views with a previous inventory from the same host.

## Windows startup entries

```bat
schtasks /query /fo LIST /v
reg query "HKLM\Software\Microsoft\Windows\CurrentVersion\Run"
reg query "HKCU\Software\Microsoft\Windows\CurrentVersion\Run"
```

The machine and user keys have different scopes. Record which user was signed in when the snapshot was collected. Keep the report restricted because task arguments can contain sensitive information.

## Investigate a change

Record the entry name, executable path, publisher, account and first observed time. Match the change to a software deployment or maintenance ticket. An unrecognized path warrants review, but it does not prove compromise. Preserve the original entry and consult its owner before making a change.
