# Windows CMD

> [!NOTE]
> Defensive edition adapted from the supplied security material.

## Windows system information commands

- ```bat
  ver
  ```
  Shows Windows operating system version.

- ```bat
  sc query state= all
  ```
  Lists all services and their states.

- ```bat
  tasklist /svc
  ```
  Shows running processes and the services hosted in each process.

- ```bat
  tasklist /m
  ```
  Shows running processes and loaded DLL modules.

## Save a process snapshot

```bat
tasklist /svc /fo csv > services-by-process.csv
```

Open the CSV in a spreadsheet. The image name identifies the executable and PID identifies a running instance. Multiple services may share one process. A PID can be reused after a process exits, so record the collection time.

## Check one local service

```bat
sc.exe query Spooler
```

Read the STATE field. A machine that does not print may intentionally have the spooler stopped. Compare with the device's expected role before requesting a change.
