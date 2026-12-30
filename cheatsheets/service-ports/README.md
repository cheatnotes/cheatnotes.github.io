# Network Service Ports

> [!NOTE]
> Defensive edition adapted from the supplied security material.

## Common service assignments

Use these conventional assignments when reading architecture diagrams and local configuration. A port number alone does not identify the application using it.

| Service | Common port | Administrative check |
| --- | --- | --- |
| SSH | TCP 22 | Confirm the management interface and owner. |
| HTTP | TCP 80 | Check the intended redirect to HTTPS. |
| HTTPS | TCP 443 | Record certificate ownership and renewal date. |
| FTP | TCP 21 | Review whether a legacy transfer workflow is still needed. |
| SMTP | TCP 25 | Identify the approved mail relay. |
| DNS | UDP and TCP 53 | Distinguish internal resolution from public authoritative service. |
| POP3 | TCP 110 | Check whether legacy mail access is required. |
| IMAP | TCP 143 | Document transport protection and client requirements. |
| MySQL | TCP 3306 | Record which application tier requires access. |
| RDP | TCP and UDP 3389 | Confirm the approved remote access gateway. |
| VNC | TCP 5900 by default | Document display assignments and support ownership. |

## Build a service register

For each system, record the service name, transport, configured port, approved clients, owner, business purpose and last review date. Use deployed configuration as the source of truth.

### Example

A billing application uses a database on a nonstandard port. Record the configured value and the billing service as the approved client. Compare that record with the firewall policy. A broad rule covering every application does not follow from one application's requirement.
